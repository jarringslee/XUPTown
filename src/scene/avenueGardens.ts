import { Vector3 } from 'three'
import { avenue, courtRoadY, eastOpenings, groveStart, junctions, walkY, westBoundary, type PlanPoint } from './layout'
import { groveTree, tree } from './grove'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'

const { halfWidth, end } = avenue
const sidewalk = 6
const pathTop = walkY + 0.045
const branchWidth = 5.6
const rampEnd = avenue.start + 5.5
const bendRadius = 8.7
const pathExit = rampEnd + bendRadius
const pathX = -80.9

// 外侧人行道沿斜边等宽。d 为向北的距离，offset 从斜边向东量。
function strip(from: number, to: number, offset: number, width: number): PlanPoint[] {
  const a = westBoundary(from)+offset, b = westBoundary(to)+offset
  return [[a,-from],[a+width,-from],[b+width,-to],[b,-to]]
}

// 横路比林间路高 31.5 厘米。两处入口共用坡长，斜向人行道两边沿原斜线下降。
function ramp(b: ModelBuilder, finish: Finish, left: number, width: number, shift = 0) {
  const a = new Vector3(left,courtRoadY,-avenue.start)
  const c = new Vector3(left+width+shift,pathTop,-rampEnd)
  const right = new Vector3(left+width,a.y,a.z)
  const endLeft = new Vector3(left+shift,c.y,c.z)
  const foot = (p: Vector3) => new Vector3(p.x,walkY,p.z)
  b.face(finish,a,right,c,endLeft)
  b.face('stone',a,endLeft,foot(endLeft),foot(a))
  b.face('stone',c,right,foot(right),foot(c))
}

// 西北绿化 ①②：砖路自馆前转向西侧。内外圆弧各自接到人行道内沿。
function cornerWalk(b: ModelBuilder) {
  const brick = b.pixel ? 'brickWalk' : 'paving'
  ramp(b,'paving',westBoundary(avenue.start),sidewalk,westBoundary(rampEnd)-westBoundary(avenue.start))
  ramp(b,brick,pathX-1,2)
  const edge = (offset: number): PlanPoint[] => {
    const radius = bendRadius + offset
    const points: PlanPoint[] = []
    for (let i=0; i<=16; i++) {
      const a = i*Math.PI/32
      points.push([pathX-bendRadius+radius*Math.cos(a), -rampEnd-radius*Math.sin(a)])
    }
    points.push([westBoundary(pathExit+offset)+sidewalk,-pathExit-offset])
    return points
  }
  const outline = (w: number) => [...edge(w),...edge(-w).reverse()]
  b.slab('stone',outline(1.14),walkY,pathTop-0.016)
  b.slab(brick,outline(1),pathTop-0.016,pathTop)
}

function powerCabinet(b: ModelBuilder) {
  const x = -88.4, z = -18.65
  const shell = b.pixel ? 'enamel' : 'roof'
  b.box('stone',x,walkY+0.26,z,3.35,0.52,4.55)
  b.box(shell,x,walkY+1.83,z,3.12,2.62,4.36)
  b.box('metal',x,walkY+3.14,z,3.27,0.08,4.51)
  b.box(shell,x,walkY+3.23,z,3.4,0.12,4.64)
  // 朝向人行道的遮雨檐、百叶和两端的对开门缝。
  for (const side of [-1,1]) {
    const front = z+side*2.19
    b.box('metal',x,walkY+1.82,front,0.055,2.58,0.05)
    b.box('trim',x+0.12,walkY+1.79,front,0.065,0.26,0.09)
    b.box('metal',x+side*1.55,walkY+1.82,z,0.065,2.56,0.055)
  }
  b.box(shell,x-1.73,walkY+2.82,z,0.44,0.27,1.7)
  b.box('shadow',x-1.57,walkY+2.33,z,0.08,0.69,1.54)
  for (let i=0; i<5; i++) b.box(shell,x-1.65,walkY+2.06+0.13*i,z,0.2,0.068,1.56)
  if (b.pixel) {
    b.box('trim',x-1.58,walkY+2.36,z-1.44,0.06,0.43,0.34)
    b.box('brass',x-1.62,walkY+2.41,z-1.44,0.035,0.16,0.24)
  }

  // 侧面用竖杆透出箱体，四角立柱只生成一次。
  const corners: PlanPoint[] = [[-2.95,-3.32],[2.95,-3.32],[2.95,3.32],[-2.95,3.32]]
  for (let i=0; i<4; i++) {
    const [u,v] = corners[i], [s,t] = corners[(i+1)%4]
    for (const h of [0.23,1.56]) {
      b.panel('metal',x+u,z+v,x+s,z+t,walkY+h-0.045,walkY+h+0.045,0.09)
    }
    const count = Math.round(Math.hypot(s-u,t-v)/0.29)
    for (let j=0; j<count; j++) {
      const w = j === 0 ? 0.14 : 0.057
      const h = j === 0 ? 1.91 : 1.73
      b.box('metal',x+u+(s-u)*j/count,walkY+h/2,z+v+(t-v)*j/count,w,h,w)
    }
  }
}

