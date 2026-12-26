import type { ModelBuilder } from './model'
import { floweringHedge, tree, willow } from './grove'
import { promenade } from './avenue'
import { avenueGardens } from './avenueGardens'
import { roundabout, ringSides } from './roundabout'
import { eastCampus, lawnEdge } from './eastCampus'
import { lakeRoad, rearLawn, shoreEdge } from './lakeRoad'
import { eastGate } from './eastGate'
import { cityStreet } from './cityStreet'
import { overpass } from './overpass'
import { alumniCourt } from './alumniCourt'
import { hallGarden } from './hallGarden'
import { northwest } from './northwest'
import { teachingEdge, teachingSite } from './teachingSite'
import { westRim, northCampus, outer as northVerge } from './northCampus'
import { waterfront } from './waterfront'
import { lake } from './lake'
import { parkShore } from './lakePlan'
import { fanPlaza } from './fanPlaza'
import type { Finish } from './pixelTiles'
import {
  avenue, bank, collegeSide, librarySouth, courtRoadY, crossing, eastSite, northEdge, field, gateLamps, groundBed as bed, inlet,
  junctions, lampHeight, pathLamps, pierFoot, pierPoint, ringLamps, turnIn, walkY, wallEnd, westBoundary, westCorner,
} from './layout'

const halfPath = avenue.halfWidth
const plazaEdge = -avenue.start

type Point = [number, number]
const southEdge = 76
const westEdge = -70
const eastStart = 18
const wingCorner: Point[] = [
  [eastStart, plazaEdge], [28, plazaEdge], pierPoint(-3*crossing.tread, -crossing.halfWidth),
  pierPoint(0, -crossing.halfWidth), pierFoot, turnIn,
]

function plinth(b: ModelBuilder) {
  const base: Point[] = [
    [collegeSide(plazaEdge),plazaEdge], [westBoundary(avenue.start),plazaEdge],
    ...teachingEdge, ...westRim.slice(10),
    [eastSite.farEdge,northEdge], [eastSite.farEdge,eastSite.south], [40,eastSite.south],
    [collegeSide(librarySouth.farKerb),eastSite.south],
    [collegeSide(librarySouth.farKerb),librarySouth.farKerb],
  ]
  const outline = (inset: number) =>
    offsetRoad([base[base.length-1], ...base, base[0]], 1-inset).slice(1,-1)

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
  const { east, rear } = librarySouth
  const edge: Point[] = [
    [42, southEdge], [westEdge + 4, southEdge],
    [westEdge, southEdge - 4], [westEdge, 0],
  ]
  const perimeter: Point[] = [[41,rear], [east,rear]]
  b.slab('road', [
    [east, 0], westCorner, [westBoundary(avenue.start), plazaEdge], ...wingCorner,
    ...bank, wallEnd, ...rearLawn, ...perimeter,
  ], bed, courtRoadY)
  // 阶前铺装独立嵌入，避免菱纹随通用地砖重复到侧院和楼后。
  const inlayEdge = 14
  const verge: Point[] = [[70, 49], [51, 62], [47, 69], edge[0]]
  b.slab('paving', [
    [westEdge, plazaEdge], [-inlayEdge, plazaEdge], [-inlayEdge, 0],
    [inlayEdge, 0], [inlayEdge, plazaEdge], ...wingCorner,
    ...bank.slice(0, 8), ...verge, ...edge.slice(1),
  ], -0.12, 0)
  // 馆后路只转向东门大道，旧横向车道并回草坪。转弯和内侧路缘用同一条圆弧。
  const turn: Point[] = Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/16
    return [42+8*Math.cos(a),84-8*Math.sin(a)]
  })
  b.slab('grass', [...bank.slice(7), wallEnd, ...rearLawn, ...turn.slice(1), ...verge.toReversed()], courtRoadY, 0)
  b.box(b.pixel ? 'plazaInlay' : 'paving', 0, -0.06, plazaEdge / 2, 2 * inlayEdge, 0.12, -plazaEdge)
  const right = [...turn, ...edge]
  const curb = 0.28
  b.slab('stone', [...right, ...offsetRoad(right, curb).reverse()], courtRoadY, 0.055)
  alumniCourt(b)
  willow(b,71,0,52.5)
  waterfront(b)
  lake(b)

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

