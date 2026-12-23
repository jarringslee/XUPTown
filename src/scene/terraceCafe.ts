import { facade, main, wingJoint, wingTip, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'

// 正面斜角朝向大台阶。右端贴塔体，另一端沿通信馆斜墙取点。
const start: PlanPoint = [facade.towerEast-0.68, facade.towerFront-0.25]
const end: PlanPoint = [
  wingJoint.x + (wingTip.x-wingJoint.x)*0.122,
  wingJoint.z + (wingTip.z-wingJoint.z)*0.122,
]
const dx = end[0]-start[0], dz = end[1]-start[1]
const width = Math.hypot(dx,dz)
const floor = main.landing

// 距门面中心向右、向外的偏移，按站在平台面对店门的视角计算。
function at(right: number, out: number): PlanPoint {
  return [start[0]+dx/2+(-right*dx+out*dz)/width, start[1]+dz/2+(-right*dz-out*dx)/width]
}

function shopfront(b: ModelBuilder, roof: number) {
  function strip(finish: Finish, x: number, y: number, w: number, h: number, out: number, depth: number) {
    b.panel(finish, ...at(x-w/2,out), ...at(x+w/2,out), floor+y-h/2, floor+y+h/2, depth)
  }
  const windowHeight = roof-floor-3.28
  strip('glass',0,3.28+windowHeight/2,width,windowHeight,0.05,0.12)
  for (const y of [0.8,1.6,2.4]) strip('metal',0,3.28+y,width,0.055,0.12,0.06)
  for (let i=-2; i<=2; i++) {
    strip('metal',i*width/4,(roof-floor)/2,0.065,roof-floor,0.13,0.08)
  }
  for (const x of [-0.13,0.13]) strip('trim',x,1.1,0.045,0.54,0.2,0.06)
  strip('metal',0,2.25,width,0.12,0.2,0.54)
  strip('shadow',0,2.81,width,1.03,0.12,0.2)
  if (!b.pixel) return

  // 用短笔画画两行像素店招，和门头一起合批。红底上用白咖啡杯概括店标。
  strip('cafeRed',-1.16,2.81,0.79,0.79,0.25,0.08)
  strip('lamp',-1.19,2.78,0.37,0.27,0.31,0.05)
  strip('lamp',-0.98,2.81,0.12,0.15,0.31,0.05)
  strip('lamp',-1.16,2.57,0.53,0.05,0.31,0.05)
  for (const x of [-1.25,-1.11]) strip('lamp',x,3.03,0.045,0.1,0.31,0.05)
  const stroke = (x: number, y: number, w: number, h: number) => strip('lamp',x,y,w,h,0.25,0.044)
  for (const word of ['COTTI','COFFEE']) {
    const y = word === 'COTTI' ? 3.04 : 2.58
    for (let i=0; i<word.length; i++) {
      const x = -0.44 + i*0.36, letter = word[i]
      if (letter === 'I' || letter === 'T') stroke(x,y,0.065,0.345)
      else stroke(x-0.102,y,0.061,0.345)
      if (letter === 'O') stroke(x+0.102,y,0.061,0.345)
      if (letter !== 'I') stroke(x,y+0.15,0.265,0.062)
      if (letter === 'F' || letter === 'E') stroke(x-0.025,y,0.21,0.06)
      if ('COE'.includes(letter)) stroke(x,y-0.15,0.265,0.062)
    }
  }
}

function seating(b: ModelBuilder, x: number, z: number) {
  b.cylinder('metal',x,floor+0.36,z,0.065,0.11,0.72,8)
  b.cylinder('deck',x,floor+0.735,z,0.51,0.51,0.09,12)
  for (const side of [-1,1]) {
    const cx = x+side*0.88
    for (const dz of [-0.2,0.2]) b.box('metal',cx,floor+0.21,z+dz,0.39,0.42,0.06)
    b.box('deck',cx,floor+0.47,z,0.48,0.1,0.52)
    b.box('deck',cx+side*0.22,floor+0.74,z,0.07,0.49,0.52)
  }
  // 馆 004 拍到收起的伞。保留束带，不用展开的伞面遮挡门头。
  const fabric = b.pixel ? 'cafeGreen' : 'metal'
  b.cylinder('metal',x,floor+1.27,z,0.045,0.045,2.54,8)
  b.cylinder(fabric,x,floor+1.49,z,0.11,0.29,0.8,8)
  b.cylinder(fabric,x,floor+2.13,z,0.045,0.13,0.56,8)
  b.cylinder('trim',x,floor+1.86,z,0.135,0.15,0.1,8)
  b.cylinder('trim',x,floor+2.53,z,0.075,0.075,0.09,8)
}

export function terraceCafe(b: ModelBuilder, joint: PlanPoint, wingHeight: number) {
  const roof = wingHeight-0.72
  const link: PlanPoint[] = [
    [main.east,wingJoint.z], [start[0],wingJoint.z], start, end,
    [wingJoint.x,wingJoint.z], joint, [main.east,joint[1]],
  ]
  b.slab('darkGlass',link,floor,roof)
  b.slab('stone',link,roof,roof+0.18)
  shopfront(b,roof)
  const z = facade.towerFront
  b.box(b.pixel ? 'cafeGreen' : 'metal',18.65,floor+1.38,z-0.21,6.96,2.76,0.15)
  if (b.pixel) {
    for (let i=0; i<4; i++) b.box('deck',17+i*1.12,floor+1.97,z-0.31,0.78,0.46,0.08)
  }
  for (const x of [16.83,19.78]) seating(b,x,z-1.66)
}
