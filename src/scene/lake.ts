import { Vector3 } from 'three'
import { courtY } from './fanPlaza'
import { groveTree, tree, willow } from './grove'
import { bridge, groundBed, lakeLevel, lawnJoin, platformY, walkY, type PlanPoint } from './layout'
import { at, dx, dz, inner, landingEnd, length, lowerEnd, outer, walkwayY, water } from './lakePlan'
import type { ModelBuilder } from './model'
import { rail } from './waterfront'

const { halfWidth: w, height, rise, tread } = bridge

function curvedWalk(b: ModelBuilder) {
  const stair = (platformY-walkwayY)/3
  const levels = inner.map((_,i)=>Math.max(0,3-i)*stair+walkwayY)
  // 石墙背面延续馆侧草地标高，低矮绿篱在弧道转入树林前收住。
  b.slab('grass',[outer[0],...outer.slice(2,7),lawnJoin],walkY,0)
  for (const i of [3,4,5]) {
    const [x,z] = outer[i], [u,v] = outer[i+1]
    b.panel('foliage',x,z+0.64,u,v+0.64,0,0.47,0.74)
  }
  const coping = (i: number) => walkwayY+0.1+0.89*Math.min(1,Math.max(0,(9-i)/6))
  let distance = 0
  for (let i=1; i<inner.length; i++) {
    const y = levels[i]
    const point = ([x,z]: PlanPoint) => new Vector3(x,y,z)
    const a = point(inner[i-1]), c = point(outer[i-1]), d = point(outer[i]), e = point(inner[i])
    // 用弧长展开木板。每个横截面共享一排纹理坐标，板缝在弯道上保持横向。
    const nextDistance = distance + (a.distanceTo(e)+c.distanceTo(d))/2
    b.slab('stone',[inner[i-1],inner[i],outer[i],outer[i-1]],groundBed,y-0.045)
    b.face('deck',a,c,d,e,[[0,2*distance],[3.5,2*distance],[3.5,2*nextDistance],[0,2*nextDistance]])
    b.panel('deck',...inner[i-1],...inner[i],y-0.09,y,0.04)
    // 最上一级也包住原平台端面，避免岸边草地和台板侧面重叠闪烁。
    if (i<=3) b.panel('deck',...inner[i-1],...outer[i-1],y-0.01,levels[i-1]-0.002,0.055)
    distance = nextDistance
    // 靠陆一侧为低缘。石墙在转弯后收低，保留开往树林的出口。
    b.panel('stone',...outer[i-1],...outer[i],groundBed,coping(i-1),0.27,coping(i)-coping(i-1))
  }
  rail(b,inner,levels)
  b.panel('deck',...at(lowerEnd),...at(landingEnd),groundBed,walkwayY,2*w)
}

