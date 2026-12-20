import {
  DataArrayTexture, MeshLambertMaterial, NearestFilter, NearestMipmapLinearFilter,
  RepeatWrapping, SRGBColorSpace,
} from 'three'
import { lobbyGlass, skyGlass } from './pixelGlass'

const side = 256
export const tileSpan = side / 8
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

const tiles = {
  wall: masonry(16, 8, [0xf1d2b4, 0xf7d9b6, 0xf9e1c1, 0xf6d8b6, 0xf9dcba], 0xeac4a4, 0xffe7c9),
  stone: masonry(16, 8, [0xc2a798, 0xdcc7b2, 0xe4ceb3, 0xe2cab6], 0xbda395, 0xf0dbc2),
  paving: masonry(16, 8, [0xdec4b2, 0xe6c9ae, 0xefd5bf, 0xe9ccb6, 0xe8ceb6], 0xcfb29f, 0xf7dfc6),
  trim: (x, y, n) => n % 22 === 0 ? 0xf3d6ab : x % 24 === 0 ? 0xe9c5a4 : y % 7 ? 0xffefd0 : 0xfff7df,
  roof: (x, y, n) => {
    if (x % 16 === 0 || y % 32 === 0) return 0x647e91
    if (x % 16 === 1 || y % 32 === 1) return 0xb3c8cd
    if (n % 17 === 0) return 0x8ea5b1
    return (hash(x >> 4, y >> 5) & 1) ? 0x8fa7b6 : 0x99afbd
  },
  glass: skyGlass,
  darkGlass: lobbyGlass,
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
    const reflected = name === 'glass' ? 98 : name === 'darkGlass' ? 50 : 0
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
  material.onBeforeCompile = shader => {
    shader.uniforms.tiles = { value: atlas }
    shader.vertexShader = 'attribute vec3 pixelUV; varying vec3 vTile;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTile = pixelUV;')
    // 第四通道是玻璃反光比例。窗外天光保留一部分自身亮度，窗框仍正常投影。
    shader.fragmentShader = 'uniform highp sampler2DArray tiles; varying vec3 vTile;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', `
        vec4 texel = texture(tiles, vTile);
        diffuseColor.rgb *= texel.rgb * (1.0 - texel.a);
        totalEmissiveRadiance += texel.rgb * texel.a;
      `)
  }
  return { material, atlas }
}
