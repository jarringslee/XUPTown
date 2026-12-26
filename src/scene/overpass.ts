import { CubicBezierCurve, Vector2, Vector3 } from 'three'
import { eastSite, walkY } from './layout'
import type { ModelBuilder } from './model'

const { mid, deckZ, schoolX, schoolZ, publicX, publicZ } = eastSite
// 测距图中段合宽约 8 米。桥高和分宽为估值，桥墩落在车行道两边的分隔带。
const halfSpan = 16.3, halfWidth = 4, schoolWidth = 4.8
const divider = deckZ + halfWidth - schoolWidth
const top = walkY + 6.35, foot = walkY + 0.035, depth = 0.52

function pier(b: ModelBuilder, x: number, z: number, y: number, radius: number) {
  const cap = y-depth
  b.cylinder('stone',x,(walkY+cap)/2,z,radius,radius,cap-walkY,10)
  b.cylinder(b.pixel?'metroStone':'seam',x,walkY+0.12,z,radius+0.21,radius+0.26,0.28,10)
  b.cylinder('stone',x,cap-0.26,z,radius+0.42,radius,0.56,10)
}

// 79–82：银色横栏的立柱略向外弓，靠桥顶分流处收回。坡与扶手共享截面。
function rail(b: ModelBuilder, points: Vector3[], outer: number) {
  const tube = b.pixel?'alloy':'trim'
  const frame = b.pixel?'steel':'roof'
  for (const [i,a] of points.entries()) {
    const next = points[i+1], prev = points[i-1]
    const dir = new Vector3().subVectors(next??a,prev??a)
    const yaw = Math.atan2(-dir.z,dir.x)
    const dx = Math.cos(yaw), dz = -Math.sin(yaw)
    const ring = (h:number, offset:number) => [-1,-1,1,1].map((s,j)=>{
      const r = offset*outer+(j===0 || j===3?-0.078:0.078)
      return new Vector3(a.x+s*dx*0.064+dz*r,a.y+h,a.z+s*dz*0.064-dx*r)
    })
    const hoops = [ring(0.14,0),ring(0.59,0.063),ring(1.13,0)]
    for (let j=0;j<2;j++) {
      const p = hoops[j], q = hoops[j+1]
      for (let k=0;k<4;k++) {
        const m = (k+1)%4
        b.face(frame,p[k],q[k],q[m],p[m])
      }
    }
    if (!next) continue
    const rise = next.y-a.y
    for (const h of [0.3,0.5,0.7,0.9,1.13]) {
      const w = h>1?0.12:0.057
      b.panel(h>1?tube:frame,a.x,a.z,next.x,next.z,a.y+h-w/2,a.y+h+w/2,w,rise)
    }
  }
}

function span(b: ModelBuilder) {
  const stone = b.pixel?'metroStone':'stone', silver = b.pixel?'alloy':'trim'
  const length = 2*halfSpan
  b.box(stone,mid,top-depth/2,deckZ,length,depth,halfWidth*2)
  for (const side of [-1,1]) {
    const x = mid+side*halfSpan
    for (const offset of [-2,2]) pier(b,x,deckZ+offset,top-0.54,0.75)
    b.box('stone',x,top-depth-0.27,deckZ,2.1,0.55,7.5)
    const z = deckZ+side*(halfWidth-0.105)
    b.box('stone',mid,top+0.08,z,length,0.16,0.21)
    b.box('roof',mid,top-depth-0.16,deckZ+side*2.15,length,0.36,2.15)
    rail(b,Array.from({length:15},(_,i)=>new Vector3(mid+halfSpan*(i/7-1),top,z)),-side)
  }
  // 83、87：高竖栅只出现在两条通道共边的区段，延伸至两端的独立矮栏。
  for (const h of [0.095,1.06,1.42]) {
    b.box(silver,mid,top+h,divider,length,h<0.1?0.16:0.065,0.08)
  }
  const count = 168
  for (let i=0;i<=count;i++) {
    const x = mid+length*(i/count-0.5)
    const w = i%12===0?0.12:0.052
    b.box(silver,x,top+0.82,divider,w,1.61,w)
    b.cylinder(silver,x,top+1.67,divider,0.012,w*0.86,0.12,4)
  }
  for (let i=-6;i<=6;i++) {
    b.box(b.pixel?'brass':'trim',mid+2.46*i,top+0.01,divider+schoolWidth/2,1.16,0.018,0.095)
  }
}

