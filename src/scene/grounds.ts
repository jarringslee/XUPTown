import type { ModelBuilder } from './model'
import { floweringHedge, pixelTree, willow } from './grove'
import { waterfront } from './waterfront'
import { bank, field, groundBed as bed, inlet, lampHeight, pathLamps, treeBedCenters, walkY } from './layout'

// 广场面为零。北面长道的三步高差和槽宽按 001、012 暂估。
const halfPath = 11.5
const halfChannel = 1.6
const plazaEdge = -12

type Point = [number, number]
const roadWidth = 8
const southEdge = 76
const westEdge = -70
const eastStart = 18
const northEdge = -17
const roadNorth = northEdge - roadWidth

function plinth(b: ModelBuilder) {
  const outline = (inset: number): Point[] => {
    const w = field.w - 1 + inset, e = field.e + 1 - inset
    const n = field.n - 1 + inset, s = field.s + 1 - inset
    const cut = 4 - inset * 0.58
    return [
      [w + cut, n], [e - cut, n], [e, n + cut], [e, s - cut],
      [e - cut, s], [w + cut, s], [w, s - cut], [w, n + cut],
    ]
  }

  // 上板边沿向外挑出，底边内收，低角度绕行时能看到一圈阴缝。
  b.slab('stone', outline(1), -3.8, -3.25)
  b.slab('metal', outline(1.35), -3.25, -2.9)
  b.slab('wall', outline(0), -2.9, -1.3)
  b.slab('trim', outline(0.25), -1.3, bed)
}

// 相邻两段的平行线交于同一折点，弯道处两边的路缘石也能连续拼接。
function offsetRoad(edge: Point[], distance: number): Point[] {
  const normals = edge.slice(1).map(([x, z], i) => {
    const dx = x - edge[i][0], dz = z - edge[i][1]
    const length = Math.hypot(dx, dz)
    return [dz / length, -dx / length]
  })
  return edge.map(([x, z], i) => {
    const [ax, az] = normals[i - 1] ?? normals[0]
    const [bx, bz] = normals[i] ?? normals[i - 1]
    const scale = distance / (1 + ax * bx + az * bz)
    return [x + (ax + bx) * scale, z + (az + bz) * scale]
  })
}

function court(b: ModelBuilder) {
  // 道路在馆东让出石岸和湖面。西侧、南侧沿用原来的道路宽度。
  const { w, e, s, cut } = field
  const edge: Point[] = [
    [e, southEdge], [westEdge + 4, southEdge],
    [westEdge, southEdge - 4], [westEdge, 0],
  ]
  const outer = offsetRoad(edge, roadWidth)
  const perimeter: Point[] = [[e, s - cut], [e - cut, s], [w + cut, s], [w, s - cut]]
  b.slab('road', [
    [w, plazaEdge], [eastStart, plazaEdge], [eastStart, roadNorth], inlet[inlet.length - 1],
    ...bank, ...perimeter,
  ], bed, -0.12)
  // 阶前铺装独立嵌入，避免菱纹随通用地砖重复到侧院和楼后。
  const inlayEdge = 14
  const verge: Point[] = [[70, 49], [51, 62], [47, 69], [47, southEdge]]
  b.slab('paving', [
    [westEdge, plazaEdge], [-inlayEdge, plazaEdge], [-inlayEdge, 0],
    [inlayEdge, 0], [inlayEdge, plazaEdge], [eastStart, plazaEdge],
    [eastStart, northEdge], ...bank.slice(0, 8), ...verge, ...edge.slice(1),
  ], -0.12, 0)
  b.slab('grass', [...bank.slice(7), edge[0], ...verge.slice().reverse()], -0.12, 0)
  b.box(b.pixel ? 'plazaInlay' : 'paving', 0, -0.06, plazaEdge / 2, 2 * inlayEdge, 0.12, -plazaEdge)
  b.slab('grass', [...outer, [w, 0], ...perimeter.reverse()], -0.12, 0)
  const curb = 0.28
  b.slab('stone', [...edge, ...offsetRoad(edge, curb).reverse()], -0.12, 0.055)
  b.slab('stone', [...outer, ...offsetRoad(edge, roadWidth - curb).reverse()], -0.12, 0.055)
  // 通信馆入口旁的铺地连到上木台的踏步，和车道分开。
  b.box('paving', 30.5,-0.06,-21,25,0.12,8)
  b.box('stone', 26.3,-0.04,northEdge,16.6,0.19,curb)
  b.box('stone', 26,0.11,-21,14,0.22,5.8)
  b.box('grass', 26,0.235,-21,13.6,0.05,5.4)
  b.box('leaf', 26,0.56,-23.15,13.46,0.68,0.92)
  willow(b,28,0.26,-21)
  willow(b,45,walkY,-30.5)
  willow(b,71,0,52.5)
  for (const z of [-21.6,-18.8]) b.cylinder('wall',37,4.41,z,0.46,0.46,8.82,16)
  for (const x of [68,79,88]) tree(b,x,walkY,-41.9,1.05)
  waterfront(b)

  // 原有分格止于装饰区两侧。
  for (let x = -64; x <= 16; x += 4) {
    if (Math.abs(x) <= inlayEdge) continue
    b.box('seam', x, 0.007, -6, 0.065, 0.014, 11.8)
  }
  for (const z of [-10, -6, -2]) {
    for (const [left, right] of [[westEdge + 0.25, -inlayEdge], [inlayEdge, eastStart - 0.25]]) {
      b.box('seam', (left + right) / 2, 0.012, z, right - left, 0.024, 0.085)
    }
  }
}

