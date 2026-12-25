import { avenue, groundBed, ringJoin, ring, walkY, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'
import { doveSculpture } from './doveSculpture'

const { z, roadRadius, island, gravel } = ring
const roadY = walkY-0.15
const rad = Math.PI/180
const at = (r: number, angle: number): PlanPoint => [r*Math.cos(angle*rad), z+r*Math.sin(angle*rad)]

// 顺着教学楼侧，从南侧字牌走向北门。车道、两边路缘与地台共用接入口折点。
function edge(side: number, margin: number): PlanPoint[] {
  const arc: PlanPoint[] = []
  for (let i=0; i<=48; i++) {
    const [x,v] = at(roadRadius+margin,60-i*2.5)
    arc.push([side*x,v])
  }
  return [
    [side*(15.2+margin),-avenue.end], [side*(16.7+margin),-avenue.end-2.4],
    ...arc, [side*(16.2+margin),z-roadRadius+2.5], [side*(12.4+margin),z-roadRadius-0.8],
    [side*(10.1+margin),z-roadRadius-4.6], [side*(9+margin),z-roadRadius-9],
    [side*(9+margin),ringJoin],
  ]
}
const sidewalk = 2.15
// 环路两端的车道缺口沿用弧线顶点。场地外沿走缺口的南端，新增路面沿原人行道反向收口。
const exits = [{side:-1,start:35,end:42},{side:1,start:23,end:29}]
const [west,east] = exits.map(({side,start})=>{
  const outline = edge(side,sidewalk)
  return { outer:outline.slice(0,start+1), inner:outline.slice(start) }
})
export const ringSides = { west:west.outer, east:east.outer.toReversed() }
export const ringRim = [...east.inner,...west.inner.toReversed()]

function arc(radius: number, from: number, to: number) {
  const count = Math.ceil((to-from)/2.5)
  return Array.from({length:count+1},(_,i)=>at(radius,from+(to-from)*i/count))
}
function band(b: ModelBuilder, surface: Finish, inner: number, outer: number,
  from: number, to: number, bottom: number, top: number) {
  b.slab(surface,[...arc(outer,from,to),...arc(inner,from,to).reverse()],bottom,top)
}

function roads(b: ModelBuilder) {
  const rim = [...edge(-1,0),...edge(1,0).reverse()]
  b.extrude('road',rim,groundBed,roadY,'y',[arc(island-1,0,360).slice(0,-1)])
  for (const {side,start,end} of exits) {
    const strip = (width:number,from:number,to?:number) =>
      [...edge(side,width).slice(from,to), ...edge(side,0).slice(from,to).reverse()]
    for (const [from,to] of [[0,start+1],[end]]) {
      b.slab('paving',strip(sidewalk,from,to),groundBed,walkY)
      b.slab('stone',strip(0.27,from,to),walkY,walkY+0.035)
    }
    b.slab('road',strip(sidewalk,start,end+1),groundBed,roadY)
    // 120407：双黄线到北侧路口为止，转盘内侧沿弧线分段标白。
    b.box(b.pixel ? 'brass':'trim',side*0.18,roadY+0.012,ringJoin+6.6,0.14,0.024,13.2)
    for (let i=0; i<6; i++) {
      b.box('trim',side*4.62,roadY+0.012,ringJoin+1.5+2.58*i,0.15,0.024,1.47)
    }
  }
  for (let i=0; i<48; i++) {
    const a=i*7.5
    band(b,'trim',island+2.92,island+3.12,a-1.9,a+1.9,roadY,roadY+0.024)
  }
}

function plaza(b: ModelBuilder) {
  // 南侧浅槽实际挖开，踏石下能看见支脚与槽底，槽在路缘前终止。
  const trenchStart = gravel-0.5, lip = island-0.58
  const half = 2.02
  const slot: PlanPoint[] = [[-half,z+trenchStart],[half,z+trenchStart],[half,z+lip],[-half,z+lip]]
  const bottom = groundBed+0.085
  b.cylinder('metal',0,(groundBed+bottom)/2,z,island,island,bottom-groundBed,144)
  b.extrude('paving',arc(island,0,360).slice(0,-1),bottom,walkY,'y',[slot])
  const pitch = (lip-gravel-0.35)/8
  for (let col=0; col<4; col++) {
    const x = (col-1.5)*0.96
    for (let i=0; i<8; i++) {
      const v = z+lip-0.12-(i+0.5)*pitch
      b.box('roof',x,bottom+0.128,v,0.43,0.256,pitch-0.19)
      b.box('stone',x,walkY-0.044,v,0.79,0.128,pitch-0.086)
    }
  }
  for (const angle of [0,180]) {
    band(b,b.pixel?'bankBrick':'roof',gravel+0.24,island-0.58,angle-44,angle+44,walkY,walkY+0.026)
    band(b,'stone',island-0.36,island,angle-90,angle+90,walkY,walkY+0.044)
  }
  // 120454：两圈浅色石带内外均铺卵石，南侧由石槽接入。
  const pebble = b.pixel ? 'pebbles' : 'shadow'
  b.cylinder(pebble,0,walkY+0.024,z,gravel,gravel,0.054,144)
  for (const r of [9.7,18.9]) {
    for (const a of [0,180]) band(b,'stone',r-0.26,r+0.26,a,a+180,walkY+0.05,walkY+0.09)
  }
  if (b.pixel) {
    for (let i=0; i<184; i++) {
      const angle = i*137.508
      const r = (i%2 ? 18.18 : 10.38)+0.27*Math.cos(i*5)
      const [x,v] = at(r,angle)
      const size = 0.12+0.048*Math.cos(i*1.7)
      b.crown(i%3?'rock':'roof',x,walkY+0.048,v,size,0.62*size,0.82*size,i)
    }
  }
}

// 东面 120538、120551：石墩的外脸是粗石，梁下架空，近中心端压低。
function spokes(b: ModelBuilder) {
  const steel = b.pixel ? 'alloy' : 'roof'
  for (const side of [0,180]) {
    band(b,'stone',19.95,23.95,side-32,side+32,walkY+0.05,walkY+0.22)
    for (const turn of [-26,-9,9,26]) {
      const a = side+turn, yaw = -a*rad
      const point = (r: number, u: number): PlanPoint => {
        const [x,v] = at(r,a)
        return [x+u*Math.sin(yaw),v+u*Math.cos(yaw)]
      }
      const [x,v] = at(21.65,a)
      b.box('stone',x,walkY+1.38,v,2.68,2.32,3.04,yaw)
      b.box('wall',x,walkY+2.6,v,2.79,0.19,3.17,yaw)
      const blocks = [[-0.92,0.8,1.12,1.05],[0.01,1.37,0.64,2.16],[0.93,0.8,1.09,1.05],
        [-0.92,1.91,1.12,1.02],[0.93,1.91,1.09,1.02]]
      for (const [u,h,w,height] of blocks) {
        const [px,pz] = point(23,u)
        b.box(b.pixel?'granite':'wall',px,walkY+h,pz,0.25+0.1*Math.cos(u*2+h),height,w,yaw)
      }
      const [p,q] = at(4.25,a), [s,t] = at(20.45,a)
      b.panel(steel,p,q,s,t,walkY+1.02,walkY+1.46,1.02,0.84)
      b.panel('metal',p,q,s,t,walkY+0.965,walkY+1.03,0.88,0.84)
    }
  }
}

function flags(b: ModelBuilder) {
  const v = z-29.1
  b.box('shadow',0,walkY+0.09,v,12.7,0.18,2.83)
  const red = b.pixel ? 'grille':'metal'
  b.extrude(red,[[-5.38,walkY+0.18],[5.38,walkY+0.18],[5.12,walkY+1.37],[-5.12,walkY+1.37]],v-0.93,v+0.93,'z')
  // 仅保留金色字块的节奏。两侧各一对白、蓝旗，中央略高。
  if (b.pixel) for (let i=0; i<6; i++) {
    const x = (i-2.5)*1.56
    b.box('brass',x,walkY+0.92,v-0.966,0.53,0.11,0.08)
    b.box('brass',x+(i%2?0.12:-0.09),walkY+0.77,v-0.969,0.105,0.61,0.085)
    b.box('brass',x,walkY+0.6,v-0.962,0.45+0.09*(i%3),0.16,0.08)
  }
  for (let i=-2; i<=2; i++) {
    const x=i*1.96, top=walkY+(i===0?14.1:13.25)
    b.cylinder('roof',x,(top+walkY+1.34)/2,v,0.067,0.103,top-walkY-1.34,8)
    b.crown('metal',x,top,v,0.107,0.13,0.107,i)
    const cloth = !b.pixel ? 'trim' : i===0 ? 'cafeRed' : Math.abs(i)===1 ? 'sign' : 'trim'
    for (let j=0;j<4;j++) {
      const edge = (k: number): PlanPoint => [x-0.38*k,v+0.13*(Math.sin(k*1.91+i)-Math.sin(i))+0.09*k]
      const y=top-0.19-0.16*j
      b.panel(cloth,...edge(j),...edge(j+1),y-1.04,y,0.053,-0.16)
    }
  }
}

export function roundabout(b: ModelBuilder) {
  roads(b)
  plaza(b)
  spokes(b)
  flags(b)
  doveSculpture(b)
}
