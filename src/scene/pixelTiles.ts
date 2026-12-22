import {
  DataArrayTexture, MeshLambertMaterial, NearestFilter, NearestMipmapLinearFilter,
  RepeatWrapping, SRGBColorSpace, Vector3, type DataTexture,
} from 'three'
import { lobbyGlass, nightGlass, nightLobby, rainGlass, skyGlass, snowGlass } from './pixelGlass'
import { snowGrain, snowShader } from './pixelSnow'
import { drift, span } from './weatherCover'
import { lakeArc, lampHeight, main, pathLamps } from './layout'

const side = 256
const density = 8
export const tileSpan = side / density
type Paint = (x: number, y: number, noise: number) => number

// 固定的色块和缺口。缩放、换角度、重新进入时不重新随机。
function hash(x: number, y: number) {
  let h = Math.imul(x + 129, 0x15d46a7) ^ Math.imul(y + 81, 0x1e35a7bd)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return (h ^ (h >>> 16)) >>> 0
}

function masonry(width: number, height: number, colors: number[], joint: number, rim: number): Paint {
  return (x, y, n) => {
    const row = Math.floor(y / height)
    const u = x % width, v = y % height
    const block = hash(Math.floor(x / width), row)
    if (v === 0 || u === 0) return joint
    if (v === height - 1 && u < width - 2 && n % 7 !== 1) return rim
    if (u === 1 && v > height / 2 && block % 3 === 0) return rim
    if (n % 71 === 0) return colors[0]
    return colors[block % colors.length]
  }
}

function leafTile(dark: number, mid: number, light: number, edge: number): Paint {
  return (x, y, n) => {
    const group = hash(x >> 2, y >> 2) % 11
    const sprig = hash((x + (y & 1)) >> 1, y >> 1) % 7
    const value = group + sprig + n % 4
    return value < 6 ? dark : value < 12 ? mid : value < 16 ? light : edge
  }
}

const paving = masonry(16, 8, [0xdec4b2, 0xe6c9ae, 0xefd5bf, 0xe9ccb6, 0xe8ceb6], 0xcfb29f, 0xf7dfc6)

// 航拍 225545：成对的菱形石带在两端交叉。沿用地砖的世界坐标和缩小层级。
function inlay(offset: number, north: number, halfWidth: number, halfDepth: number): Paint {
  // 每隔 10 格镶两格深色石条，反向斜线晚一圈开始，保留中间的完整菱形。
  const stripe = (d: number) => d >= 4 && (d - 4) % 10 < 2
  return (x, y, n) => {
    const dx = Math.abs(Math.abs(x + 0.5 - side / 2) - offset * density)
    // 长道图案跨过 32 米的纹理接缝，取到中心最近的距离。
    const distance = Math.abs(side - y - 0.5 - north * density)
    const dz = Math.min(distance, side - distance)
    if (dx <= halfWidth * density && dz <= halfDepth * density &&
        (stripe(dx + dz) || stripe(dz - dx - 10))) {
      return n % 7 ? 0x846f6a : 0x9a8073
    }
    return paving(x, y, n)
  }
}

const walkPattern = inlay(6.75, 26.5, 4.125, 6.5)
const trim: Paint = (x, y, n) =>
  n % 22 === 0 ? 0xf3d6ab : x % 24 === 0 ? 0xe9c5a4 : y % 7 ? 0xffefd0 : 0xfff7df