// 湖 006、010：大活端两级、林地端三级，最高一级就是桥面。
function crossing(b: ModelBuilder) {
  const apron = height-2*rise
  const start = -31.5
  const grade = (apron-courtY-0.008)/(-tread-start)
  const slope = (s: number) => apron+(s+tread)*grade
  b.panel(b.pixel ? 'bankBrick' : 'paving',...at(start),...at(-tread),groundBed,slope(start),4.8,apron-slope(start))
  for (let i=0; i<13; i++) {
    const s = -tread-1.08-i*1.25
    b.panel('paving',...at(s),...at(s+0.78),slope(s)-0.04,slope(s)+0.014,3.2,0.78*grade)
  }
  b.panel('deck',...at(-tread),...at(0),groundBed,height-rise,2*w)
  b.panel('deck',...at(0),...at(length),height-0.21,height,2*w)
  for (let i=0; i<2; i++) {
    b.panel('deck',...at(length+i*tread),...at(length+(i+1)*tread),groundBed,height-(i+1)*rise,2*w)
  }
  const count = 14
  const pitch = length/count
  for (const side of [-1,1]) {
    const u = side*(w-0.07)
    b.panel('metal',...at(0,u),...at(length,u),height-0.28,height+0.045,0.14)
    b.panel('deck',...at(0,u),...at(length,u),height+1.03,height+1.14,0.17)
    // 用斜梁承托木扶手。仅朝主湖一侧增设横档。
    for (let i=0; i<count; i++) {
      const s = i*pitch
      for (const dir of [-1,1]) {
        b.panel('metal',...at(s+(dir+1)*pitch/2,u),...at(s+pitch/2,u),height-0.08,height+0.09,0.105,1.025)
      }
    }
    if (side===1) {
      for (const h of [0.26,0.5,0.74]) b.panel('metal',...at(0,u+0.05),...at(length,u+0.05),
        height+h,height+h+0.055,0.055)
      for (let i=0; i<=count*6; i++) {
        const [x,z] = at(i*pitch/6,u+0.065)
        b.box('metal',x,height+0.54,z,0.031,1.04,0.031)
      }
    }
    for (const s of [0,length]) {
      const [x,z] = at(s,u)
      b.box('metal',x,height+0.52,z,0.11,1.04,0.11)
    }
    for (let i=0; i<=count; i+=2) {
      const [x,z] = at(i*pitch,side*1.18)
      b.cylinder('shadow',x,(height-0.17+groundBed)/2,z,0.14,0.16,height-0.17-groundBed,8)
    }
  }
}

function bankFence(b: ModelBuilder) {
  const fence: PlanPoint[] = [[48.4,-28.16],[52,-29.9],[59,-34.4],[78,-38.5],[92,-36.6],
    at(-11,2.16),at(-tread,1.76)]
  for (let i=1; i<fence.length; i++) {
    const [x,z]=fence[i-1], [ex,ez]=fence[i]
    const count = Math.ceil(Math.hypot(ex-x,ez-z)/2.5)
    const bar = (t: number): PlanPoint => [x+(ex-x)*t,z+(ez-z)*t]
    const blue = b.pixel ? 'sign' : 'metal'
    for (const y of [0.14,0.92,1.13]) b.panel(blue,x,z,ex,ez,walkY+y,walkY+y+0.06,0.065)
    for (let j=i===1 ? 0 : 1; j<=count; j++) {
      const [px,pz] = bar(j/count)
      b.box(blue,px,walkY+0.63,pz,0.11,1.26,0.11)
    }
    for (let j=0; j<count*6; j++) {
      const [px,pz]=bar((j+0.5)/(count*6))
      b.box('trim',px,walkY+0.63,pz,0.05,1.01,0.05)
    }
  }
}

export function lake(b: ModelBuilder) {
  b.slab('lake',water,groundBed,lakeLevel)
  crossing(b)
  curvedWalk(b)
  bankFence(b)
  // 湖 009：石径和弯道在桥头分开，长椅退到路缘外。
  const yaw = Math.atan2(-dz,dx)
  for (let i=0; i<10; i++) {
    const [x,z] = at(landingEnd+0.55+i*1.02,0.14*Math.sin(3*i))
    b.box('stone',x,walkY+0.052,z,0.62,0.104,1.36,yaw+0.08*Math.sin(i))
  }
  bench(b,137.2,7.8,-Math.PI/2+0.05)
  bench(b,116,50.3,-0.59)
  bankPlanting(b)
}

// 正面朝局部 +Z，座椅和靠背用同一组横木。
function bench(b: ModelBuilder, x: number, z: number, angle: number) {
  const part = (wood: boolean, u: number, h: number, v: number, width: number, height: number, depth: number) => {
    b.box(wood ? 'deck' : 'metal',x+u*Math.cos(angle)+v*Math.sin(angle),
      walkY+h,z-u*Math.sin(angle)+v*Math.cos(angle),width,height,depth,angle)
  }
  for (const u of [-0.81,0.81]) {
    part(false,u,0.43,-0.23,0.09,0.86,0.075)
    part(false,u,0.21,0.18,0.09,0.42,0.09)
    part(false,u,0.38,0,0.09,0.08,0.57)
  }
  for (const v of [-0.18,0,0.18]) part(true,0,0.46,v,2.1,0.08,0.16)
  for (const h of [0.66,0.82]) part(true,0,h,-0.16,2.1,0.13,0.08)
}

