import { CubicBezierCurve, Vector2 } from 'three'
import { bridge, lawnJoin, libraryShore, platformEnd, wallEnd, type PlanPoint } from './layout'

const { hall, park, halfWidth: w, height, rise, tread } = bridge
export const dx = park[0]-hall[0], dz = park[1]-hall[1]
export const length = Math.hypot(dx,dz)
export const walkwayY = height - 3*rise
export const lowerEnd = length + 2*tread
export const landingEnd = lowerEnd + 3.5

// A → B 为正，站在大活朝林地看，右侧为主湖。台阶、扶手和水岸共用同一桥轴。
export function at(distance: number, side = 0): PlanPoint {
  return [hall[0]+(distance*dx-side*dz)/length, hall[1]+(distance*dz+side*dx)/length]
}

function curve(a: PlanPoint, b: PlanPoint, c: PlanPoint, d: PlanPoint, count: number) {
  const arc = new CubicBezierCurve(new Vector2(...a),new Vector2(...b),new Vector2(...c),new Vector2(...d))
  return arc.getSpacedPoints(count).map((v): PlanPoint => [v.x,v.y])
}

// C → B。前两小段为木阶，弧线内侧落在水边，外侧接林地和桥头平台。
const shift = ([x,z]: PlanPoint, n: number): PlanPoint => [x+n*0.445,z+n*0.117]
const arc = curve(shift(platformEnd,2), [116,59], [134,34], at(lowerEnd,w), 36)
export const inner = [platformEnd,shift(platformEnd,1),...arc]
export const outer = [wallEnd,shift(wallEnd,1),...arc.map(([x,z],i): PlanPoint => {
  if (i===0) return shift(wallEnd,2)
  if (i===arc.length-1) return at(landingEnd,w)
  const a = arc[i-1], b = arc[i+1]
  const sx = b[0]-a[0], sz = b[1]-a[1]
  // 斜桥的落脚面和木道不垂直。最后几道横板逐渐转向桥轴，避免外沿折回石径。
  const normal = new Vector2(-sz,sx).normalize()
  const blend = Math.max(0,1-(arc.length-1-i)/5)
  normal.lerp(new Vector2(dx/length,dz/length),blend*blend*(3-2*blend)).setLength(3.5)
  return [x+normal.x,z+normal.y]
})]

// 湖 008：东北端仍然是水面。只估算树冠下的弧岸，不把绿色覆盖画成陆地。
const bay = [
  ...curve(at(lowerEnd,-w), [146,-10], [160,-13], [161,-27], 15),
  ...curve([161,-27], [163,-48], [143,-50], [133,-39], 16).slice(1),
  ...curve([133,-39], [128,-33], [123,-26], at(-tread,-w), 10).slice(1),
]
const nearShore: PlanPoint[] = [at(-tread,w), [106,-26.5], [101,-32], [96,-35]]
// 两个桥台之间的水面不分割。草地则沿平台外侧退让。
export const parkShore = [lawnJoin, ...outer, at(landingEnd,-w), ...bay, ...nearShore]
export const water = [...libraryShore, ...inner.slice(1), ...bay, ...nearShore]