// 各路口留短直段，穿林后缓弯两次。终点两侧独立求交，完整贴合斜向人行道。
function pathEdge(index: number, offset: number): PlanPoint[] {
  const start = junctions[index]
  const shift = [4,5,4][index], bend = [5.2,3.9,2.55][index]
  const exit = westBoundary(start+shift+offset)+sidewalk
  return Array.from({length: 33}, (_,i) => {
    const t = i/32
    const arc = Math.sin(2*Math.PI*t) * Math.sin(Math.PI*t)
    const d = start + offset + shift*t*t*(3-2*t) - bend*arc
    return [-halfWidth + (exit+halfWidth)*t, -d]
  })
}

function plantWest(b: ModelBuilder) {
  const routes = junctions.map((_,i) => pathEdge(i,0))
  for (let i=0; i<routes.length; i++) {
    const half = branchWidth/2
    const outline = (w: number) => [...pathEdge(i,-w), ...pathEdge(i,w).reverse()]
    b.slab('stone',outline(half),walkY,pathTop)
    b.slab('paving',outline(half-0.28),pathTop,pathTop+0.018)
  }

  cornerWalk(b)
  powerCabinet(b)
  b.slab('paving',strip(rampEnd,end,0,sidewalk),walkY,pathTop)
  b.slab(b.pixel ? 'brass' : 'stone',strip(rampEnd,groveStart,0,0.24),pathTop,pathTop+0.085)
  b.slab('stone',strip(groveStart,end,0,0.24),pathTop,pathTop+0.085)
  // 供电箱一带的行道树直接栽在铺面内，弯道口留出视线。
  for (const d of [19,32,44,55]) {
    b.slab('stone',strip(d-1.1,d+1.1,0.64,2.2),pathTop,pathTop+0.06)
    b.slab('grass',strip(d-0.95,d+0.95,0.8,1.88),pathTop+0.06,pathTop+0.073)
    groveTree(b,westBoundary(d)+1.74,pathTop+0.073,-d,1.19)
  }
  // 矮灌木只围树池的四边，教学区一侧留出连续的步行带。
  for (let d=groveStart+5; d<end-3; d+=13) {
    b.slab('stone',strip(d-1.76,d+1.76,0.36,2.94),pathTop,pathTop+0.16)
    b.slab('grass',strip(d-1.6,d+1.6,0.53,2.6),pathTop+0.16,pathTop+0.2)
    for (const x of [0.53,2.55])
      b.slab('leaf',strip(d-1.6,d+1.6,x,0.58),pathTop+0.2,pathTop+0.85)
    for (const h of [d-1.6,d+0.96])
      b.slab('leaf',strip(h,h+0.64,1.11,1.44),pathTop+0.2,pathTop+0.85)
    groveTree(b,westBoundary(d)+1.83,pathTop+0.2,-d,1.14)
  }
  // 横路绿篱在小径入口断开。供电箱外侧留空，沿斜边从弯道以北接回原有绿篱。
  for (const [x1,x2] of [[westBoundary(avenue.start)+sidewalk+1.75,pathX-1.9],[pathX+1.9,-71.9]]) {
    b.box('leaf',(x1+x2)/2,walkY+0.43,-avenue.start-0.85,x2-x1,0.86,1.05)
    b.box(b.pixel ? 'brass' : 'stone',(x1+x2)/2,courtRoadY,-avenue.start-0.14,x2-x1,0.13,0.28)
  }
  let from = pathExit + 2.3
  for (const route of routes) {
    const d = -route[route.length-1][1]
    b.slab('foliage',strip(from,d-4,sidewalk+0.25,0.95),walkY,walkY+0.85)
    from = d+4
  }
  b.slab('foliage',strip(from,end-6,sidewalk+0.25,0.95),walkY,walkY+0.85)
  westTrees(b,routes)
}

