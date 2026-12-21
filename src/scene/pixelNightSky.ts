import { DataTexture, NearestFilter, SRGBColorSpace } from 'three'

// 与晴日共用取景尺度。横屏留出檐口，竖屏把月亮移到工具栏下方。
export function makeNightSky(aspect: number) {
  const width = Math.max(258, Math.min(810, Math.round(270 * aspect)))
  const height = Math.max(1, Math.min(800, Math.round(width / aspect)))
  const portrait = Math.min(1, Math.max(0, 1.45 - aspect))
  const mx = Math.round(width * (0.67 - 0.02 * portrait))
  const my = Math.round(height * (0.082 + 0.128 * portrait))
  const pixels = new Uint8Array(width * height * 4)
  function dot(x: number, y: number, color: number) {
    if (x < 0 || y < 0 || x >= width || y >= height) return
    const i = ((height - y - 1) * width + x) * 4
    pixels[i] = color >> 16
    pixels[i + 1] = color >> 8
    pixels[i + 2] = color
    pixels[i + 3] = 255
  }

  // 高处深靛蓝，近地平线转紫。月晕以同心色阶收进冷色天空。
  for (let y = 0; y < height; y++) {
    const t = y / height
    const blue = Math.sin(Math.min(1, t * 1.6) * Math.PI / 2)
    const dusk = Math.exp(-(((t - 0.59) / 0.18) ** 2))
    for (let x = 0; x < width; x++) {
      const d2 = (x - mx) ** 2 + (y - my) ** 2
      const halo = Math.round(10 * Math.exp(-d2 / 1240) + 14 * Math.exp(-d2 / 255))
      const r = Math.round(12 + 53 * blue + 69 * dusk + 2 * halo)
      const g = Math.round(20 + 81 * blue + 17 * dusk + 3 * halo)
      const b = Math.round(65 + 119 * blue + 10 * dusk + 3 * halo)
      dot(x, y, (r << 16) | (g << 8) | b)
    }
  }

  // 固定星位，返回晴夜、重新导出都能得到同一幅星空。
  let seed = 83
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const stars = [0x4d64af, 0x637ac7, 0x7996e1, 0xa4c8ff, 0xffe7ba]
  for (let i = 0; i < width * height / 735; i++) {
    const x = Math.floor(random() * width)
    const y = Math.floor(random() * height * 0.41)
    const color = stars[Math.floor(random() ** 1.6 * stars.length)]
    if ((x - mx) ** 2 + (y - my) ** 2 > 260) dot(x, y, color)
  }
  for (const [u, v] of [[0.13, 0.1], [0.36, 0.146], [0.51, 0.065], [0.81, 0.117], [0.22, 0.29], [0.57, 0.318]]) {
    const x = Math.round(u * width), y = Math.round(v * height)
    for (const sign of [-1, 1]) {
      dot(x + sign, y, 0x829ff0)
      dot(x, y + sign, 0xa8d7ff)
      dot(x, y + 2 * sign, 0x5877c2)
    }
    dot(x, y, 0xfff2d1)
  }

  // 用偏心圆刻出月牙，保留暖白的外弧和浅金色内缘。
  for (let y = -10; y <= 10; y++) {
    for (let x = -10; x <= 10; x++) {
      const inner = (x - 4) ** 2 + (y + 4) ** 2
      if (x*x + y*y <= 106 && inner > 98) {
        dot(mx + x, my + y, inner < 128 ? 0xffdf9c : 0xfff6d2)
      }
    }
  }

  // 两侧的薄云用阶梯状的轮廓、亮边和错开的长条组成。
  function wisps(right: boolean, base: number, length: number) {
    const scale = length * Math.min(1, width / 400)
    const row = Math.round(height * base)
    function line(x: number, y: number, w: number, color: number) {
      for (let i = Math.round(x * scale); i < Math.round((x + w) * scale); i++) {
        dot(right ? width - i - 1 : i, row + y, color)
      }
    }
    const rim = 0x8ca3f1, lit = 0x6179ca, shade = 0x415aab
    const puffs = right
      ? [[2, 26, 9], [23, 19, 14], [43, 13, 8], [52, 8, 9], [67, 17, 5], [74, 24, 2]]
      : [[0, 23, 15], [20, 16, 9], [35, 9, 6], [46, 12, 8], [58, 11, 4], [70, 19, 3], [78, 22, 1]]
    for (let i = 0; i < Math.round(100 * scale); i++) {
      let top = 0
      for (const [x, w, h] of puffs) {
        const d = (i / scale - x) / w
        if (Math.abs(d) < 1) top = Math.max(top, Math.round(h * Math.sqrt(1 - d*d)))
      }
      for (let j = 0; j < top; j++) {
        const color = j < top - 3 ? shade : j === top - 1 && top > 5 ? rim : lit
        dot(right ? width - i - 1 : i, row + 11 - j, color)
      }
    }
    for (const [x, y, w] of [[0, 8, 29], [5, 7, 12], [23, 10, 21], [35, 9, 12], [48, 11, 17],
      [72, 12, 14], [80, 5, 11], [86, 4, 3], [107, 11, 5], [12, 15, 49], [24, 16, 17]]) {
      line(x, y, w, lit)
    }
  }
  wisps(false, 0.126 + portrait * 0.096, 0.94)
  wisps(true, 0.164 + portrait * 0.125, 1.12)
  wisps(false, 0.226 + portrait * 0.092, 0.56)

  const texture = new DataTexture(pixels, width, height)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
}