const tiles = {
  wall: masonry(16, 8, [0xf1d2b4, 0xf7d9b6, 0xf9e1c1, 0xf6d8b6, 0xf9dcba], 0xeac4a4, 0xffe7c9),
  stone: masonry(16, 8, [0xc2a798, 0xdcc7b2, 0xe4ceb3, 0xe2cab6], 0xbda395, 0xf0dbc2),
  paving,
  plazaInlay: inlay(8.25, 6, 5, 5.25),
  walkInlay: (x, y, n) => {
    // 225539 中长道菱纹北端的横向分界。两侧路面到此仅覆盖一个纹理周期。
    const band = Math.abs(side - y - 0.5 - (34 - tileSpan) * density)
    if (band < 1) return 0x897470
    if (band < 4) return 0xf7dfc6
    return walkPattern(x, y, n)
  },
  trim,
  lamp: trim,
  roofPanel: (x, y, n) => y%8 === 0 || x%16 === 0 ? 0x9baeb4 : n%7 ? 0xb1c3c6 : 0xbecdd0,
  roof: (x, y, n) => {
    if (x % 16 === 0 || y % 32 === 0) return 0x647e91
    if (x % 16 === 1 || y % 32 === 1) return 0xb3c8cd
    if (n % 17 === 0) return 0x8ea5b1
    return (hash(x >> 4, y >> 5) & 1) ? 0x8fa7b6 : 0x99afbd
  },
  glass: skyGlass,
  darkGlass: lobbyGlass,
  nightGlass,
  nightLobby,
  // 水平采光顶只映出冷色条带，不能把立面窗景平铺到屋面上。
  nightSkylight: (x, y) => x % 8 === 0 ? 0x233558 : (x + (y >> 1)) % 37 < 7 ? 0x537fbe : 0x345486,
  spandrel: (x, y) => x % 8 === 0 ? 0x2b5076 : y % 8 === 2 ? 0x6294b1 : x % 8 === 1 ? 0x719db6 : 0x41749b,
  frame: (x, y) => y % 16 === 0 || x % 8 === 0 ? 0x4c8098 : 0x2d5376,
  metal: (_x, y, n) => n % 11 === 0 ? 0x526585 : y % 8 ? 0x334969 : 0x657996,
  shadow: (x, y) => x % 8 && y % 8 ? 0x273952 : 0x304861,
  steps: (x, y, n) => (x + 8*(y >> 2)) % 16 === 0 ? 0xc3a798 : n % 17 === 0 ? 0xdbc1a5 : y % 2 ? 0xe9ccb1 : 0xe2c4a6,
  nosing: (x, _y, n) => x % 16 && n % 13 ? 0xffebc6 : 0xeacfb4,
  cascade: (x, y, n) => x % 16 === 0 ? 0x9e5c50 : n % 11 === 0 ? 0xd4835f : y % 4 ? 0xbd684e : 0xe89a68,
  seam: () => 0xab8f87,
  road: (_x, _y, n) => n % 19 === 0 ? 0x7486a0 : n % 27 === 0 ? 0x97a6b4 : 0x8394a8,
  grass: (x, y, n) => {
    if (n % 83 === 0) return 0xcee06e
    const tufts = hash(x >> 1, y >> 1) % 11 + n % 5 + hash(x >> 3, y >> 3) % 7
    return tufts < 4 ? 0x61994b : tufts < 9 ? 0x7ab758 : tufts < 15 ? 0x87c05b : 0x9bc859
  },
  // 木铺面三四个像素一块，板端交错。扶手沿用同一暖木色。
  deck: (x, y, n) => {
    const row = y >> 2
    const u = (x + (row%4)*11) % 32
    const block = hash((x + (row%4)*11) >> 5, row)
    if (!u || y%4 === 0) return 0x86514a
    if (y%4 === 1) return block%3 === 0 ? 0xe4a76e : 0xd99565
    if (n%29 === 0) return 0x9f604b
    return [0xc77c54,0xbd724c,0xd38c5c,0xbb7252][block%4]
  },
  lake: (x, y, n) => {
    const u = x*Math.PI/128, v = y*Math.PI/128
    const depth = Math.sin(2*u + 3*v) + 0.72*Math.sin(4*u - 5*v)
    const ripple = hash(x, (y + hash(x,0)%8) >> 3)
    if (ripple%49 === 0) return 0x8de2d9
    if (ripple%11 === 0) return 0x51bfbd
    if (n%12 === 0) return 0x3ca9b2
    return depth > 0.95 ? 0x44b9b9 : depth > 0.05 ? 0x36b2b7 : depth > -1.1 ? 0x31a8b3 : 0x299eae
  },
  louver: (x, y) => x%12 === 0 ? 0xd8c3a3 : y%2 === 0 ? 0x776665 : 0xc8ae94,
  grille: (x, y) => x%5 === 0 ? 0x693644 : y%17 === 0 ? 0xc16b52 : 0x974147,
  sign: (x, y) => x%9 === 0 || y%8 === 0 ? 0x4085b4 : 0x2976ae,
  water: (x, y, n) => {
    const line = hash((x + 2 * y) >> 2, y) % 13
    return line === 0 ? 0xc1f6f1 : line < 3 ? 0x6ae0dd : n % 10 ? 0x36b7cc : 0x399aba
  },
  bark: (x, y, n) => hash(x, y >> 3) % 3 ? (n % 4 ? 0x754939 : 0x926449) : 0x4b3540,
  foliage: leafTile(0x164953, 0x23634f, 0x338353, 0x529847),
  leaf: leafTile(0x246e58, 0x389554, 0x71bb47, 0x9bcd42),
  leafSun: leafTile(0x619d40, 0x96c742, 0xbdde4a, 0xe0eb62),
  flowerGold: () => 0xffbc33,
  flowerPink: () => 0xff6a78,
  flowerWhite: () => 0xfff6d5,
  rainGlass,
  snowGlass,
  snowGrain,
  // 红色通道控制水洼轮廓，绿色和蓝色分别打散反光、添加短亮纹。
  wetness: (x, y, n) => {
    const u = x * Math.PI / 128, v = y * Math.PI / 128
    const pool = Math.sin(3*u + Math.sin(4*v)) + Math.cos(5*v - 2*u)
      + 0.75 * Math.cos(6*u + 7*v) + 0.51 * Math.sin(11*u - 12*v)
    const r = Math.round(117 + pool*25 + hash(x >> 2, y >> 1)%21 + n%9)
    const wave = hash((x + (y & 3)) >> 2, y)
    return (r << 16) | ((wave % 256) << 8) | (wave % 37 === 0 ? 255 : n % 97 === 0 ? 185 : 0)
  },
} satisfies Record<string, Paint>