function lamp(b: ModelBuilder, x: number, z: number, foot = 0) {
  // 长道 006、009：成对的挂旗与层叠灯头。
  const transverse = junctions.includes(-z)
  const angle = transverse ? Math.PI/2 : 0
  for (const side of [-1,1]) {
    const px = transverse ? x : x+side*0.35
    const pz = transverse ? z+side*0.35 : z
    b.box(b.pixel ? 'sign' : 'metal', px, walkY+3, pz, 0.43, 1.05, 0.09, angle)
    if (b.pixel) b.box('trim', px, walkY+3, pz, 0.33, 0.8, 0.11, angle)
  }
  // 门前广场低于人行道，灯座下探到铺装面。
  b.cylinder('stone', x, walkY + 0.25-foot/2, z, 0.23, 0.32, 0.5+foot, 8)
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

function lakesideGarden(b: ModelBuilder) {
  // 木道北端与扇形广场共用这条铺装分界线。
  const landing: Point[] = [[54,-39.5], [44,-42.4], [30,-38.5], [20,-34], [15,-30.6]]
  const shore = inlet[inlet.length-1]
  const lawnEnd = pierPoint(crossing.end,-crossing.halfWidth)
  const border = landing[landing.length-1]
  b.slab('paving', [...inlet.slice(2), lawnEnd, ...landing.slice().reverse()], bed, walkY)
  b.slab('grass', [border, [15,plazaEdge], ...wingCorner.slice(0,-1), shore, lawnEnd], bed, -0.095)
  b.panel('stone', ...border, ...lawnEnd, walkY, -0.055, 0.2)

  // 矮树和草丛集中在木道西侧，高树退到广场边。中间留出看向通信馆的视线。
  for (const [x,z,size] of [[19,-19,0.3], [26,-16,0.32], [31,-19,0.28],
    [22,-25,0.24], [28,-23,0.31], [34.5,-24.4,0.25], [30,-27.4,0.22]]) {
    tree(b,x,-0.095,z,size)
  }
  for (let row=0; row<4; row++) {
    for (let col=0; col<5+row; col++) {
      const x = 16.9 + col*2.84 + Math.sin(row+col)*0.7
      const z = -15.1 - row*3.86 + Math.cos(3*col+row)*0.85
      b.crown(col%3 ? 'leaf' : 'foliage', x,0.06,z,1.27,0.37+0.11*Math.sin(x),1.21,x)
    }
  }
  b.panel('leaf', ...pierPoint(-3*crossing.tread,-2.46), ...pierPoint(0.6,-2.46), -0.1,0.84,0.88)
  for (const [x,size] of [[17.4,0.93],[24.6,1.02]]) tree(b,x,walkY,-31.6,size)
  willow(b,33,walkY,-31.7)
  return landing
}

// 馆 009、010、013：绿地外侧的落地宣传栏。按正面朝向旋转整块展板和弧形顶棚。
function noticeBoard(b: ModelBuilder, x: number, z: number, angle: number) {
  const sin = Math.sin(angle), cos = Math.cos(angle)
  const point = (u: number,v: number): Point => [x+cos*u+sin*v,z-sin*u+cos*v]
  function part(finish: Finish, u: number, y: number, v: number, w: number, h: number, d: number) {
    const [px,pz] = point(u,v)
    b.box(finish,px,y,pz,w,h,d,angle)
  }
  for (const u of [-1.68,1.68]) part('stone',u,1.34,0,0.11,2.68,0.15)
  part('metal',0,1.27,0,3.32,1.34,0.14)
  part('trim',0,2.28,0,3.33,0.62,0.15)
  for (const side of [-1,1]) {
    b.panel('sign', ...point(0,0), ...point(0,side*0.53), 2.77,2.85,3.69,-0.14)
  }
  if (!b.pixel) return
  part('grille',0,1.26,0.09,3.24,1.27,0.08)
  part('wall',0,1.18,0.14,3.08,0.93,0.05)
  part('sign',0,2.48,0.1,3.26,0.14,0.09)
  for (let i=0; i<5; i++) {
    const u = (i-2)*0.58
    part(i%2 ? 'sign' : 'grille',u,1.31,0.17,0.46,0.37,0.05)
    for (const y of [0.9,1.04]) part('stone',u,y,0.17,0.46,0.064,0.05)
    part('grille',u*0.7,2.2,0.1,0.24,0.13,0.06)
  }
}

function westGardens(b: ModelBuilder) {
  // 两块绿地分列服务大厅通道两侧。保留廊下展板前的步行带。
  const outer = -67.64, inner = -58.1
  const center = (outer+inner)/2, width = inner-outer
  const north = 19, south = 59.25
  for (const [start,end] of [[north,39.85],[47.15,south]]) {
    const z = (start+end)/2, depth = end-start
    b.box('stone',center,0.08,z,width,0.16,depth)
    b.box('grass',center,0.17,z,width-0.26,0.08,depth-0.26)
    for (const edge of [start+0.5,end-0.5]) b.box('leaf',center,0.51,edge,width-0.23,0.75,0.86)
    for (const edge of [outer+0.5,inner-0.5]) b.box('leaf',edge,0.46,z,0.82,0.63,depth-1.7)
  }
  for (const z of [24.1,34,53]) tree(b,-64.55,0.21,z,0.9)
  for (const x of [center-2.08,center+2.08]) {
    noticeBoard(b,x,north-0.37,Math.PI)
    noticeBoard(b,x,south+0.37,0)
  }
  for (const z of [24.4,33.4]) noticeBoard(b,outer-0.39,z,-Math.PI/2)
}

function garden(b: ModelBuilder) {
  const { n } = field
  b.slab('grass', [
    [westBoundary(avenue.start),plazaEdge], [westBoundary(-n),n], [-halfPath,n], [-halfPath,plazaEdge],
  ], bed, walkY)
  const landing = lakesideGarden(b)
  b.slab('grass', [
    [halfPath,n], ...ringSides.east.toReversed(), ...northVerge.slice(1), ...lawnEdge, ...shoreEdge, ...parkShore, ...inlet.slice(0,3),
    ...landing, [15,plazaEdge], [halfPath, plazaEdge],
  ], bed, walkY)

  for (const side of [-1, 1]) {
    // 仅保留靠馆一段原树池，北段按三处林间路口另行开口。
    const x = side * (halfPath + 1.65)
    const z = -29
    b.box('stone', x, walkY + 0.16, z, 3.3, 0.32, 26)
    b.box('wall', x, walkY + 0.36, z, 3.46, 0.08, 26.16)
    b.box('grass', x, walkY + 0.42, z, 2.98, 0.04, 25.7)
    if (b.pixel) floweringHedge(b, x - side, walkY + 0.44, z, 24.9)
    else b.box('foliage', x - side, walkY + 0.75, z, 0.86, 0.62, 24.9)
    for (const dz of [-7, 7]) {
      tree(b, x + side * 0.35, walkY + 0.44, z + dz, dz < 0 ? 1.12 : 0.85)
    }
    const seat = side * 10.78, seatZ = z+2
    for (const dz of [-0.78, 0.78]) {
      b.box('metal', seat, walkY + 0.2, seatZ + dz, 0.45, 0.4, 0.14)
    }
    b.box('stone', seat, walkY + 0.455, seatZ, 0.62, 0.11, 2.28)
    b.box('stone', seat + side * 0.26, walkY + 0.7, seatZ, 0.1, 0.38, 2.28)
  }
  avenueGardens(b)
  fanPlaza(b,landing)

  // 广场西端开敞，树列退到北边。西侧台阶前留出绕行视线。
  for (const x of [-65, -47, -29]) {
    b.box('stone', x, -0.12, -14.3, 12, 0.72, 3.6)
    b.box('grass', x, 0.265, -14.3, 11.6, 0.05, 3.2)
    if (b.pixel) floweringHedge(b, x, 0.29, -13.2, 10.9, true)
    else b.box('leaf', x, 0.55, -13.2, 10.9, 0.52, 0.7)
    tree(b, x, 0.29, -14.7, 0.82)
  }
  westGardens(b)
  // 馆 001–003：花带靠长道一端留树，格栅门口保持开敞。
  for (const x of [18.8,25.7]) {
    b.box('stone', x,0.13,-10.2,6.71,0.26,6.2)
    b.box('grass', x,0.27,-10.2,6.36,0.06,5.9)
    b.box('leaf', x,0.56,-7.68,6.36,0.73,0.73)
    if (x > 20) tree(b,x,0.3,-10.4,0.82)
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
  for (const x of [54,63,72,81]) tree(b,x,0,81+1.3*Math.sin(x),1.05+0.18*Math.cos(x))
  tree(b,57,walkY,-38,0.85)
}

export function grounds(b: ModelBuilder) {
  plinth(b)
  court(b)
  promenade(b)
  roundabout(b)
  northCampus(b)
  northwest(b,westRim)
  teachingSite(b,[[westBoundary(-field.n),field.n],...ringSides.west,...westRim.slice(0,10)])
  garden(b)
  eastCampus(b)
  lakeRoad(b)
  eastGate(b)
  cityStreet(b)
  overpass(b)
  hallGarden(b)
  for (const { x, z } of [...pathLamps,...ringLamps]) lamp(b, x, z)
  for (const { x, z } of gateLamps) lamp(b, x, z, 0.15)
}
