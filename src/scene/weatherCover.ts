import { type BufferGeometry, DataTexture, FloatType, NearestFilter, RedFormat } from 'three'

// 雨沿固定斜线投影，雪取垂直投影。每个格子记录下落途中首先碰到的表面高度。
// 由实际场景三角形生成，外廊、挑檐和树冠不需要另写碰撞盒。
export const drift = 0.17
export const span = 192
const density = 4
const size = span * density

export function makeWeatherCover(site: BufferGeometry, vegetation: BufferGeometry | undefined, snow: boolean) {
  const slope = snow ? 0 : drift
  const heights = new Float32Array(size * size).fill(-1)
  function paint(geometry: BufferGeometry) {
    const pos = geometry.getAttribute('position')
    const px = (i: number) => (pos.getX(i) + slope * pos.getY(i)) * density + size / 2 - 0.5
    const pz = (i: number) => pos.getZ(i) * density + size / 2 - 0.5
    // ModelBuilder 为每个三角面独立写入三个顶点。对投影内的格心插值。
    for (let i = 0; i < pos.count; i += 3) {
      const x = px(i), z = pz(i), y = pos.getY(i)
      const bx = px(i+1), bz = pz(i+1), by = pos.getY(i+1) - y
      const cx = px(i+2), cz = pz(i+2), cy = pos.getY(i+2) - y
      const det = (bx-x)*(cz-z) - (cx-x)*(bz-z)
      if (Math.abs(det) < 1e-6) continue
      const left = Math.max(0, Math.ceil(Math.min(x, bx, cx)))
      const right = Math.min(size-1, Math.floor(Math.max(x, bx, cx)))
      const top = Math.max(0, Math.ceil(Math.min(z, bz, cz)))
      const bottom = Math.min(size-1, Math.floor(Math.max(z, bz, cz)))
      for (let v = top; v <= bottom; v++) {
        for (let u = left; u <= right; u++) {
          const b = ((u-x)*(cz-z) - (v-z)*(cx-x)) / det
          const c = ((v-z)*(bx-x) - (u-x)*(bz-z)) / det
          if (b < -1e-5 || c < -1e-5 || b+c > 1.00001) continue
          const k = v * size + u
          heights[k] = Math.max(heights[k], y + b*by + c*cy)
        }
      }
    }
  }
  paint(site)
  if (vegetation) paint(vegetation)
  const cover = new DataTexture(heights, size, size, RedFormat, FloatType)
  cover.minFilter = cover.magFilter = NearestFilter
  cover.needsUpdate = true
  return cover
}
