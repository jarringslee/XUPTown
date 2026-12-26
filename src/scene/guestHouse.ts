import { yardY, type PlanPoint } from './layout'
import type { ModelBuilder } from './model'

// 008、009、021、024：五层客房楼的南北面是成对的窗和外机，中间留通长砖带。
function rooms(b:ModelBuilder){
  const tile=b.pixel?'porcelain':'wall'
  const west=-234, east=-177, north=-384, south=-367
  const x=(west+east)/2, z=(north+south)/2, w=east-west, d=south-north
  const h=17.9
  b.box(tile,x,yardY+h/2,z,w,h,d)
  b.box('roof',x,yardY+h+0.08,z,w+0.2,0.21,d+0.2)
  // 东山墙朝北略凸的楼梯间，在林荫停车场一侧能看到窄窗。
  b.box(tile,east-1.65,yardY+9.44,north+1.7,3.5,18.88,4.8)
  b.box('roof',east-1.65,yardY+18.98,north+1.7,3.72,0.24,5)
  for(let i=0;i<5;i++){
    const y=yardY+2.12+3.34*i
    b.box('darkGlass',east-1.64,y,north-0.73,1.56,1.16,0.14)
    b.box('glass',east+0.06,y,z+1.1,0.16,1.6,1.65)
    b.box('stone',east+0.13,y-0.86,z+1.1,0.28,0.12,1.78)
  }
  for(const s of [-1,1]){
    const face=s<0?north:south
    b.box(tile,x,yardY+h+0.29,face,w+0.24,0.52,0.24)
    b.box(tile,x+s*w/2,yardY+h+0.29,z,0.24,0.52,d-0.24)
    const span=s<0?w-4.2:w-1.2, pitch=span/7
    for(let i=0;i<5;i++){
      const y=yardY+2.12+3.34*i
      b.box(b.pixel?'officeBrick':'stone',west+0.6+span/2,y,face+s*0.02,span,1.62,0.09)
      for(let j=0;j<7;j++){
        const mid=west+0.6+(j+0.5)*pitch
        for(const side of [-1,1]){
          const win=mid+side*1.98
          b.box('glass',win,y,face+s*0.08,1.84,1.64,0.12)
          b.box('trim',win,y,face+s*0.16,0.072,1.63,0.075)
          b.box('stone',win,y-0.86,face+s*0.11,2,0.11,0.25)
          const ac=mid+side*0.65
          b.box('roof',ac,y-0.55,face+s*0.31,0.88,0.64,0.51)
          b.box('louver',ac+side*0.07,y-0.55,face+s*0.573,0.59,0.46,0.04)
        }
      }
    }
    for(let j=0;j<7;j+=2)
      b.box('trim',west+0.6+(j+0.5)*pitch,yardY+8.8,face+s*0.14,0.11,17.6,0.16)
  }
}

// 010、014：门厅偏东，弧面是雨棚向路边卷出的金属包边。西北角是独立挑高的玻璃竖窗。
function lobby(b:ModelBuilder){
  const tile=b.pixel?'porcelain':'wall'
  const band=b.pixel?'officeBrick':'stone'
  const metal=b.pixel?'alloy':'roof'
  for(const x of [-250,-241.6]){
    b.box('darkGlass',x,yardY+1.74,-384.08,7.88,3.48,0.22)
    b.box(metal,x,yardY+2.49,-384.2,7.92,0.13,0.11)
    for(let j=-3;j<=3;j++)
      b.box(metal,x+j*1.29,yardY+1.74,-384.21,0.086,3.48,0.1)
    for(const h of [6,9.65]){
      b.box('glass',x,yardY+h,-384.05,7.84,1.92,0.16)
      for(let j=-2;j<=2;j++)
        b.box(metal,x+j*1.31,yardY+h,-384.16,0.086,1.9,0.08)
      b.box('stone',x,yardY+h-1.02,-384.09,8,0.15,0.28)
    }
    b.box(band,x,yardY+7.43,-384.02,7.9,0.29,0.1)
    for(const offset of [-2.05,2.05]) b.box(band,x+offset,yardY+11.15,-384.02,3.71,0.76,0.1)
  }
  b.box('glass',-241.6,yardY+1.24,-384.29,2.54,2.48,0.1)
  b.box(metal,-241.6,yardY+1.24,-384.35,0.08,2.48,0.07)
  b.box(band,-241.6,yardY+0.05,-384.98,2.84,0.1,1.36)
  b.box('shadow',-245.8,yardY+3.54,-385.25,18,0.17,2.55)
  b.box('roof',-245.8,yardY+4.08,-385.1,18,1,2.32)
  const lip:PlanPoint[]=Array.from({length:11},(_,i)=>{
    const a=Math.PI*i/10
    return [-386.24-0.8*Math.sin(a),yardY+4.06+0.66*Math.cos(a)]
  })
  b.extrude(metal,lip,-254.81,-236.79,'x')
  for(const x of [-252,-248,-244,-240]) b.box(b.pixel?'lamp':'trim',x,yardY+3.44,-385.55,0.68,0.08,0.36)
  b.box(tile,-257,yardY+7.66,-381.9,6,15.32,5.6)
  b.box('roof',-257,yardY+15.4,-381.9,6.21,0.2,5.81)
  b.box(band,-255.78,yardY+13.47,-384.78,1.33,1.26,0.21)
  b.box('glass',-259.28,yardY+6.12,-384.12,1.68,12.24,1.58)
  for(let i=1;i<=8;i++) b.box(metal,-259.28,yardY+1.53*i,-384.12,1.82,0.11,1.72)
  b.box('stone',-257.6,yardY+0.18,-385.99,3.56,0.36,1.75)
  b.box(b.pixel?'enamel':'metal',-257.6,yardY+1.47,-385.99,3.34,2.22,1.57)
  b.box('metal',-257.6,yardY+2.65,-385.99,3.48,0.15,1.68)
}

