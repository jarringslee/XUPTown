import { avenue, groveStart, main } from './layout'
import type { Finish } from './pixelTiles'

// 脚印只作气氛参考。每行预先定位，避免生成纹理时为每个像素重复计算脚步轨迹。
const tracks = Array.from({ length: 256 }, (_, y) => {
  const v = y * Math.PI / 128
  const row = new Uint8Array(256)
  for (const center of [50, 69, 86, 166, 173, 195]) {
    const offset = (y + center*3) % 256
    const step = offset >> 3
    if (offset % 8 < 2 || offset % 8 > 5 || (step+center)%7 === 0) continue
    const walk = center + 7*Math.sin(v + center) + 4*Math.sin(3*v + center)
    const foot = Math.round(walk) + (step % 2 ? 1 : -1)
    for (const dx of [-1, 0, 1]) {
      const value = (dx ? 114 : 193) - (step*17+center)%55
      row[foot+dx] = Math.max(row[foot+dx], value)
    }
  }
  return row
})

// 同一组颗粒用于雪层、带灰蓝阴影的踩痕与树梢雪团。
export function snowGrain(x: number, y: number, noise: number) {
  const u = x * Math.PI / 128, v = y * Math.PI / 128
  const bank = Math.sin(4*u+2*v) + Math.cos(3*v+Math.sin(6*u)) + 0.6*Math.sin(9*v-5*u)
  const tuft = Math.cos((x >> 1)*2.17 + (y >> 1)*0.84) + Math.sin((x >> 2) - (y >> 1)*3)
  const r = Math.round(125 + 19*bank + 16*tuft + noise%53 - 26)
  const track = noise%9 ? tracks[y][x] : 0
  return (r << 16) | (track << 8) | (noise % 256)
}

// 在原材质受光前混合雪层，保留场景阴影。只给迎雪面和露出的窄边着色。
export function snowShader(layer: Record<Finish, number>) {
  return `
    float snowLayer(float id, vec3 grain) {
      vec3 p = vSite;
      // 垂直面的采样点向内收半格，避免从挑檐外沿误取下方广场的高度。
      vec2 inset = abs(vUp) < 0.01 ? vOutward * 0.13 : vec2(0.);
      float top = texture2D(weatherCover, coverUV(p.xz-inset)).r;
      float above = top - p.y;
      bool plant = id >= ${layer.foliage}.0 && id <= ${layer.flowerWhite}.0;
      if (plant) {
        float clump = vUp + 1.46 * (grain.r - 0.49) + 0.32 * (grain.b - 0.5);
        float cap = smoothstep(-0.06,0.42,clump);
        return cap * (1.0 - 0.46 * smoothstep(0.42, 2.6, above));
      }
      if (vUp < -0.01 || id == ${layer.water}.0 || id == ${layer.lake}.0 ||
          id == ${layer.lamp}.0 || id == ${layer.pathLight}.0 || id == ${layer.bark}.0) return 0.;
      float visible = 1. - smoothstep(0.20, 0.48, above);
      // 翼背留薄雪。斜梁、低台下的卵石要保留深色。
      if (id == ${layer.silver}.0) return 0.22 * visible * step(0.65,vUp);
      if (id == ${layer.pebbles}.0) return visible * (0.18 + 0.55*smoothstep(0.36,0.76,grain.r));
      // 树下仍有薄雪。建筑遮住的外廊和檐下保留原色。
      bool lawn = id == ${layer.grass}.0 || id == ${layer.forestFloor}.0;
      bool path = id == ${layer.forestStone}.0 || id == ${layer.walkInlay}.0 || id == ${layer.plazaInlay}.0 ||
        id == ${layer.fanInlay}.0 || id == ${layer.hallBrick}.0 || id == ${layer.bankBrick}.0 ||
        id == ${layer.paving}.0 || id == ${layer.brickWalk}.0;
      bool stairs = id == ${layer.steps}.0 || id == ${layer.cascade}.0;
      if (vUp < 0.5) {
        if (id == ${layer.nosing}.0) return 0.95;
        if (id == ${layer.trim}.0 || id == ${layer.stone}.0 || stairs ||
            id == ${layer.wall}.0 || id == ${layer.hallWall}.0) {
          float edge = (stairs ? 0.055 : 0.148) + 0.105 * (grain.r - 0.5);
          return step(0.,above) * (1.0 - smoothstep(edge,edge+0.025,above));
        }
        return 0.;
      }
      if (lawn) return 0.82 + 0.16 * visible;
      // 木台通行带留出木色，阶口和扶手保持明暗层次。
      if (id == ${layer.deck}.0) {
        vec2 span = bridgeCoords(p.xz);
        if (span.x >= 0. && span.x <= spanLength && abs(span.y) < bridgeHalf && p.y < 0.1) {
          float snowbank = smoothstep(bridgeHalf-0.65,bridgeHalf-0.09,
            abs(span.y)+0.52*(grain.r-0.46)+0.13*(grain.b-0.5));
          return 0.06+0.13*grain.r+0.8*snowbank;
        }
        return visible * (0.12 + 0.76*smoothstep(0.4,0.76,grain.r));
      }
      if (path) {
        // 西侧林间路与外沿人行道常被踩实，和旁边连续的草坪积雪拉开明度。
        if ((p.z < -${avenue.start}.0 && p.x < -${avenue.halfWidth}) ||
            (p.z < -${groveStart}.0 && p.x > ${avenue.halfWidth} && id == ${layer.paving}.0)) {
          return visible * (0.32 + 0.36 * smoothstep(0.26,0.75,grain.r));
        }
        float track = abs(p.x) < ${avenue.halfWidth} && p.z < 0.0 ? grain.g : 0.;
        float settled = 0.8 + 0.2 * smoothstep(0.25,0.68,grain.r);
        if (id == ${layer.brickWalk}.0) settled -= 0.14;
        if (id == ${layer.fanInlay}.0 || id == ${layer.hallBrick}.0 || id == ${layer.bankBrick}.0) settled -= 0.39;
        return visible * clamp(settled - track * 0.53, 0.20, 0.98);
      }
      if (id == ${layer.road}.0) return visible * (0.28 + 0.60*smoothstep(0.26,0.69,grain.r));
      if (id == ${layer.shadow}.0 || id == ${layer.snowGlass}.0 || id == ${layer.nightSkylight}.0)
        return visible * (0.26 + 0.28 * grain.r);
      if (id == ${layer.metal}.0 && p.y < -0.6) return visible * 0.22;
      if (stairs) return visible * (0.64 + 0.36 * grain.r);
      return visible * (0.9 + 0.1 * grain.r);
    }
    vec3 winterLight(vec3 color, float id, float distanceZ, float snow, float pane) {
      if (!isNight && id == ${layer.darkGlass}.0 && abs(vSite.x) < 9.0 &&
          abs(vSite.z - ${main.front.toFixed(2)}) < 1.0 && vSite.y > ${main.landing.toFixed(2)} &&
          vSite.y < ${(main.landing+3.2).toFixed(2)}) {
        float glow = smoothstep(0.0, 0.14, pane) *
          (0.4 + 0.6 * smoothstep(0.3, 2.8, vSite.y - ${main.landing.toFixed(2)}));
        color += vec3(0.72,0.31,0.052) * glow;
      }
      vec3 fog = isNight ? vec3(0.15,0.19,0.36) : vec3(0.73,0.82,0.97);
      float mist = isOrthographic ? 0.045 : 0.22 * smoothstep(12., 128., distanceZ);
      return mix(color, fog, mist * (1.-0.38*snow));
    }
  `
}