// 湖 006、009 中的棕榈状树形。扇叶横向展开，外圈向下折。
export function palm(b: ModelBuilder, x: number, z: number, height: number) {
  b.cylinder('bark',x,walkY+height/2,z,0.21,0.15,height,8)
  const y = walkY+height
  for (let i=0; i<11; i++) {
    const a = i*2.4+x, high = i%2===0
    const point = (r: number, h: number, w: number) =>
      new Vector3(x+r*Math.cos(a)-w*Math.sin(a),y+h,z+r*Math.sin(a)+w*Math.cos(a))
    const lift = high ? 0.98 : 0.31
    const root = point(0,0,0), left = point(1,lift,-0.46), right = point(1,lift,0.46)
    const tip = point(high ? 1.72 : 1.58,high ? 0.42 : -1.17,0)
    const tone = high ? 'leaf' : 'foliage'
    b.face(tone,root,right,tip,left)
    b.face('foliage',root,left,tip,right)
  }
  b.crown('leaf',x,y+0.23,z,0.84,0.75,0.84,x)
}

function bankPlanting(b: ModelBuilder) {
  for (const [x,z] of [[64,-38.8],[72,-40.3],[80,-41.1],[89,-39.9],[110,-38],[120,-41.4],
    [129,-42.1],[139.4,10.7],[138,24.5],[119.6,47.8]]) willow(b,x,walkY,z,true)
  for (const [x,z] of [[114,-29],[117.4,-27.6],[111,-30.8],[142,4.8]]) palm(b,x,z,3.9+0.65*Math.sin(x))
  for (const [x,z,size] of [
    [136,-42,1.1],[145,-47.3,1.3],[157,-44,1.17],[164,-37,1.39],[166,-28,1.1],[162,-15,1.32],
    [154,-7,1.13],[147,-5,1.28],[158,1,1.05],[149,8,1.17],[141,15,1.31],[133,35,1.13],
    [125.5,43.9,1.13],[111,52.9,1.04],[100,57,1.28],[93,58,0.92],
  ]) groveTree(b,x,walkY,z,size)
  for (const [x,z,s] of [[151,-48.5,0.86],[168,-21,0.89],[153,11,0.92],[142,29,1.1],
    [131,40,0.85],[100,56,0.85],[122,65.4,0.99],[159,-39,0.76]]) tree(b,x,walkY,z,s)
  for (const [x,z] of [[145,9],[150,12],[142,18],[131,39],[116,53],[123,-37],[157,-12],
    [163,-35],[164,-19],[147,-48],[139,-46],[108,57],[95,57.6]]) {
    for (let j=0; j<3; j++) {
      const size = 0.72+0.29*Math.sin(x+j*3)
      b.crown(j===0 ? 'foliage' : 'leaf',x+j*0.79,walkY+0.46*size,z+Math.cos(j),1.14*size,size,1.1*size,x+j)
    }
  }
  // 桥头景石与湖 012 的浅水石块。单独合入场地，关植被时保留。
  for (const [x,z,y,s] of [[114.2,-25.52,walkY,0.72],[141,4,walkY,0.64],
    [119,35,lakeLevel,0.8],[119.8,35.8,lakeLevel,0.48],[120.8,34.8,lakeLevel,0.42],
    [97,47,lakeLevel,0.46],[96.5,47.4,lakeLevel,0.29]]) {
    b.crown(b.pixel ? 'rock' : 'stone',x,y+0.12*s,z,s*1.2,s*0.85,s,x)
  }
}
