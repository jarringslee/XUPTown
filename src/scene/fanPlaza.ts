import { groveTree, tree } from './grove'
import { avenue, eastOpenings, hallLamps, lampHeight, walkY, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'

const { circle, halfWidth } = avenue
export const courtY = walkY + 0.045
// 北缘从圆盘东口向东北斜切，两条弧路的两侧分别与它求交。
const slope = 0.95
const intercept = 9 - slope*halfWidth
function rim(x: number, offset = 0): PlanPoint {
  return [x, -circle - slope*x - intercept - offset]
}

const radii = eastOpenings.slice(1).map(d => Math.hypot(halfWidth, d-circle))
const pathWidth = 3.6

// 圆弧从长道东沿出发，终点满足 d - circle = slope*x + intercept。
function arc(r: number, margin = 0): PlanPoint[] {
  const start = Math.asin((halfWidth+margin)/r)
  const end = Math.acos((intercept+margin)/Math.hypot(r,r*slope)) - Math.atan(slope)
  return Array.from({length: 25}, (_,i) => {
    const angle = start + (end-start)*i/24
    return [r*Math.sin(angle), -circle-r*Math.cos(angle)]
  })
}

function curvedWalks(b: ModelBuilder) {
  for (const r of radii) {
    const band = (inner: number, outer: number, margin = 0) =>
      [...arc(r+inner,margin), ...arc(r+outer,margin).reverse()]
    const w = pathWidth/2
    b.slab('paving',band(-w,w),walkY,courtY)
    for (const side of [-1,1]) {
      b.slab('stone',band(side*w,side*(w+0.23)),walkY,courtY+0.09)
      // 低砖池在两端退让。保持长道灯脚、踏石和广场边界开敞。
      const border = band(side*(w+0.25),side*(w+1.36),3.1)
      b.slab('stone',border,walkY,walkY+0.25)
      b.slab('leaf',band(side*(w+0.36),side*(w+1.24),3.35),walkY+0.25,walkY+0.71)
    }
  }
  for (const [a,c] of [[15,29],[37,59]]) {
    b.slab('stone',[rim(a),rim(c),rim(c,1.85),rim(a,1.85)],walkY,walkY+0.31)
    b.slab('leaf',[rim(a+0.2,0.2),rim(c-0.2,0.2),rim(c-0.2,1.6),rim(a+0.2,1.6)],
      walkY+0.31,walkY+0.83)
  }

  // 两个扇区的树列共用铺装的半径，向外的一行延伸到林地。
  for (const [i,r] of [29,37,53,63,73,80,94,104].entries()) {
    const low = Math.asin(16.8/r)
    const high = Math.acos((intercept+6.6)/Math.hypot(r,slope*r))-Math.atan(slope)
    const count = Math.max(1,Math.floor((high-low)*r/7.5))
    for (let j=0; j<=count; j++) {
      const angle = low+(high-low)*j/count
      const x = r*Math.sin(angle), z = -circle-r*Math.cos(angle)
      if (r>90 && (x>52 || x<24 || z<-165)) continue
      const size = 0.82+0.19*Math.cos(5*i+j*4)
      const plant = (i+j)%3 === 1 ? tree : groveTree
      plant(b,x,walkY,z,size)
      b.crown('foliage',x-1.2,walkY+0.33,z-0.6,1.54,0.68,1.47,x)
    }
  }
}

// 大活 014、015：台阶从树池平台折向广场。相邻两段沿各自法线等距后退。
function northSteps(b: ModelBuilder) {
  const count = 6, tread = 0.84, rise = 0.145
  const run = 17, bend = 8
  const turn = Math.atan2(bend,run)
  function edge(i: number): PlanPoint[] {
    const offset = i*tread
    return [[68 + offset*Math.sin(turn), -123 - offset*Math.cos(turn)],
      [68+run+offset*Math.tan(turn/2), -123+bend-offset], [131,-123+bend-offset]]
  }
  for (let i=0; i<count; i++) {
    const top = courtY+(i+1)*rise
    b.slab(b.pixel ? 'steps' : 'stone',[...edge(i),...edge(i+1).reverse()],courtY,top)
    b.slab(b.pixel ? 'nosing' : 'trim',[...edge(i),...edge(i+0.19).reverse()],top,top+0.017)
  }
  const level = courtY+count*rise
  b.slab('paving',[...edge(count),[131,-132],[84,-132],[75,-134],[edge(count)[0][0],-132]],walkY,level)
  for (const x of [80,91,102,113,124]) {
    const z = x===80 ? -129 : -126.6
    b.box('stone',x,level+0.16,z,3.9,0.32,3.9)
    b.box('grass',x,level+0.34,z,3.5,0.06,3.5)
    groveTree(b,x,level+0.37,z,1.14)
    if (x<124) {
      for (const dx of [4,7]) b.box('metal',x+dx,level+0.22,z,0.17,0.44,0.56)
      b.box('deck',x+5.5,level+0.5,z,3.8,0.14,0.65)
      b.box('deck',x+5.5,level+0.84,z-0.28,3.8,0.54,0.1)
    }
  }
}

function borders(b: ModelBuilder) {
  for (const { x,z } of hallLamps) {
    b.cylinder('stone',x,courtY+0.24,z,0.3,0.39,0.48,10)
    b.cylinder('metal',x,courtY+2.95,z,0.11,0.23,5.2,10)
    b.cylinder(b.pixel ? 'lamp' : 'trim',x,lampHeight-0.68,z,0.32,0.22,1.49,10)
    b.cylinder('metal',x,lampHeight+0.10,z,0.43,0.33,0.09,10)
    for (const dx of [-0.29,0.29]) b.box('metal',x+dx,lampHeight-0.69,z,0.05,1.5,0.08)
  }
  for (const [x,d] of [[16.3,49],[16.2,56],[17.3,41],[25,34],[40,34.6]]) {
    tree(b,x,walkY,-d,0.95)
  }
  for (let x=72; x<139; x+=8) groveTree(b,x,walkY,-138-2*Math.sin(x),1.2)
  for (const [x,d] of [[57,144],[63,140],[70,145],[81,154],[91,146],[99,150],[110,145],[47,168]]) {
    tree(b,x,walkY,-d,0.98+0.17*Math.cos(x))
  }
  for (let d=60; d<125; d+=9) tree(b,148,walkY,-d,1.05)
  // 西北角灌木、低树避开两处入口。
  for (const [x,d] of [[77,99],[80,101],[83,101],[86,99],[89,98],[92,97]]) {
    b.crown('foliage',x,1.04,-d,2.3,1.73,2.1,x)
    b.crown('leaf',x,1.91,-d,1.8,1.36,1.8,x+2)
  }
}

export function fanPlaza(b: ModelBuilder, landing: PlanPoint[]) {
  const northTip = rim(67)
  const seam: PlanPoint[] = [[72,-46],[75,-78],[81,-101],northTip]
  const south = landing.slice(0,-1).reverse()
  b.slab(b.pixel ? 'fanInlay' : 'paving',[
    [halfWidth,-circle+9],[15,-circle+9],[19,-51],...south,...seam,rim(halfWidth),
  ],walkY,courtY)
  b.slab(b.pixel ? 'hallBrick' : 'paving',[
    ...seam,[77,-130],[134,-130],[145,-114],[145,-53],[136,-45],[95,-44],
  ],walkY,courtY)
  curvedWalks(b)
  northSteps(b)
  borders(b)
}