function westTrees(b: ModelBuilder, routes: PlanPoint[][]) {
  // ③ 靠馆一排与原有的常绿树接续，林内以落叶乔木为主。保留原树位和三条支路。
  const evergreens = [[-71,53,1.18],[-65,56,0.81],[-49,34,1.04],[-42,38,0.74],
    [-76.4,15.9,1.1],[-85.2,14.3,0.92],[-93.6,14.8,1.08]]
  for (const [x,d,size] of evergreens) tree(b,x,walkY,-d,size,d<30)
  for (let row=-4; row<23; row++) {
    for (let col=0; col<10; col++) {
      const near = row < 0
      const x = -16.7 - 7.4*col + 1.32*Math.sin(row*37+col*0.9) - (near && row%2 ? 2.5 : 0)
      const d = (near ? 46 + 7*row : 47 + 7.5*row) + (near ? 1.16 : 1.85)*Math.sin(col*7.7+row*4)
      if (x < westBoundary(d)+sidewalk+3.2 || (d < pathExit+3.6 && x < pathX+3.8)) continue
      if (d < 22 && x < -71) continue
      if (routes.some(route => route.some(([u,v]) => Math.hypot(u-x,v+d) < 5.62))) continue
      if (evergreens.some(([u,v]) => Math.hypot(x-u,d-v) < 5.4)) continue
      const size = (near ? 1.22 : 1.11)+0.2*Math.sin(x*9+d)
      if (near && (row === -4 || (col+row)%5 === 0)) tree(b,x,walkY,-d,size,true)
      else groveTree(b,x,walkY,-d,size)
    }
  }
  // 在旧树池之间和斜边收口处错位补植，林下保留通视。
  for (const [x,d] of [[-77,24.5],[-82.5,37],[-77,51.5],[-75,57],[-61.5,43],[-57,58],
    [-51,57.5],[-45,29.5],[-40.5,51],[-34.5,51.5],[-26,44],[-20.5,58]]) {
    groveTree(b,x,walkY,-d,1.12+0.16*Math.sin(x+d))
  }
}

export function avenueGardens(b: ModelBuilder) {
  plantWest(b)
  // 西侧路口对灯列，东侧小径略有错位。圆盘东口给扇形广场留出更宽的接缝。
  for (const side of [-1,1]) {
    let from = 42.2
    for (let i=0; i<=junctions.length; i++) {
      const gap = i === 0 && side > 0 ? 9 : 4.3
      const last = i === junctions.length
      const center = last ? end : (side > 0 ? eastOpenings : junctions)[i]
      const to = last ? end-6 : center-gap
      const z = -(from+to)/2, length = to-from, x = side*(halfWidth+0.78)
      b.box('stone',x,walkY+0.15,z,1.55,0.3,length)
      b.box('grass',x,walkY+0.32,z,1.31,0.06,length-0.24)
      b.box('leaf',x,walkY+0.62,z,1.18,0.64,length-0.44)
      if (side > 0 && last) {
        for (let d=from+4; d<to-3; d+=9) tree(b,16.6,walkY,-d,1+0.16*Math.sin(d))
      }
      from = center+gap
    }
  }
  for (let d=eastOpenings[2]+7; d<end-4; d+=11) {
    tree(b,24+1.8*Math.sin(d),walkY,-d,1.2)
  }
}