// 016–017、020：西侧上层悬挑，首层有两道卷帘门。南面的砖院止于两楼夹角。
function westWing(b:ModelBuilder){
  const tile=b.pixel?'porcelain':'wall'
  b.box(tile,-248.3,yardY+6.33,-368,20.6,12.66,32)
  b.box(tile,-236,yardY+6.33,-370.12,4,12.66,27.76)
  b.box('roof',-247,yardY+12.74,-368,26.21,0.22,32.21)
  b.box(tile,-236,yardY+8.21,-354.12,4,8.9,4.24)
  b.box('darkGlass',-236,yardY+1.71,-356.16,3.44,3.42,0.26)
  b.box('stone',-235.9,yardY+3.63,-355.56,3.81,0.36,1.47)
  b.box(tile,-259.3,yardY+8.24,-367.75,1.4,8.86,22.7)
  b.box(tile,-259.3,yardY+6.33,-354.2,1.4,12.66,4.4)
  for(const h of [6,9.65]){
    b.box('glass',-260.04,yardY+h,-367.75,0.16,1.9,22.69)
    b.box('roof',-260.1,yardY+h-1,-367.75,0.25,0.13,22.71)
    for(let j=0;j<=14;j++) b.box('roof',-260.14,yardY+h,-379+j*1.6,0.1,1.89,0.09)
    b.box('darkGlass',-260.05,yardY+h,-353.72,0.16,1.66,1.31)
    b.box('glass',-247.75,yardY+h,-351.95,16.24,1.92,0.17)
    for(let j=0;j<8;j++) b.box('roof',-254.75+2*j,yardY+h,-351.84,0.11,1.92,0.09)
    b.box('glass',-233.96,yardY+h,-359.36,0.15,1.86,11.75)
    for(let i=0;i<6;i++) b.box('roof',-233.86,yardY+h,-364.4+2*i,0.1,1.86,0.09)
    b.box('darkGlass',-236,yardY+h,-351.95,1.64,1.8,0.16)
  }
  for(const z of [-372.2,-358]){
    b.box('louver',-258.73,yardY+1.42,z,0.35,2.84,2.33)
    b.box('metal',-258.96,yardY+2.84,z,0.58,0.22,2.52)
  }
  for(const z of [-376.51,-365.28]) b.box('darkGlass',-258.67,yardY+2.09,z,0.22,1.24,5.81)
  b.box('roof',-260.39,yardY+1.04,-355.17,0.86,2.08,1.67)
  b.box('louver',-260.86,yardY+1.14,-355.17,0.12,1.5,1.39)
  for(const z of [-375.52,-362.31]) b.box('roof',-260.37,yardY+5.31,z,0.64,0.7,1.15)
  for(let i=0;i<3;i++) b.box('glass',-257.25,yardY+2.16+i*3.65,-351.94,1.43,1.76,0.17)
  b.box('darkGlass',-248,yardY+2,-351.93,12.78,1.62,0.21)
}

export function guestHouse(b:ModelBuilder){
  rooms(b)
  westWing(b)
  lobby(b)
}
