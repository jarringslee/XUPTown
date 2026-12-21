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
