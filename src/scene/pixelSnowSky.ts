import { DataTexture, NearestFilter, SRGBColorSpace } from 'three'

// 雪云比雨云更平缓。高处留冷蓝，近地面有一条暖色的散射光。
export function makeSnowSky(aspect: number, night: boolean) {
  const width = Math.max(258, Math.min(810, Math.round(270 * aspect)))
  const height = Math.max(1, Math.min(800, Math.round(width / aspect)))
  const pixels = new Uint8Array(width * height * 4)
  const top = night ? [24, 35, 77] : [135, 168, 205]
  const horizon = night ? [111, 119, 170] : [222, 235, 245]
  const bottom = night ? [58, 77, 124] : [164, 189, 217]
  for (let y = 0; y < height; y++) {
    const t = y / height
    const band = Math.min(1, t / 0.53)
    const lower = Math.max(0, (t - 0.53) / 0.47)
    const base = top.map((c, i) => c + (horizon[i]-c) * Math.sin(band*1.57)
      + (bottom[i]-horizon[i]) * lower)
    for (let x = 0; x < width; x++) {
      const u = x / width
      const glow = Math.exp(-((u-0.21)**2 * 10 + (t-0.32)**2 * 17))
      const gap = Math.sin(x * 0.043) * 2 + Math.cos(x * 0.15) + Math.sin(x * 0.017) * 4
      const row = Math.floor(t*235 + gap)
      const cloud = row < 10 ? -4 : row < 25 ? 3 : row < 28 ? 7 : row < 42 ? 0 : row < 57 ? 6 : 10
      const streak = ((y * 67 + x) % 203 < 31 && y % 9 === 0) ? 5 : 0
      const value = (cloud + streak) * Math.min(1, (1 - t) * 2)
      const p = ((height-y-1) * width + x) * 4
      pixels[p] = Math.min(255, base[0] + value + glow * (night ? 55 : 34))
      pixels[p+1] = Math.min(255, base[1] + value + glow * (night ? 20 : 15))
      pixels[p+2] = Math.min(255, base[2] + value + glow * 3)
      pixels[p+3] = 255
    }
  }
  const texture = new DataTexture(pixels, width, height)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
}