function approach(b: ModelBuilder, side: number, campus: boolean) {
  const width = campus?schoolWidth:2*halfWidth-schoolWidth
  const lo = campus?schoolX:publicX
  const z = campus?schoolZ:publicZ
  const deck = divider+(campus?1:-1)*width/2
  // 75、78：西区校园梯脚向门房多伸出一段，林道口和其余三个落点不随之移动。
  const westLead = campus && side<0 ? 5.2 : 0
  const x = (westX:number) => mid+side*(mid-westX)
  const curve = new CubicBezierCurve(
    new Vector2(x(lo),z+westLead),new Vector2(x(lo),z+(campus?-20:24)),
    new Vector2(x(lo+(campus?9:-0.7)),deck),new Vector2(mid+side*halfSpan,deck),
  )
  const length = curve.getLength()
  const steps = westLead?48:42, apron = 1.05, landing = 3.6
  const tread = (length-apron-landing)/steps
  const strip = campus?0.52:0.43
  const section = (i:number) => {
    const t = Math.max(0,Math.min(1,i/steps))
    const d = i<0?0:i>steps?length-landing*(steps+6-i)/6:apron+i*tread
    const u = d/length
    const p = curve.getPointAt(u), v = curve.getTangentAt(u)
    const y = foot+(top-foot)*t
    const half = width/2-(campus?0.55:0.12)*(1-t*t)**2
    const at = (r:number,h=y) => new Vector3(p.x+v.y*r,h,p.y-v.x*r)
    return { y, half, at }
  }

  const rows = Array.from({length:steps+8},(_,i)=>section(i-1))
  const stone = b.pixel?'metroStone':'stone', riser = b.pixel?'bankBrick':'seam'
  const fill = 13
  for (let i=0;i+1<rows.length;i++) {
    const a = rows[i], c = rows[i+1]
    const ramp = i>0 && i<=steps
    const lowA = i<fill ? walkY-0.05 : a.y-depth
    const lowC = i<fill ? walkY-0.05 : c.y-depth
    b.face('roof',a.at(-a.half,lowA),a.at(a.half,lowA),c.at(c.half,lowC),c.at(-c.half,lowC))
    if (i===0 || i===fill) {
      const y = i===0?foot:walkY-0.05
      const near = -a.half
      b.face(stone,a.at(near,lowA),a.at(near,y),a.at(-near,y),a.at(-near,lowA))
    }

    // 中间走连续斜面，左右踏面水平，相邻两级共用同一条径向踢面。
    if (ramp) {
      b.face(stone,a.at(-strip),c.at(-strip),c.at(strip),a.at(strip))
    } else {
      b.face(stone,a.at(-a.half),c.at(-c.half),c.at(c.half),a.at(a.half))
    }
    for (const sign of [-1,1]) {
      const r = sign*strip, ar = sign*a.half, cr = sign*c.half
      if (ramp) {
        const left = sign<0?ar:r, right = sign<0?r:ar
        b.face(stone,a.at(left,c.y),c.at(sign<0?cr:r),c.at(sign<0?r:cr),a.at(right,c.y))
        b.face(riser,a.at(left),a.at(left,c.y),a.at(right,c.y),a.at(right))
        const inner = a.at(r,a.y-0.02), end = c.at(r,c.y-0.02)
        if (sign>0) b.face(riser,inner,end,c.at(r),a.at(r,c.y))
        else b.face(riser,inner,a.at(r,c.y),c.at(r),end)
      }
      const bottom = a.at(ar,lowA), nextBottom = c.at(cr,lowC)
      if (sign>0) b.face(stone,bottom,a.at(ar,c.y),c.at(cr),nextBottom)
      else b.face(stone,bottom,nextBottom,c.at(cr),a.at(ar,c.y))
      const start = a.at(ar-sign*0.105), end = c.at(cr-sign*0.105)
      b.panel(b.pixel?'steel':'roof',start.x,start.z,end.x,end.z,a.y-0.025,a.y+0.2,0.195,c.y-a.y)
    }
  }
  for (const sign of [-1,1]) {
    const posts = rows.filter((_,i)=>!i || i%3===1).map(p=>p.at(sign*(p.half-0.105)))
    rail(b,posts,sign)
  }
  const post = rows[campus?19:25].at(0)
  pier(b,post.x,post.z,post.y,0.51)
  const ball = rows[0].at(0)
  const ballZ = ball.z+(campus?-1:1)*apron*0.6
  b.cylinder(stone,ball.x,foot+0.095,ballZ,0.32,0.38,0.2,10)
  b.crown(stone,ball.x,foot+0.48,ballZ,0.37,0.37,0.37,2)
  if(westLead){
    // 75：两只带盖垃圾桶靠着西扶手，留出林间小道的直行视线。
    const u=ball.x-2.31
    for(const v of [ball.z-0.49,ball.z-1.22]){
      b.box('metal',u,walkY+0.54,v,0.67,0.97,0.63)
      b.box('roof',u,walkY+1.05,v,0.75,0.09,0.7)
      b.box('trim',u-0.349,walkY+0.75,v,0.035,0.15,0.27)
    }
  }
}

export function overpass(b: ModelBuilder) {
  span(b)
  for (const side of [-1,1]) {
    approach(b,side,true)
    approach(b,side,false)
  }
}
