import { DataTexture, NearestFilter, SRGBColorSpace } from 'three'

// 同一片积雨云在两个时段保留轮廓，远处偏亮，近处的云底分成几层蓝灰色块。
export function makeRainSky(aspect: number, night: boolean) {
  const width = Math.max(258, Math.min(810, Math.round(270 * aspect)))
  const height = Math.max(1, Math.min(800, Math.round(width / aspect)))
  const data = new Uint8Array(width * height * 4)
  const scale = Math.max(0.6, Math.min(width / 480, height / 270))
  const tall = Math.max(0, height - 270 * scale)
  const cloud = night
    ? [0x17203b, 0x202e4b, 0x293957, 0x334663, 0x435775, 0x506683]
    : [0x526888, 0x647c9c, 0x7893af, 0x8da8c0, 0xa3bad0, 0xb7cfdc]

  // 用不等宽的弧线和短促的平底留出几处透光的云隙。
  function edge(u: number, layer: number) {
    const a = u + layer * 67
    const wave = 10 * Math.cos(a / 47) + 5 * Math.sin(a / 19) + 2 * Math.cos(a / 6)
    const puff = Math.sqrt(1 - ((a % 47) / 23.5 - 1) ** 2)
    return Math.round(wave + puff * 6 + Math.sin(a * 0.34) * 0.9)
  }
  for (let x = 0; x < width; x++) {
    const u = x / scale
    const a = height * 0.026 + scale * (edge(u, 0) - 3) + tall * 0.066
    const b = height * 0.072 + scale * edge(u, 1) + tall * 0.087
    const c = height * 0.129 + scale * edge(u, 2) + tall * 0.118
    const d = height * 0.19 + scale * edge(u, 3) + tall * 0.118
    for (let y = 0; y < height; y++) {
      const t = Math.min(1, y / (height * 0.56 + tall * 0.14))
      const gap = Math.max(0, 1 - Math.abs(x / width - 0.63) * 2.3)
      const veil = 0.5 + 0.5 * Math.sin((x + y * 0.16) / 8)
      const light = Math.round(12 * (1 - (1-t) ** 2) + (3 * gap + veil) * (1 - t))
      const sky = night ? 0x293e63 + light * 0x040404 : 0x98b2ca + light * 0x050402
      let color = sky
      if (y < d) color = cloud[y >= d - 2 ? 5 : 4]
      if (y < c) color = cloud[y >= c - 2 || y < b + 3 ? 4 : 3]
      if (y < b) color = cloud[y >= b - 3 ? 3 : 2]
      if (y < a) color = cloud[y >= a - 4 ? 1 : 0]
      // 狭长的亮缝切开云层，保留横向块面。
      const row = Math.floor((y - tall * 0.18) / scale)
      const band = (u + Math.floor(row / 2) * 83) % 197
      if (y > b && y < c + 5 && row % 7 === 0 && band < 28) color = cloud[4]
      if (y > c && y < d + 5 && row % 9 === 0 && band > 156) color = cloud[5]
      const p = ((height - 1 - y) * width + x) * 4
      data[p] = color >> 16
      data[p+1] = color >> 8
      data[p+2] = color
      data[p+3] = 255
    }
  }
  const texture = new DataTexture(data, width, height)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
}