export type Finish = keyof typeof tiles
const names = Object.keys(tiles) as Finish[]
export const layerIndex = Object.fromEntries(names.map((name, i) => [name, i])) as Record<Finish, number>

// 单张纹理数组让不同材质独立生成缩小层级，远景不串色，整栋建筑仍合批绘制。
export function makePixelMaterial() {
  const data = new Uint8Array(side * side * names.length * 4)
  let p = 0
  for (const name of names) {
    const paint: Paint = tiles[name]
    const reflected = name === 'glass' ? 98 : name === 'rainGlass' || name === 'snowGlass' ? 128
      : name === 'darkGlass' ? 50 : name.startsWith('night') ? 234 : 0
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) {
        const c = paint(x, y, hash(x, y))
        data[p++] = c >> 16
        data[p++] = c >> 8
        data[p++] = c
        data[p++] = reflected
      }
    }
  }
  const atlas = new DataArrayTexture(data, side, side, names.length)
  atlas.wrapS = atlas.wrapT = RepeatWrapping
  atlas.colorSpace = SRGBColorSpace
  atlas.magFilter = NearestFilter
  atlas.minFilter = NearestMipmapLinearFilter
  atlas.generateMipmaps = true
  atlas.needsUpdate = true

  const material = new MeshLambertMaterial()
  const night = { value: false }
  const raining = { value: false }
  const snowing = { value: false }
  const cover = { value: null as DataTexture | null }
  material.onBeforeCompile = shader => {
    shader.uniforms.tiles = { value: atlas }
    shader.uniforms.isNight = night
    shader.uniforms.isRaining = raining
    shader.uniforms.isSnowing = snowing
    shader.uniforms.weatherCover = cover
    shader.uniforms.lamps = { value: pathLamps.map(({ x, z }) => new Vector3(x, lampHeight, z)) }
    // 六种环境共用纹理数组。vSite 是建模时的场地坐标。
    const shared = `
      uniform bool isNight, isRaining, isSnowing;
      varying vec3 vTile, vSite;
      varying float vUp;
      varying vec2 vOutward;
    `
    shader.vertexShader = shared + 'attribute vec3 pixelUV;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vSite = position;
        vUp = normal.y;
        vOutward = normal.xz;
        vTile = pixelUV;
        if (isNight) {
          if (pixelUV.z == ${layerIndex.glass}.0) {
            vTile.z = abs(normal.y) > 0.9 ? ${layerIndex.nightSkylight}.0 : ${layerIndex.nightGlass}.0;
          }
          if (pixelUV.z == ${layerIndex.darkGlass}.0) vTile.z = ${layerIndex.nightLobby}.0;
        } else if (isRaining && pixelUV.z == ${layerIndex.glass}.0) {
          vTile.z = ${layerIndex.rainGlass}.0;
        } else if (isSnowing && pixelUV.z == ${layerIndex.glass}.0) {
          vTile.z = ${layerIndex.snowGlass}.0;
        }
      `)
    shader.fragmentShader = shared + `
      uniform highp sampler2DArray tiles;
      uniform highp sampler2D weatherCover;
      uniform vec3 lamps[${pathLamps.length}];
      ${snowShader(layerIndex)}

      // 用场地坐标计算路灯和门厅的局部暖光，不给每扇窗添加实时光源。
      float spill(vec3 p) {
        float falloff = max(0.0, 1.0 - dot(p, p));
        return falloff * falloff;
      }
      float warmLight(vec3 p) {
        float light = 0.0;
        for (int i = 0; i < ${pathLamps.length}; ++i) {
          vec3 d = p - lamps[i];
          light += spill(d / vec3(9.0, 13.0, 9.0)) + 0.55 * spill(d / 3.0);
        }
        vec3 lobby = p - vec3(0.0, ${(main.landing + 1).toFixed(2)}, ${main.front.toFixed(2)});
        light += 0.94 * spill(lobby / vec3(14.0, 5.0, 13.0));
        light += 0.39 * spill((lobby - vec3(0., -3., -7.)) / vec3(12., 3., 8.));
        light += 0.5 * spill((p-vec3(-52., 2.4, 43.)) / vec3(8., 4., 7.));
        light += 0.4 * spill((p-vec3(22., 2., 62.)) / vec3(6., 4., 6.));
        light += 0.5 * spill((p-vec3(34., 1.8, -7.)) / vec3(6., 4., 6.));
        return light;
      }

      // 镜像灯头到视线的横向与纵向距离。湿砖上的灯影纵向拉长，随视角移动。
      float glint(vec3 delta, vec3 eye, float width) {
        float horizontal = length(eye.xz);
        vec2 axis = horizontal < 0.001 ? vec2(0., 1.) : eye.xz / horizontal;
        float crosswise = dot(delta.xz, vec2(axis.y, -axis.x));
        float lengthwise = dot(delta.xz, axis) * eye.y + delta.y * horizontal;
        float across = crosswise / width;
        float along = lengthwise / (1.3 + 2.7 * horizontal);
        return 1.0 / (1.0 + across * across + along * along);
      }

      // 用临湖窗带的高度和朝向估计反光，不额外渲染倒影场景。
      vec3 lakeLight(vec3 color, vec3 eye) {
        vec3 p = floor(vSite * ${density}.0) / ${density}.0;
        vec3 ripple = texture(tiles, vec3(vTile.xy, ${layerIndex.wetness}.0)).rgb;
        float x = ${lakeArc.x} - ${lakeArc.curvature} * pow(min(abs(p.z-${lakeArc.z}.),34.),2.0);
        float distanceX = max(p.x - x, 0.);
        float ray = distanceX / max(0.2, eye.x);
        vec2 uv = vec2(p.z - ray*eye.z, p.y + ray*eye.y);
        uv += vec2(ripple.g - 0.3,ripple.r - 0.27) * (isRaining ? 4. : 2.5);
        float facade = smoothstep(0.1,0.7,eye.x) * (1.-smoothstep(8.,13.,uv.y))
          * (1.-smoothstep(17.,24.,abs(uv.x-11.))) * smoothstep(0.,4.,distanceX);
        float shade = 0.74 + 0.26 * smoothstep(1.5,9.,distanceX);
        vec3 water = color*shade;
        if (isSnowing || isRaining) water = mix(water,vec3(0.26,0.36,0.52)*water.g,0.37);
        if (isNight) {
          vec3 windows = texture(tiles,vec3(0.5+uv.x/32.,uv.y/32.,${layerIndex.nightGlass}.0)).rgb;
          water = water * vec3(0.37,0.59,0.92) + windows * facade * (0.07 + 0.35*ripple.g);
        } else {
          water = mix(water,vec3(0.015,0.16,0.26),facade*(0.41-0.19*ripple.g));
        }
        float foam = ripple.b * (isRaining ? 0.31 : 0.17);
        return water + vec3(0.49,0.88,1.) * foam * (isNight ? 0.22 : 1.);
      }

      vec3 wetSurface(vec3 color, vec3 eye, bool roof) {
        vec3 p = vSite;
        vec2 uv = vec2(p.x + p.y * ${drift}, p.z) / ${span}.0 + 0.5;
        // 遮挡边缘有少量溅水，棚下和树下保留较暗的底色。
        float exposed = 1.0 - smoothstep(0.15, 2.0, texture2D(weatherCover, uv).r - p.y);
        vec3 wetMask = texture(tiles, vec3(vTile.xy, ${layerIndex.wetness}.0)).rgb;
        float basin = texture(tiles, vec3(vTile.yx * vec2(0.43,-0.64), ${layerIndex.wetness}.0)).r;
        float water = smoothstep(0.23, 0.42, wetMask.r * 0.72 + basin * 0.36);
        float grazing = 1.0 - clamp(eye.y, 0.0, 1.0);
        float film = 0.042 + (0.055 + 0.39 * water) * (0.12 + 0.88 * grazing * grazing);
        float sparkle = wetMask.g * 0.29 + wetMask.b * 0.64;
        vec3 sky = isNight ? vec3(0.076, 0.14, 0.26) : vec3(0.41, 0.65, 0.83);
        float shine = (roof ? 0.27 : 1.0) * exposed;
        vec3 wet = mix(color * vec3(0.49, 0.56, 0.63), sky, film * (0.67 + sparkle) * shine);
        wet += sky * (0.035 + 0.32 * water) * sparkle * shine * grazing;
        if (isNight && p.y < 0.4) {
          vec3 q = (floor(p * ${density}.0) + 0.5) / ${density}.0;
          float warmth = 0.0;
          for (int i = 0; i < ${pathLamps.length}; i++) {
            vec3 d = lamps[i] - q;
            warmth += glint(d, eye, 0.62) * (1.0-smoothstep(19.0, 34.0, length(d)));
          }
          vec3 lobby = vec3(0., ${(main.landing + 1).toFixed(2)}, ${main.front.toFixed(2)}) - q;
          warmth += 0.36 * glint(lobby, eye, 3.0) * (1.0-smoothstep(14., 32., length(lobby)));
          wet += vec3(1.0, 0.44, 0.12) * warmth * (0.30 + 0.85 * water) * (0.15 + sparkle * 4.) * shine;
        }
        return wet;
      }
    ` +
      shader.fragmentShader.replace('#include <map_fragment>', `
        vec4 texel = texture(tiles, vTile);
        float snow = 0.;
        if (isSnowing) {
          float id = floor(vTile.z + 0.5);
          vec3 grain = sqrt(texture(tiles, vec3(vTile.xy, ${layerIndex.snowGrain}.0)).rgb);
          snow = snowLayer(id,grain);
          if (id >= ${layerIndex.foliage}.0 && id <= ${layerIndex.flowerWhite}.0)
            texel.rgb = mix(texel.rgb * vec3(0.18,0.39,0.50), vec3(0.025,0.079,0.10),0.38);
          if (id == ${layerIndex.steps}.0 || id == ${layerIndex.cascade}.0)
            texel.rgb *= vec3(0.52,0.57,0.66);
          if (id == ${layerIndex.walkInlay}.0 || id == ${layerIndex.plazaInlay}.0 || id == ${layerIndex.paving}.0)
            texel.rgb *= vec3(0.47,0.66,0.85);
          texel.rgb = mix(texel.rgb, vec3(0.90,0.96,1.0) * (0.84 + grain.r * 0.24), snow);
          texel.a *= 1.0-snow;
          totalEmissiveRadiance += snow * (isNight ? vec3(0.065,0.096,0.16) : vec3(0.11,0.12,0.14));
        }
        diffuseColor.rgb *= texel.rgb * (1.0 - texel.a);
        totalEmissiveRadiance += texel.rgb * texel.a;
        if (isNight) {
          vec3 p = floor(vSite * ${density}.0 + 0.5) / ${density}.0;
          float warmth = warmLight(p) * (1.0-0.18*snow);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.49, 0.18) * warmth;
          if (abs(vTile.z - ${layerIndex.lamp}.0) < 0.5) {
            totalEmissiveRadiance += vec3(1.0, 0.82, 0.40);
          }
        }
      `).replace('#include <opaque_fragment>', `
        if (abs(vTile.z - ${layerIndex.lake}.0) < 0.5 && vUp > 0.9) {
          vec3 eye = isOrthographic ? vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])
            : normalize(cameraPosition-vSite);
          outgoingLight = lakeLight(outgoingLight,eye);
        } else if (isRaining) {
          float layer = floor(vTile.z + 0.5);
          vec3 eye = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])
            : normalize(cameraPosition - vSite);
          bool stone = layer == ${layerIndex.paving}.0 || layer == ${layerIndex.plazaInlay}.0
            || layer == ${layerIndex.walkInlay}.0 || layer == ${layerIndex.road}.0
            || layer == ${layerIndex.steps}.0 || layer == ${layerIndex.stone}.0
            || layer == ${layerIndex.roof}.0 || layer == ${layerIndex.water}.0 || layer == ${layerIndex.deck}.0;
          if (vUp > 0.9 && stone) outgoingLight = wetSurface(outgoingLight, eye, layer == ${layerIndex.roof}.0);
          if (layer == ${layerIndex.grass}.0 || (layer >= ${layerIndex.foliage}.0 && layer <= ${layerIndex.leafSun}.0))
            outgoingLight *= vec3(0.62, 0.77, 0.91);
          // 阴天门厅内留一点暖光，入口外的灯具仍按时段开关。
          if (!isNight && layer == ${layerIndex.darkGlass}.0 && abs(vSite.x) < 9.0 &&
              abs(vSite.z - ${main.front.toFixed(2)}) < 1.0 && vSite.y > ${main.landing.toFixed(2)} &&
              vSite.y < ${(main.landing + 3.2).toFixed(2)}) {
            float glow = smoothstep(0.0, 0.14, texel.g) *
              (0.38 + 0.62 * smoothstep(0.3, 2.8, vSite.y - ${main.landing.toFixed(2)}));
            outgoingLight += vec3(0.75, 0.34, 0.055) * glow;
          }
          float haze = isOrthographic ? 0.035 : 0.125 * smoothstep(18.0, 143.0, length(vViewPosition));
          outgoingLight = mix(outgoingLight, isNight ? vec3(0.054,0.092,0.17) : vec3(0.57,0.74,0.85), haze);
        }
        if (isSnowing)
          outgoingLight = winterLight(outgoingLight, floor(vTile.z+0.5), length(vViewPosition), snow, texel.g);
        #include <opaque_fragment>
      `)
  }
  return {
    material, atlas,
    setEnvironment(dark: boolean, map: DataTexture | null, snow: boolean) {
      night.value = dark
      raining.value = !!map && !snow
      snowing.value = snow
      cover.value = map
    },
  }
}
