import { groveTree } from './grove'
import { walkY, yardY, type PlanPoint as P } from './layout'
import { parkedCar } from './northStreet'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'

// 招待所 01–07。沿停车场长轴向南量距离，横向以中间树列为零，东侧为正。
// 两侧车道向南汇入教学 A 楼路口，北头留出掉头和向西转弯的空地。
const yaw = Math.atan2(23,59)
const s = Math.sin(yaw), c = Math.cos(yaw)
export const parkingPoint = (d:number,side:number):P =>
  [-119+s*d+c*side,-379+c*d-s*side]

export const northwestLights:P[]=[
  parkingPoint(62.5,0),parkingPoint(36.8,0),[-143.5,-396.5],[-179,-397],[-233,-387.45],
  [-262,-382.4],[-273.75,-339],[-223,-340.6],[-187,-340.6],[-217.6,-278],[-258.8,-322],[-257,-263.2],[-233,-303],
]

export function northParking(b:ModelBuilder) {
  const at = parkingPoint
  function mark(f:Finish,d:number,u:number,w:number,l:number,y:number,h:number) {
    const [x,z]=at(d,u)
    b.box(f,x,y+h/2,z,w,h,l,yaw)
  }
  const kerb = b.pixel?'metroStone':'stone'
  const brick = b.pixel?'bankBrick':'paving'
  const stripe = b.pixel?'brass':'trim'
  const paints:Finish[]=['roof','metal','trim','darkGlass','grille','sign','shadow','porcelain','trim']
  // 中间步道、端部圆角安全岛，车位之间向两边各伸出一个树池。
  const head:P[]=[[0,-4.6],[0.4,-5.9],[1.27,-6.79],[2.6,-7.12],[61.4,-7.12],[62.73,-6.79],[63.6,-5.9],[64,-4.6]]
  const rim = [...head,...head.toReversed().map(([d,u]):P=>[d,-u])]
  const pad=yardY+0.029
  b.slab(kerb,rim.map(([d,u])=>at(d,u)),yardY,pad-0.012)
  b.slab(brick,rim.map(([d,u])=>at(d<32?d+0.22:d-0.22,u*0.968)),pad-0.012,pad)
  mark(kerb,32,0,2.86,63.94,pad,walkY-pad)
  mark(b.pixel?'squarePavers':'stone',32,0,2.56,63.57,walkY,0.026)
  const pitch=9.6, bay=2.68
  for(let i=0;i<=6;i++){
    const d=3.2+i*pitch
    for(const side of [-1,1]){
      const u=side*5.74
      mark(kerb,d,u,2.56,1.48,pad,walkY+0.146-pad)
      mark('grass',d,u,2.21,1.19,walkY+0.146,0.018)
      const [x,z]=at(d,u)
      groveTree(b,x,walkY+0.164,z,1.02+0.11*Math.sin(x))
      if(i===6)continue
      for(let j=0;j<=3;j++){
        const a=d+0.78+j*bay
        mark('trim',a,side*4.18,5.09,0.11,pad,0.018)
        if(j===3)continue
        const k=i*3+j, t=a+bay/2
        for(const sign of [-1,1])mark('metal',t+sign*0.66,side*2.08,0.19,0.48,pad,0.105)
        if((k*7+3*side+9)%11<3)continue
        const [u,v]=at(t+Math.sin(k)*0.07,side*(4.39+0.1*Math.cos(t)))
        parkedCar(b,u,v,b.pixel?paints[(k*5+side+1)%paints.length]:'roof',pad,
          yaw+side*(k%5===1?-1:1)*Math.PI/2)
      }
    }
    if(i%2===1){
      const [x,z]=at(d,0)
      groveTree(b,x,walkY+0.07,z,1.06)
      mark('grass',d,0,1.31,1.54,walkY+0.026,0.044)
    }
  }
  for(const side of [-1,1]){
    mark(stripe,32,side*11.2,0.105,56,yardY,0.018)
    for(const d of [8,31.9,56]){
      const a=d+1.04*side, end=at(a,9*side)
      mark('trim',d,side*9,0.15,2.08,yardY,0.023)
      for(const k of [-1,1])b.panel('trim',...end,...at(a-side*0.82,9*side+k*0.47),yardY,yardY+0.023,0.16)
    }
  }
  // 靠近北端的停车指示牌和南端灯下的双幅挂旗。
  const [x,z]=at(1.45,0)
  b.cylinder('metal',x,walkY+1.13,z,0.065,0.085,2.26,7)
  mark('sign',1.45,0,1.13,0.11,walkY+2.25,1.2)
  // 从停车岛两端望向标牌，P 的竖笔都在观看者左手边。
  for(const face of [-1,1]){
    const v=1.45+face*0.07
    mark('trim',v,-0.19*face,0.13,0.042,walkY+2.46,0.78)
    for(const h of [2.81,3.11])mark('trim',v,0,0.46,0.042,walkY+h,0.13)
    mark('trim',v,0.21*face,0.13,0.042,walkY+2.84,0.36)
  }
  for(const side of [-1,1]){
    mark(b.pixel?'cafeRed':'metal',62.5,side*0.49,0.78,0.096,walkY+2.55,1.87)
    mark('trim',62.56,side*0.49,0.53,0.054,walkY+2.81,0.088)
  }
}