function promenade(b: ModelBuilder) {
  // 012 的中线是真实下沉的窄槽。仍不推测水面和水流。
  const width = halfPath - halfChannel
  const middle = halfChannel + width / 2
  const tread = 0.46
  const start = plazaEdge - 2 * tread
  const end = -44
  b.box('metal', 0, bed + 0.035, (end + plazaEdge) / 2, 2 * halfChannel, 0.07, plazaEdge - end)
  for (let i = 0; i < 4; i++) {
    const top = -0.17 * (i + 1)
    b.box('roof', 0, (bed + top) / 2, plazaEdge - (i + 0.5) * tread,
      2 * halfChannel, top - bed, tread)
  }

  for (const side of [-1, 1]) {
    const x = side * middle
    for (let i = 0; i < 2; i++) {
      const top = walkY * (i + 1) / 3
      b.box('stone', x, (bed + top) / 2, plazaEdge - (i + 0.5) * tread, width, top - bed, tread)
    }
    b.box(b.pixel ? 'walkInlay' : 'paving', x, (bed + walkY) / 2, (end + start) / 2,
      width, walkY - bed, start - end)
    b.box('stone', side * (halfChannel + 0.1), walkY, (end + start) / 2, 0.2, 0.055, start - end)
    for (let z = -36; z > field.n; z -= 4) {
      b.box('seam', x, walkY + 0.01, z, width - 0.5, 0.02, 0.09)
    }
  }

  b.box('paving', 0, (bed + walkY) / 2, (end - 77) / 2, 2 * halfPath, walkY - bed, end + 77)
  // 225545、225547 可见约四列四排。保持原跨槽位置和顶面高度，石块与底座分开。
  const foot = bed + 0.07
  const under = walkY - 0.1
  for (let col = 0; col < 4; col++) {
    const x = (col - 1.5) * 0.76
    for (let row = 0; row < 4; row++) {
      const z = -27.5 + (row - 1.5) * 0.88
      b.box('roof', x, (foot + under) / 2, z, 0.38, under - foot, 0.42)
      b.box('stone', x, walkY - 0.05, z, 0.62, 0.1, 0.66)
    }
  }
  for (let z = -18; z > end; z -= 6) {
    b.box('roof', 0, -0.82, z, 3.18, 0.06, 0.17)
  }
}

function tree(b: ModelBuilder, x: number, y: number, z: number, size: number) {
  if (b.pixel) return pixelTree(b, x, y, z, size)

  // 树冠偏心组合，固定种子保证重进场景和机位对照时轮廓一致。
  const seed = Math.round((x + 84) * 173 + z + 78)
  const side = seed % 2 ? -1 : 1
  b.cylinder('bark', x, y + 1.85 * size, z, 0.13 * size, 0.24 * size, 3.7 * size, 8)
  b.crown('foliage', x, y + 4.6 * size, z, 2.65 * size, 2.35 * size, 2.5 * size, seed)
  b.crown('leaf', x + side * 0.7 * size, y + 6.1 * size, z - 0.2, 2 * size, 1.95 * size, 2.03 * size, seed + 1)
}

function lamp(b: ModelBuilder, x: number, z: number) {
  // 008、012 的灯杆有层叠的托盘和向四周挑出的灯头。
  b.cylinder('stone', x, walkY + 0.25, z, 0.23, 0.32, 0.5, 8)
  b.cylinder('metal', x, walkY + 3.6, z, 0.08, 0.14, 6.4, 8)
  for (let i = 0; i < 6; i++) {
    const r = 0.36 + i * 0.055
    b.cylinder('wall', x, walkY + 3.95 + i * 0.46, z, r, r - 0.15, 0.19, 8)
  }
  for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    b.panel('stone', x, z, x + dx * 0.8, z + dz * 0.8, walkY + 6.65, walkY + 6.8, 0.18)
    b.box(b.pixel ? 'lamp' : 'trim', x + dx * 0.88, lampHeight, z + dz * 0.88,
      dx ? 0.66 : 0.31, 0.16, dz ? 0.66 : 0.31)
  }
}

