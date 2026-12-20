// 玻璃在晴天映出的天空、树影和亮边。以正面中心为水平原点，纵坐标从地面向上数。
import { facade, main } from './layout'

function cloud(x: number, y: number) {
  // 同一片云跨过多扇玻璃。外圈是青色的背光面，云顶留白。
  const dx = x - 56
  const dy = y - 95
  const crown = Math.min(
    (dx*dx + (dy-3)**2) / 289, ((dx-17)**2 + (dy+1)**2) / 169,
    ((dx+14)**2 + dy*dy) / 100, ((dx+23)**2 + (dy+1)**2) / 49,
  )
  if (dy < -3 || crown > 1) return 0
  if (dy < 1 || (crown < 0.42 && dy < 6)) return 0x86d8ec
  if (dy < 5 || crown < 0.52) return 0xa3e8ef
  return 0xc6f5f0
}

export function skyGlass(x: number, y: number, variation: number) {
  // 每个小窗 8 像素宽。窗框、腰线和挑檐的悬挑深度由模型本身提供。
  const pane = x >> 3
  const level = y - Math.round((main.landing + 3.6) * 8)
  const row = level < 0 ? level + 36 : level > 70 ? level - 42 : level
  const tone = ((pane * 13 + 3) % 7 - 3) * 3
  let c = row > 57 ? 0x3282c9 : row > 49 ? 0x36a3db : row > 42 ? 0x39b9df
    : row > 35 ? 0x4bcce2 : row > 27 ? 0x56d8e2 : row > 19 ? 0x69e2de : 0x5cc5cc
  if (level >= 0 && level < 70) {
    const patch = cloud(x, y + 7) || cloud(244 - x, y - 5)
    if (patch) c = patch
    if ((y === 86 && x > 24 && x < 102) || (y === 99 && x > 141 && x < 174)) c = 0x9de1ee
  }
  // 树影在幕墙两端较高，中央给门厅上方留一片亮色。
  const side = Math.abs(x - 128) / (facade.towerWest * 8)
  const cluster = Math.cos(x * 0.19) * 4 + Math.cos(x * 0.41) * 2
  const depth = 8 + 20 * side ** 2 + cluster + (variation % 5) - row
  if (depth > 0) {
    c = depth > 12 ? 0x21618a : depth > 7 ? 0x287f9e : depth > 3 ? 0x3396aa : 0x53bfc2
    if (variation % 13 < 2) c += 0x081710
  }
  const ray = (x + Math.floor(y * 0.67)) % 113
  const shine = ray < 3 ? 26 : ray > 5 && ray < 15 ? 14 : ray === 18 ? 16 : 0
  const frame = x % 8 === 0 ? -13 : x % 8 === 7 ? 6 : 0
  const delta = tone + frame + shine
  const r = Math.min(255, (c >> 16) + delta)
  const g = Math.min(255, ((c >> 8) & 255) + delta)
  return (r << 16) | (g << 8) | (c & 255)
}

export function lobbyGlass(x: number, y: number) {
  const pane = x >> 3
  const indoor = (pane * 3 + 2) % 11
  const band = y % 32
  if (band > 26) return 0x25385c
  if (band === 26 && indoor < 4) return 0xffd78b
  if (band < 3) return 0x273857
  if (x % 8 === 0) return 0x233758
  if (x % 8 === 1 && band < 24) return 0x6696ad
  if (indoor < 2 && band >= 13 && band <= 19 && x % 8 > 2) {
    return band === 19 ? 0xf1c686 : 0x956f5f
  }
  const ray = (x + Math.floor(y * 0.65)) % 43
  if (ray === 0 || (ray > 2 && ray < 6)) return 0x4c829c
  if (band <= 6 || band > 22) return 0x244164
  return indoor < 6 ? 0x345e7e : 0x284b6e
}
