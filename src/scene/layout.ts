// 局部坐标以入口大台阶中线底端为原点，X 东、Y 上、Z 南。单位约为米。
export const main = {
  west: -51,
  east: 16,
  front: 12,
  back: 69,
  height: 22,
  landing: 4.2,
} as const

// 001–004：幕墙、门柱、中央窄带和水槽共用 X = 0。塔楼贴着最东一道主框。
const bay = 6
const towerWest = 2.5 * bay
export const facade = {
  bay, towerWest, curtainWest: -towerWest, towerEast: towerWest + 7.8, towerFront: main.front - 1.2,
} as const

export const plaza = {
  landingFront: 7.4,
  stairWidth: 27,
  steps: 24,
  lowerSteps: 14,
  midLandingDepth: 1.5,
  centerWidth: 6.6,
  drum: { x: -55, z: 5, radius: 7.4, height: 8.7 },
} as const

// 二楼外廊和西侧楼梯共用同一条接缝。
export const westStair = { width: 5.2, topZ: main.back - 17 } as const

// 灯头、地面光斑与灯晕共用同一组位置。
export const walkY = -0.48
export const courtRoadY = -0.12
export const lampHeight = walkY + 6.87
// 长道按从大台阶底向北的距离排布，转为场景坐标时取负 Z。
export const avenue = {
  halfWidth: 11.5, halfChannel: 1.6, start: 12, end: 220,
  circle: 72, radius: 6.7, pitch: 21, firstStones: 27.5,
} as const
export const junctions = [0, 2, 4].map(i => avenue.circle + i * avenue.pitch)
export const eastOpenings = junctions.map((d, i) => i === 0 ? d : d+1.7)
export const pathLamps = [-1, 1].flatMap(side =>
  Array.from({ length: 9 }, (_, i) => ({
    x: side * 10.92, z: -(avenue.circle + (i - 2) * avenue.pitch),
  })))

// 东南档案馆入口和临湖场地的定位点。
export const archive = { x: 12, width: 7.2, front: 68.6, entry: 59.6 } as const
export type PlanPoint = [number, number]
// 自档案馆向东，四个南向玻璃开间逐级往北退。第五段有更深的侧墙和更宽的窗墙。
const archiveEast = archive.x + archive.width
const bayWidth = 7.6, setback = 3.65
export const archiveBays = Array.from({ length: 4 }, (_, i) => ({
  left: archiveEast+i*bayWidth, right: archiveEast+(i+1)*bayWidth, z: archive.entry-i*setback,
}))
const lastBay = archiveBays[archiveBays.length-1]
export const endBay = { left: lastBay.right, right: 59.5, z: lastBay.z-8.3 }

// 馆 004：通信馆斜墙靠塔体一端和外廊楼板的相交位置。
export const wingJoint = { x: 23.65, z: 11.8 }
export const wingTip = { x: 38, z: -14 }
export const lakeArc = { x: 61.9, z: 26, curvature: 0.013 }
export const field = { w: -83, e: 92, n: -avenue.end, s: 89, cut: 3.5 }
// 教学区斜路在阶底以北 62 米处经过原地块西界。向南延至校友林前的横路。
export const groveStart = 62
export function westBoundary(distance: number) {
  return field.w + (distance - groveStart) * 0.405
}
export const westCorner: PlanPoint = [westBoundary(0), 0]
// 图书馆南路仍到 X=92，湖湾外另留一圈林地。镜头和雨雪遮挡用整块场地的东界。
export const parkEdge = 174
export const lawnJoin: PlanPoint = [field.e, 60]
export const eastBoundary: PlanPoint[] = [
  [30,field.n], [53,-174], [123,-151], [145,-140], [151,-132],
  [151,-76], [166,-55], [parkEdge,-36], [parkEdge,-19],
  [163,10], [148,34], [125,57], [101,75], [field.e,76],
]
export const groundBed = -0.92
export const lakeLevel = -0.77

// 以通信馆门面为基准。沿木道向大活为正，横向往湖里为正，零点在南端木阶脚。
const dx = wingTip.x - wingJoint.x, dz = wingTip.z - wingJoint.z
const length = Math.hypot(dx, dz)
export const crossing = { halfWidth: 2, end: 15.9, turn: 3.6, rise: 0.405, tread: 1.8 }
export function pierPoint(along: number, across: number): PlanPoint {
  const offset = across - 3.25
  return [wingTip.x + (along*dx - offset*dz)/length, wingTip.z + (along*dz + offset*dx)/length]
}

// 湖 002：第一根在临水段中点外侧，第二根落在岸上。预留同一轴线接大活门框。
const first = (crossing.turn + crossing.end) / 2
const pitch = crossing.end + 1.2 - first
export const lakesideColumns = [0, 1, 2].map(i => pierPoint(first + i*pitch, crossing.halfWidth + 1.65))
// 大活西立面局部坐标。沿柱列向北为正，端柱中心为零，进深为正时朝楼内。
export function hallFront(along: number, depth = 0): PlanPoint {
  return pierPoint(first + 3*pitch + along, crossing.halfWidth + 1.65 + depth)
}
export const hallLamps = [
  { x: 22, z: -85 }, { x: 36, z: -98 }, { x: 50, z: -111 }, { x: 64, z: -124 },
  { x: 84, z: -110 }, { x: 107, z: -110 }, { x: 130, z: -110 },
]
export const sceneLamps = [...pathLamps, ...hallLamps]
const underWalk = -crossing.halfWidth + 0.3
export const inlet: PlanPoint[] = [
  [field.e, -36], [78, -38], [59, -34], [51.3, -29.3],
  pierPoint(crossing.end, 5.3), pierPoint(crossing.end, underWalk),
]
export const pierFoot = pierPoint(0, underWalk)
export const turnIn = pierPoint(0, crossing.halfWidth)
export const platformY = 0.065
export const platformEnd: PlanPoint = [81.2, 49]
export const wallEnd: PlanPoint = [79.6, 52.1]
export const bank: PlanPoint[] = [
  [43, -15.7], [53, -10], [60, -1], [64.8, 9], [66, 15],
  [65, 26], [64, 37], [69, 43], [76, 47], platformEnd,
]
export const libraryShore = [...inlet, pierFoot, turnIn, ...bank]
export const bridge = {
  hall: [113,-23] as PlanPoint, park: [132,-2] as PlanPoint,
  halfWidth: 1.62, height: 0.035, rise: 0.155, tread: 0.46,
}