function garden(b: ModelBuilder) {
  const { w, e, n, cut } = field
  b.slab('grass', [
    [w, n + cut], [w + cut, n], [-halfPath, n], [-halfPath, plazaEdge], [w, plazaEdge],
  ], bed, walkY)
  b.slab('grass', [
    [halfPath, n], [e - cut, n], [e, n + cut], ...inlet,
    [eastStart, roadNorth], [eastStart, plazaEdge], [halfPath, plazaEdge],
  ], bed, walkY)

  for (const side of [-1, 1]) {
    // 树池之间留横向通道，长椅朝向长道。
    const x = side * (halfPath + 1.65)
    for (const z of treeBedCenters) {
      b.box('stone', x, walkY + 0.16, z, 3.3, 0.32, 26)
      b.box('wall', x, walkY + 0.36, z, 3.46, 0.08, 26.16)
      b.box('grass', x, walkY + 0.42, z, 2.98, 0.04, 25.7)
      if (b.pixel) floweringHedge(b, x - side, walkY + 0.44, z, 24.9)
      else b.box('foliage', x - side, walkY + 0.75, z, 0.86, 0.62, 24.9)
      for (const dz of [-7, 7]) {
        tree(b, x + side * 0.35, walkY + 0.44, z + dz, dz < 0 ? 1.12 : 0.85)
      }
      const seat = side * 10.78
      for (const dz of [-0.78, 0.78]) {
        b.box('metal', seat, walkY + 0.2, z + dz, 0.45, 0.4, 0.14)
      }
      b.box('stone', seat, walkY + 0.455, z, 0.62, 0.11, 2.28)
      b.box('stone', seat + side * 0.26, walkY + 0.7, z, 0.1, 0.38, 2.28)
    }
  }

  // 广场西端开敞，树列退到北边。西侧台阶前留出绕行视线。
  for (const x of [-65, -47, -29]) {
    b.box('stone', x, -0.12, -14.3, 12, 0.72, 3.6)
    b.box('grass', x, 0.265, -14.3, 11.6, 0.05, 3.2)
    if (b.pixel) floweringHedge(b, x, 0.29, -13.2, 10.9, true)
    else b.box('leaf', x, 0.55, -13.2, 10.9, 0.52, 0.7)
    tree(b, x, 0.29, -14.7, 0.82)
  }
  for (const z of [23, 34, 53]) {
    b.box('stone', -65, 0.09, z, 4, 0.18, 8)
    b.box('grass', -65, 0.205, z, 3.6, 0.05, 7.6)
    tree(b, -65, 0.23, z, 0.9)
  }
  for (const z of [39.2, 47.8]) {
    b.box('stone',-62.8,0.12,z,10.7,0.24,1.4)
    b.box('leaf',-62.8,0.54,z,10.4,0.65,1.21)
  }
  // 馆 001–003：花带靠长道一端留树，格栅门口保持开敞。
  for (const x of [18.8,25.7]) {
    b.box('stone', x,0.13,-10.2,6.71,0.26,6.2)
    b.box('grass', x,0.27,-10.2,6.36,0.06,5.9)
    b.box('leaf', x,0.56,-7.68,6.36,0.73,0.73)
    if (x < 20) tree(b,x,0.3,-10.4,0.8)
    else if (b.pixel) floweringHedge(b,x,0.3,-9.2,5.68,true)
  }
  // 馆 014–020：本侧树列在路缘以内，东南角给入口和停车带留空。
  for (const x of [-46, -38, -27, -19, -9, 0, 8]) {
    b.box('stone', x, 0.09, 73.8, 6.8, 0.18, 2.2)
    b.box('grass', x, 0.19, 73.8, 6.45, 0.07, 1.86)
    tree(b, x, 0.22, 73.8, 0.86 + Math.sin(x) * 0.12)
  }
  for (const [x, z] of [[42, 71], [50, 67], [59, 61], [68, 55], [81, 54], [88, 66], [78, 71]]) {
    b.box('stone', x, 0.06, z, 2.1, 0.12, 2.1)
    b.box('grass', x, 0.13, z, 1.8, 0.05, 1.8)
    tree(b, x, 0.15, z, 0.92)
  }
  for (const x of [-61, -51, -42, -33, -23, -13, 5, 15, 25, 34, 44]) {
    tree(b, x, 0, (southEdge + roadWidth + field.s) / 2, 1.1 + 0.18 * Math.cos(x))
  }
  for (const [x, z, size] of [
    [-71, -53, 1.18], [-65, -56, 0.81], [-49, -34, 1.04], [-42, -38, 0.74],
    [-31, -63, 0.94], [38, -55, 1.19], [44, -53, 0.9], [56, -38, 0.85],
  ]) {
    tree(b, x, walkY, z, size)
  }
}

export function grounds(b: ModelBuilder) {
  plinth(b)
  court(b)
  promenade(b)
  garden(b)
  for (const { x, z } of pathLamps) lamp(b, x, z)
}
