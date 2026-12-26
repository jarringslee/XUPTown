import { westCornerPost, westGateX, brickCorner, walkY, yardY, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'

// 红砖柱沿折线转角排布。站房、平台、台阶全部在栏外，停车场留在南侧。
function perimeter(b: ModelBuilder, points: PlanPoint[], endAtGate=false) {
  const brick = b.pixel ? 'officeBrick' : 'stone'
  const base = yardY - 0.04
  points.forEach(([x,z],i) => {
    if(endAtGate && i===points.length-1)return
    const [u,v] = points[i+1] ?? [x+1,z]
    const n = Math.ceil(Math.hypot(u-x,v-z)/5)
    const dx = (u-x)/n, dz = (v-z)/n
    const angle = Math.atan2(-dz,dx)
    const tx = Math.cos(angle), tz = -Math.sin(angle)
    for (let j=0; j<n; j++) {
      const a=x+j*dx, c=z+j*dz
      b.box(brick,a,base+1.27,c,0.51,2.54,0.58,angle)
      b.box(brick,a+tx*0.64,base+1.09,c+tz*0.64,0.35,2.18,0.49,angle)
      b.box('trim',a+tx*0.33,base+2.04,c+tz*0.33,0.46,0.2,0.41,angle)
      if (i===points.length-1) break
      for (const h of [0.28,1.93]) b.panel('metal',a,c,a+dx,c+dz,base+h,base+h+0.1,0.1)
      const bars = Math.max(2,Math.round((Math.hypot(dx,dz)-1)/0.4))
      for (let k=1;k<=bars;k++) {
        const t = 0.82 + (Math.hypot(dx,dz)-1.05)*k/(bars+1)
        b.box('metal',a+t*tx,base+1.15,c+t*tz,0.063,1.64,0.074,angle)
      }
    }
  })
}

export function metroEntrance(b: ModelBuilder) {
  const edge = westCornerPost[1], rear = -394.96
  // 招待所对面 012，砖墙中留一扇对开的黑铁门。
  const left=westGateX-3.4, right=westGateX+3.4
  perimeter(b,[westCornerPost,[left,edge]],true)
  for(const x of [left,right]){
    b.box('stone',x,walkY+1.48,edge,0.86,3.11,0.86)
    b.box('roof',x,walkY+3.02,edge,1.04,0.18,1.04)
  }
  for(const side of [-1,1]){
    const x=westGateX+1.51*side
    for(const h of [0.19,0.79,2.26])b.box('metal',x,walkY+h,edge,3.02,0.105,0.11)
    for(let i=0;i<14;i++){
      const h=2.48+0.29*Math.cos(i*Math.PI/27)
      b.box('metal',westGateX+side*(0.06+0.216*i),walkY+h/2,edge,i===0?0.1:0.053,h,0.085)
    }
  }
  perimeter(b,[[right,edge],[-46,edge],[-46,-385],[-44,-385]])
  perimeter(b,[[53.8,-393.8],[54,edge],[102,edge],[102,rear],[135,rear],[135,edge],
    [185,edge],brickCorner])

  // 69、70：入口朝西，平台的北面才是通往街道的台阶。
  const granite = b.pixel ? 'metroStone' : 'stone'
  const silver = b.pixel ? 'steel' : 'roof'
  const glass = b.pixel ? 'metroGlass' : 'darkGlass'
  const red = b.pixel ? 'cafeRed' : 'metal'
  const top=walkY+0.9, z=-398.82
  b.box(granite,118.5,walkY-0.1,-397.5,32,0.2,4.5)
  b.box(granite,116.55,walkY+0.45,z,26.9,0.9,6.36)
  for (let i=0;i<6;i++) {
    const h=0.15*(i+1)
    b.box(granite,107.1,walkY+h/2,-404.2+i*0.4,7.98,h,0.4)
    b.box(silver,107.1,walkY+h-0.022,-404.39+i*0.4,8.01,0.044,0.065)
  }
  for (const x of [103.24,110.94]) {
    b.panel(silver,x,-404.4,x,-402,walkY+0.94,walkY+1.025,0.09,0.9)
    for (let i=0;i<3;i++) b.box(silver,x,walkY+0.585+0.375*i,-404.2+i,0.085,1,0.085)
  }
  for (const h of [0.43,0.96]) {
    b.panel(silver,103.24,-402,103.24,-395.8,top+h,top+h+0.08,0.08)
    b.panel(silver,103.24,-395.8,111.1,-395.8,top+h,top+h+0.08,0.08)
  }
  for(let i=0;i<=4;i++) {
    b.box(silver,103.24,top+0.5,-402+i*1.55,0.085,1,0.085)
    if(i) b.box(silver,103.24+1.95*i,top+0.5,-395.8,0.085,1,0.085)
  }

  // 长侧窗、入口凹进去的玻璃门、东端斜背及肋条。
  b.box(glass,119.9,top+1.91,z,15.8,3.82,6.18)
  b.box('shadow',111.95,top+1.6,z,0.12,3.2,5.94)
  for(const s of [-1,1]) {
    b.box('metal',111.58,top+1.92,z+s*3.02,1.18,3.84,0.32)
    b.box('darkGlass',111.83,top+1.46,z+s*1.16,0.14,2.92,2.23)
    b.box(silver,111.72,top+1.18,z+s*0.18,0.08,0.79,0.06)
    for(let i=0;i<=11;i++) b.box('metal',112+1.42*i,top+1.91,z+3.115*s,0.092,3.82,0.1)
    for(let i=0;i<10;i++){
      const h=4.36-i*0.43
      b.box(silver,128+i*0.43,walkY+h/2,z+3.18*s,0.17,h,0.12)
    }
  }
  b.extrude('roof',[[127.68,top+3.87],[128.7,top+3.87],[133.47,walkY],[127.68,walkY]],z-3.14,z+3.14,'z')
  b.extrude(b.pixel?'porcelain':'wall',[[128.53,top+3.89],[128.97,top+3.89],[133.76,walkY],[133.32,walkY]],z-3.22,z+3.22,'z')
  b.box(silver,118.8,top+3.98,z,20.7,0.26,7.37)
  b.box('trim',118.8,top+4.13,z,20.83,0.12,7.48)
  b.box(red,110.94,top+3.41,z,0.2,0.82,6.36)
  for (let i=0;i<6;i++) b.box('trim',110.82,top+3.46,z-1.22+0.48*i,0.06,0.27,0.27)
  b.box(red,117.72,top+1.95,z-3.2,1.56,1.39,0.13)
  for (const s of [-1,1]) b.panel('trim',117.72,z-3.29,117.72+s*0.57,z-3.29,top+2.03,top+2.22,0.04,-0.36)

  // B 口竖牌沿人行道朝东西两侧可见。
  b.box('metal',102,walkY+1.94,-406,0.46,3.88,1)
  b.box(red,102,walkY+4,-406,0.49,0.35,1.03)
  b.box(red,102,walkY+2.86,-406,0.49,0.16,1.03)
  for (const s of [-1,1]) {
    for(const h of [3.07,3.37,3.67]) b.box('trim',102+s*0.25,walkY+h,-406,0.04,0.09,0.42)
    b.box('trim',102+s*0.25,walkY+3.37,-406+s*0.2,0.04,0.66,0.085)
    for (const h of [3.22,3.52]) b.box('trim',102+s*0.25,walkY+h,-406-s*0.2,0.04,0.2,0.09)
  }
}
