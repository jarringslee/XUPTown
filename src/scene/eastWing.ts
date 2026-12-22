import type { ModelBuilder } from './model'
import { archive, facade, lakeArc, main, wingJoint, wingTip, type PlanPoint } from './layout'
import type { Finish } from './pixelTiles'

// 馆 022–025：五组凸窗、两头实墙。用一条母线求玻璃和窗下百叶的平行弧。
const bays = 5
const facets = 4
function arc(t: number, offset = 0): PlanPoint {
  const z = -7 + t * 36
  const x = lakeArc.x - lakeArc.curvature * (z - lakeArc.z) ** 2
  const tangent = 2 * lakeArc.curvature * (z - lakeArc.z)
  const alongX = offset / Math.hypot(1, tangent)
  return [x + alongX, z + tangent * alongX]
}
const outline: PlanPoint[] = [
  [wingJoint.x, wingJoint.z], [wingTip.x, wingTip.z], [42, -13], [44, -11],
  ...Array.from({ length: bays * facets + 1 }, (_, i) => arc(i / (bays * facets))),
  [60.3, 37], [58, 44], [56, 52], [archive.end, 52], [archive.end, archive.entry],
  [26, archive.entry], [26, 25],
]

function lakeWindows(b: ModelBuilder) {
  const frame = b.pixel ? 'frame' : 'metal'
  for (let i = 0; i < bays * facets; i++) {
    const t = i / (bays * facets), u = (i+1) / (bays * facets)
    const band = (finish: Finish, y: number, top: number, depth: number, width: number) =>
      b.panel(finish, ...arc(t, depth), ...arc(u, depth), y, top, width)
    band('glass', 4.24, 8.84, 0.48, 0.84)
    band('louver', 3.32, 4.24, 0.48, 0.82)
    band('trim', 3.21, 3.35, 0.5, 0.98)
    for (const y of [4.22, 5.38, 6.54, 7.7, 8.83]) band(frame, y, y+0.075, 0.91, 0.1)
    band('metal', 8.86, 9, 0.44, 1.05)
    band('glass', 8.92, 10.49, 0.05, 0.14)
    band('darkGlass', 0.94, 2.77, 0.06, 0.14)
    band('trim', 0.85, 0.96, 0.15, 0.36)
    band('stone', 2.33, 2.42, 0.14, 0.12)
    const [x,z] = arc(t, 0.91)
    b.box(frame, x, 6.08, z, i%facets ? 0.075 : 0.14, 5.63, 0.115)
    const [px,pz] = arc(t, 0.14)
    b.box('trim', px, 1.83, pz, 0.115, 1.85, 0.12)
  }
  for (let i = 0; i <= bays; i++) {
    const t = i / bays
    for (const [a,c] of [[0, 3.23], [8.99, 10.83]]) {
      b.panel('wall', ...arc(t, -0.35), ...arc(t, 0.37), a, c, 1.12)
    }
  }
  // 南头玻璃后退，露出实墙的折边。北头竖缝一直落到木道。
  for (const [a,c] of [[0.65,3.18], [3.78,6.77], [7.38,10.5]]) {
    for (const p of [0.09,0.52]) {
      b.panel('darkGlass', ...arc(1 + 8*p/36, -0.01), ...arc(1 + 8*(p+0.34)/36, -0.01), a,c,0.36)
    }
  }
  b.panel('darkGlass', 42.2,-12.92,43.42,-11.7,0.35,11.1,0.3)
  b.panel('wall', 43.7,-11.8,44.5,-10.95,0,12.3,0.83)
  b.panel('wall', 57.8,44.5,60.45,36.8,0,11.8,0.38)
  for (const x of [49.4, 53.4]) for (const y of [1.9,5.45,9.05]) {
    b.box('glass', x,y,52.07,2.5,1.68,0.18)
    b.box('trim', x,y-0.83,52.17,2.74,0.14,0.44)
  }
}

export function eastWing(b: ModelBuilder) {
  const h = 11.3
  b.slab('wall', outline, 0, h)
  b.slab(b.pixel ? 'roof' : 'stone', outline, h, h+0.14)
  // 航拍 225547 能分辨屋面的几排浅色板和低基座，设备用途、行数暂估。
  for (const [z, start, end, depth] of [[0,35.5,47.5,3.2], [9,31,53,4.3],
    [19,28,56,4.3], [29,29,56,4.3], [40,30,54,4.3], [49,30,51,3.2]]) {
    const w = end-start
    for (let x=start+0.5; x<end; x+=5) b.box('metal',x,h+0.29,z,0.27,0.35,depth-0.21)
    b.box(b.pixel ? 'roofPanel' : 'stone', start+w/2,h+0.51,z,w,0.22,depth)
    for (let x=start+1.6; x<end; x+=1.6) b.box('roof', x,h+0.65,z,0.066,0.08,depth)
  }
  for (let i = 0; i < outline.length; i++) {
    const [x,z] = outline[i], [u,v] = outline[(i+1)%outline.length]
    b.panel('trim', x,z,u,v,h-0.12,h+0.6,0.31)
  }
  lakeWindows(b)
  const [[ax,az], [bx,bz]] = outline
  const [joinX, joinZ] = outline[outline.length - 1]
  // 馆 004：暗缝只留在两栋楼之间，平台桥下有柱间和一层退墙。
  const link: PlanPoint[] = [
    [main.east, az], [ax, az], [joinX, joinZ], [main.east, joinZ],
  ]
  b.slab('darkGlass', link, main.landing, 9.4)
  b.panel('metal', facade.towerEast, az-0.08, ax, az-0.08, 6.6,6.74,0.2)
  b.slab('stone', link, 9.4, 9.65)
  b.box('wall', (main.east+joinX)/2, 1.98, joinZ-2.75, joinX-main.east, 3.96, 5.5)
  b.box('darkGlass', 22, 1.48, joinZ-5.55, 4.4, 2.92, 0.24)
  b.slab('stone', [[main.east,joinZ], [joinX,joinZ], [joinX,59], [main.east,59]], 0,4.14)

  const length = Math.hypot(bx-ax, bz-az)
  const ux = (bx-ax)/length, uz = (bz-az)/length
  // 006：把沿墙的位置写成墙长的比例，两组竖窗之间留出明显空隙。
  function panel(finish: Parameters<ModelBuilder['panel']>[0], start: number, end: number,
    bottom: number, top: number, offset = 0.06, width = 0.14) {
    const x = ax + offset * uz, z = az - offset * ux
    const a = start * length, c = end * length
    b.panel(finish, x + a * ux, z + a * uz, x + c * ux, z + c * uz, bottom, top, width)
  }
  for (const base of [0.183, 0.298]) {
    for (let i = 0; i < 5; i++) {
      const d = base + i * 0.019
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
    panel('grille', d, d + 0.006, 3, 8.6, 0.62, 0.16)
  }
  panel('trim', 0.575, 0.885, 2.86, 3.1, 0.5, 1.12)
  panel('grille', 0.57, 0.89, 2.64, 2.88, 1.01, 0.13)
  panel('sign', 0.71, 0.75, 6.86, 8.1, 0.77, 0.14)
  panel('grille', 0.58, 0.88, 0, 0.24, 0.79, 1.66)
  for (let i = 0; i <= 6; i++) {
    const d = 0.58 + i * 0.05
    panel('trim', d, d + 0.003, 0, 2.86, 0.23, 0.22)
  }
}
