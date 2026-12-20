import type { ModelBuilder } from './model'
import { main } from './layout'

// 卫星轮廓和沙盘均显示临广场的低楼向东北斜出，东沿向湖侧外鼓。
// 暂缺实拍的背面只保留轮廓，避免重复北立面的门窗。
const outline: [number, number][] = [
  [24, 17], [38, -14], [42, -13], [52, -5], [60, 9], [63, 23], [64, 41],
  [57, 41], [57, 50], [51, 54], [36, 57], [36, 62], [27, 62], [27, 25],
]

export function eastWing(b: ModelBuilder) {
  const h = 11.3
  b.slab('wall', outline, 0, h)
  b.slab(b.pixel ? 'roof' : 'stone', outline, h, h+0.14)
  for (let i = 0; i < outline.length; i++) {
    const [x,z] = outline[i], [u,v] = outline[(i+1)%outline.length]
    b.panel('trim', x,z,u,v,h-0.12,h+0.6,0.31)
  }
  // 连接体取低楼西沿的实际折点，后段只保留卫星图能辨出的低矮轮廓。
  const [[ax,az], [bx,bz]] = outline
  const [joinX, joinZ] = outline[outline.length - 1]
  const [, southZ] = outline[outline.length - 2]
  const link: [number, number][] = [
    [main.east, az], [ax, az], [joinX, joinZ], [main.east, joinZ],
  ]
  b.slab('darkGlass', link, 0, 9.4)
  b.slab('stone', link, 9.4, 9.65)
  b.slab('stone', [
    [main.east, joinZ], [joinX, joinZ], [joinX, southZ - 1], [main.east, southZ - 1],
  ], 0, 3.9)

  const length = Math.hypot(bx-ax, bz-az)
  const ux = (bx-ax)/length, uz = (bz-az)/length
  // 006：把沿墙的位置写成墙长的比例，两组竖窗之间留出明显空隙。
  function panel(finish: Parameters<ModelBuilder['panel']>[0], start: number, end: number,
    bottom: number, top: number, offset = 0.06, width = 0.14) {
    const x = ax + offset * uz, z = az - offset * ux
    const a = start * length, c = end * length
    b.panel(finish, x + a * ux, z + a * uz, x + c * ux, z + c * uz, bottom, top, width)
  }
  for (const base of [0.075, 0.225]) {
    for (let i = 0; i < 5; i++) {
      const d = base + i * 0.025
      panel('darkGlass', d, d + 0.007, 2.7, 6)
      panel('darkGlass', d, d + 0.007, 6.6, 10)
    }
  }

  // 石柱在格栅靠近塔楼的一侧。格栅从门楣开始，玻璃入口留在下方。
  panel('glass', 0.4, 0.88, 0.1, 9.85)
  for (let i = 0; i <= 4; i++) {
    const d = 0.4 + i * 0.12
    panel('wall', d - 0.008, d + 0.008, 0, 10.1, 0.14, 0.32)
  }
  for (const y of [2.86, 5.92]) panel('stone', 0.4, 0.88, y, y + 0.4, 0.17, 0.23)
  panel('stone', 0.506, 0.534, 0, 10.6, 0.39, 0.94)
  panel('darkGlass', 0.58, 0.88, 2.86, 8.6, 0.36, 0.44)
  for (let i = 0; i < 24; i++) {
    const d = 0.58 + i * 0.0125
    panel('metal', d, d + 0.004, 3, 8.6, 0.62, 0.16)
  }
  panel('trim', 0.575, 0.885, 2.86, 3.1, 0.5, 1.12)
  for (let i = 0; i <= 6; i++) {
    const d = 0.58 + i * 0.05
    panel('trim', d, d + 0.003, 0, 2.86, 0.23, 0.22)
  }
}
