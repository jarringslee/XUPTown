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
export const lampHeight = walkY + 6.87
export const treeBedCenters = [-29, -62] as const
export const pathLamps = [-1, 1].flatMap(side =>
  treeBedCenters.map(z => ({ x: side * 10.92, z: z + 4 })))

// 东南档案馆入口和临湖场地的定位点。
export const archive = { x: 12, width: 7.2, front: 68.6, entry: 62, end: 47 } as const
export type PlanPoint = [number, number]
// 馆 004：通信馆斜墙靠塔体一端和外廊楼板的相交位置。
export const wingJoint = { x: 23.65, z: 11.8 }
export const wingTip = { x: 38, z: -14 }
export const lakeArc = { x: 61.9, z: 26, curvature: 0.013 }
export const field = { w: -83, e: 92, n: -77, s: 89, cut: 3.5 }
export const groundBed = -0.92
export const lakeLevel = -0.77

// 从大活侧往南绕到环湖木道。水边石墙和架空木台有各自的轮廓。
export const inlet: PlanPoint[] = [[field.e, -36], [78, -38], [59, -34], [48, -29], [43, -25]]
export const bank: PlanPoint[] = [
  [43, -17], [53, -10], [60, -1], [64.8, 9], [66, 15],
  [65, 26], [64, 37], [69, 43], [76, 47], [84, 49], [field.e, 49],
]
