import { cedar, groveTree, tree } from './grove'
import { forestWalk, walkY } from './layout'
import type { ModelBuilder } from './model'

const {x,start,end,pitch,width}=forestWalk
const top=walkY+0.088

// 36–42、77：错缝石板从林内直行，出林前微弯，另有一处斜接大活东口。
function steps(b:ModelBuilder) {
  const stone=b.pixel?'forestStone':'stone'
  const line=(a:number,z:number,u:number,v:number,n:number,w:number)=>{
    const step=Math.hypot(u-a,v-z)/n
    for(let i=0;i<n;i++){
      const t=(i+0.5)/n
      b.box(stone,a+(u-a)*t,walkY+0.05,z+(v-z)*t,w+0.1*Math.sin(i),
        0.1,step-0.085,Math.atan2(u-a,v-z)+Math.sin(i)*0.034)
    }
  }
  line(x-0.96,-78,184,-74,10,1.7)
  line(x,end,x-1.9,end-3.38,5,1.9)
  line(x-1.9,end-3.38,184,-114,8,1.85)
  // 每四排石板埋一条横向灯槽。灯槽和地面受光共用同一节距。
  const count=Math.round((start-end)*4/pitch)
  const dz=pitch/4
  // 缝底共用一层垫石，长缝处不露出树下土色。
  b.box('seam',x,walkY+0.026,start-count*dz/2,width-0.12,0.052,count*dz)
  for(let i=0;i<count;i++){
    const z=start-(i+0.5)*dz
    const shift=0.036*Math.sin(13*i), half=width/2+0.044*Math.cos(8.1*i)
    const split=0.31*Math.sin(14.4*i)
    const joints=i%5===0?[-half,half]:[-half,split,half]
    for(let j=1;j<joints.length;j++){
      const a=joints[j-1], c=joints[j]
      b.box(stone,x+shift+(a+c)/2,(top+walkY)/2,z,c-a-0.042,top-walkY,dz-0.075,0.013*Math.cos(i+j))
    }
    if(i%4===3){
      const lightZ=z-dz/2
      b.box(b.pixel?'pathLight':'trim',x,top-0.017,lightZ,width-0.15,0.025,0.08)
      b.box('metal',x+1.39,walkY+0.13,lightZ,0.17,0.26,0.18)
      b.box(b.pixel?'lamp':'trim',x+1.39,walkY+0.245,lightZ,0.18,0.14,0.18)
    }
  }
}

export function forestPath(b:ModelBuilder) {
  // 林下以树叶和苔草过渡到裸土，石缝不再露出亮色草坪。
  if(b.pixel)b.slab('forestFloor',[
    [184.2,start+1],[202.9,start+1],[202.9,end-15],[189,end-12],[184.2,end-6],
  ],walkY,walkY+0.012)
  steps(b)
  // 东界背衬用不同高低的常绿灌木。林道内排仍随雪天落叶。
  for(let i=0;i<47;i++){
    const z=start-1.84*i, x=201.46+0.36*Math.sin(i*2.1)
    const h=1.85+0.52*Math.sin(i*41)
    b.crown('foliage',x,walkY+1.19,z,1.52,h,2.47,i)
    b.crown('leaf',x-0.52,walkY+h,z,1.37,h*0.84,1.85,i+1)
  }
  // 高干乔木围出视廊。内排两处开口让出踏石，外排延伸到场地边沿。
  for(const side of [-1,1])for(let row=0;row<(side===1?3:2);row++){
    for(let i=0;i<20;i++){
      const px=x+side*(2.24+3.56*row+0.23*Math.sin(7.31*i+row))
      const z=start-2.3-4.12*i-1.53*row+0.66*Math.cos(i+side)+0.46*side
      if(side<0&&(Math.abs(z+78-(x-px)*0.5)<2.1||Math.abs(z+108+(x-px)*0.87)<2.5))continue
      const k=1.25+0.22*Math.sin(i*34+row*2+side)
      if(row>0 && i%7===3) tree(b,px,walkY,z,k,true)
      else groveTree(b,px,walkY,z,k)
      if((i+row)%3===1){
        b.crown('foliage',px+side*0.87,walkY+0.33,z+0.62,1.38,0.62,1.43,i)
        b.crown('leaf',px+side*0.62,walkY+0.43,z+1.42,0.88,0.55,0.84,z)
      }
    }
  }
  // 入口矮篱在石板前收口，两侧给视线留空。
  for(const side of [-1,1]){
    b.box('stone',x+side*3.95,walkY+0.085,start+0.15,4.94,0.17,1.76)
    for(let j=0;j<7;j++){
      const px=x+side*(1.95+0.65*j)
      b.crown('foliage',px,walkY+0.41,start+0.16,0.76,0.44,0.94,j)
      b.crown('leaf',px,walkY+0.58,start+0.23,0.63,0.29,0.81,j)
    }
  }
  // 与行政楼东侧的林地相接。主路行道树之外，常绿树与高干落叶树混植。
  for(let j=0;j<16;j++){
    const z=-121-j*6.63
    const startX=j<3?187:j<6?186:j<9?184:j<12?179:j<14?174:166
    for(let u=200;u>=startX;u-=6.25){
      const px=u+Math.sin(u*z)*0.83,pz=z+Math.cos(u+z)*0.81
      const k=1.1+Math.cos(px+pz)*0.14
      if((u+3*j)%5<1.6)cedar(b,px,walkY,pz,k)
      else groveTree(b,px,walkY,pz,k)
    }
  }
}
