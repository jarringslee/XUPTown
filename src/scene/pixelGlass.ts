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

// 阴云把晴日的高饱和天光压成灰蓝色。亮带跨越窗格，水痕沿单块玻璃下垂。
export function rainGlass(x: number, y: number, noise: number) {
  const pane = x >> 3
  const ripple = 3 * Math.sin(x / 11) + 1.6 * Math.cos(x / 3.5)
  const row = (y + 8) % 70
  const line = row + ripple
  const shade = Math.abs(x-128) / 10 + 2 * Math.sin(x/2) + noise % 5
  const base = row < shade ? 0x345669 : line < 24 ? 0x749aab : line < 34 ? 0x9bbaca :
    line < 40 ? 0xaac5d3 : line < 53 ? 0x7694ad : 0x577490
  const streak = (x*13 + Math.floor(y/15)*5) % 23 === 0 && y%15 < 10
  const variation = (pane*7 % 11 - 5) * 2
  const delta = x%8 === 0 ? -24 : x%8 === 7 || streak ? 21 : noise%61 === 0 ? 36 : 0
  return base + (variation + delta) * 0x010101
}

// 雪天玻璃映出浅色天光和带雪的树梢。保留竖向窗格，让主楼在低对比的天空前仍然清楚。
export function snowGlass(x: number, y: number, noise: number) {
  const row = (y + 8) % 70
  const edge = 8 + 10 * ((x-128)/128)**2 + 3*Math.cos(x*0.18) + 2*Math.cos(x*0.52) + noise%4
  const band = row + 2*Math.sin(x/23)
  let c = band < 25 ? 0x96b4c9 : band < 34 ? 0xadc7d7 : band < 42 ? 0x96b4cc : band < 52 ? 0x819ebb : 0x6e8eaf
  if (row < edge) c = row < edge - 3 ? 0x4a6882 : noise%4 ? 0x91afc2 : 0xd2e4ed
  const tone = ((x>>3)*13 % 7 - 3) * 3 + (x%8 === 0 ? -23 : x%8 === 7 ? 11 : 0)
  return c + tone * 0x010101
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

// 从下往上的窗组。0 为暗窗，1 为远处余光，2 和 3 为不同亮度的阅览室。
const rooms = [
  '000210000100',
  '010000000010',
  '012203220011',
  '000012003210',
  '003100021000',
  '001000000020',
]
const sills = [0, 33, 62, 102, 134, 164]

function nightPane(x: number, y: number, noise: number, recessed: boolean) {
  const pane = x >> 3
  const floor = sills.findLastIndex(sill => y >= sill)
  const row = y - sills[floor]
  const room = Math.floor((pane + 2) / 3)
  const lobby = recessed && floor === 1 && Math.abs(x - 128) < 72
  const light = lobby ? 3 : Number(rooms[floor][room])
  const lit = light > 0 && (!recessed || floor <= 1 || light === 3)
  const edge = x % 8
  if (edge === 0) return lit ? 0x624454 : 0x13264b
  if (!lit) {
    const leaves = 3 + 3 * Math.cos(x / 7) + 2 * Math.sin(x / 3) + noise % 4
    if (row < leaves) return row < leaves - 3 ? 0x111d43 : 0x193463
    const shine = (x + (y >> 1)) % 53
    if (shine < 2 || edge === 7) return 0x4675a5
    if (shine < 8) return 0x30578f
    if (row === 11 && (x + room) % 21 < 7) return 0x5683b4
    return row > 19 ? 0x1b305d : row > 11 ? 0x23427b : 0x284d81
  }

  // 灯管、窗下的桌面和书架剪影只占几格，远看仍以整间教室的冷暖为主。
  const ceiling = lobby ? 18 : floor === 4 ? 21 : floor === 2 ? 32 : 24
  const lamp = (x + 3 * room) % 16
  if (row >= ceiling - 2 && row < ceiling && lamp > 2 && lamp < 14) return light === 1 ? 0xf6b789 : 0xfff8ce
  if (row >= ceiling + 2) return row === ceiling + 2 ? 0x8e5350 : 0x583953
  if (edge === 1) return 0xc4805d
  if (lobby) {
    if (row < 2 || row === 8) return 0xd08653
    return row > 11 ? 0xffe4a1 : 0xffc568
  }
  const desk = Math.floor(ceiling * 0.34)
  const books = (pane * 3 + room) % 6
  if (row < desk + books && edge < 6) return row === desk + books - 1 ? 0xaf6762 : 0x694754
  if (row < desk) return 0x945662
  if (light === 1) return row > 15 ? 0xd18c67 : 0x9f6163
  if (row < desk + 2) return 0xe38b54
  if (light === 3) return row > 15 ? 0xffdaa0 : 0xffaf64
  return row > 15 ? 0xf6ad65 : 0xe98652
}

export const nightGlass = (x: number, y: number, n: number) => nightPane(x, y, n, false)
export const nightLobby = (x: number, y: number, n: number) => nightPane(x, y, n, true)
