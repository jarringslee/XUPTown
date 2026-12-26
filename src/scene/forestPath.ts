import { cedar, groveTree } from './grove'
import { eastEdge, eastFenceX, eastSite, forestWalk, groveLimit, walkY } from './layout'
import type { ModelBuilder } from './model'

const {x,start,end,pitch,width}=forestWalk
const top=walkY+0.088
const mouth=eastSite.schoolZ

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
  const count=Math.round((mouth-end)*4/pitch)
  const dz=pitch/4
  // 缝底共用一层垫石，长缝处不露出树下土色。
  b.box('seam',x,walkY+0.026,mouth-count*dz/2,width-0.12,0.052,count*dz)
  for(let i=0;i<count;i++){
    const z=mouth-(i+0.5)*dz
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
    [184.2,mouth],[194.6,mouth],[194.6,80],[202.9,64],[202.9,end-15],[189,end-12],[184.2,end-6],
  ],walkY,walkY+0.012)
  steps(b)
  // 东界背衬用不同高低的常绿灌木。林道内排仍随雪天落叶。
  for(let i=-37;i<47;i++){
    const z=start-1.84*i, x=201.46+0.36*Math.sin(i*2.1)
    const h=1.85+0.52*Math.sin(i*41)
    b.crown('foliage',x,walkY+1.19,z,1.52,h,2.47,i)
    b.crown('leaf',x-0.52,walkY+h,z,1.37,h*0.84,1.85,i+1)
  }
  // 林道北端只收掉石板和灯槽。高干落叶树保持原株距，沿校界一直排到停车场。
  for(const side of [-1,1])for(let row=0;row<3;row++){
    for(let i=-32;;i++){
      const z=start-2.3-4.12*i-1.53*row+0.66*Math.cos(i+side)+0.46*side
      if(z< -375.6)break
      // 环道拐向西后多出一排树的空间。外缘随东北段斜向围栏平移。
      if(side<0 && row===2 && z> -163)continue
      const px=x+eastFenceX(z)-eastEdge+side*(2.24+3.56*row+0.23*Math.sin(7.31*i+row))
      // 校园坡道贴着林道东排上升，树冠同样让开引桥。
      if(z>mouth-1.6 || (side>0 && row>0 && z>61 && (z>71 || px>194.7+(82-z)*0.47))) continue
      if(side>0 && row===0 && z>80){
        // 上桥段逐渐抬高，靠近踏步的三棵树保留直干，树冠向林道内偏。
        const root=x+2.08
        b.cylinder('bark',root,walkY+3.46,z,0.125,0.24,6.92,6)
        if(b.pixel)b.cylinder('limewash',root,walkY+0.61,z,0.25,0.259,1.22,6)
        b.crown('foliage',root-0.4,walkY+7.38,z,2.72,1.96,3.14,i,true)
        b.crown('leaf',root-0.42,walkY+8.65,z,2.57,1.94,2.7,i+1,true)
        continue
      }
      if(side<0&&(Math.abs(z+78-(x-px)*0.5)<2.1||Math.abs(z+108+(x-px)*0.87)<2.5))continue
      const k=side>0&&z>77 ? 0.89 : 1.25+0.22*Math.sin(i*34+row*2+side)
      groveTree(b,px,walkY,z,k,'belt')
      if(Math.abs(i+row)%3===1 && !(side>0 && z>75)){
        b.crown('foliage',px+side*0.87,walkY+0.33,z+0.62,1.38,0.62,1.43,i)
        b.crown('leaf',px+side*0.62,walkY+0.43,z+1.42,0.88,0.55,0.84,z)
      }
    }
  }
  // 入口矮篱在石板前收口，两侧给视线留空。
  for(const side of [-1,1]){
    const w=side<0?5.5:0.92
    b.box('stone',x+side*(1.47+w/2),walkY+0.085,mouth-0.87,w,0.17,1.76)
    for(let j=0;j<w-0.3;j+=0.65){
      const px=x+side*(1.92+j)
      b.crown('foliage',px,walkY+0.41,mouth-0.85,0.62,0.44,0.93,j)
      b.crown('leaf',px,walkY+0.58,mouth-0.86,0.51,0.29,0.81,j)
    }
  }
  // 77 中的橙白定向标在进林右手边，独立于灯槽。
  const mark=x+1.4
  b.box('metal',mark,walkY+0.59,mouth,0.16,1.18,0.17)
  b.box('trim',mark,walkY+0.94,mouth+0.09,0.29,0.29,0.055)
  b.extrude(b.pixel?'orangeTile':'sign',[[mark-0.145,walkY+0.795],[mark+0.145,walkY+0.795],
    [mark+0.145,walkY+1.085]],mouth+0.117,mouth+0.13,'z')
  // 仅在环道转弯后、规则林带以西补混植。
  for(let j=0;j<16;j++){
    const z=-121-j*6.63
    const startX=j<3?187:j<6?186:j<9?184:j<12?179:j<14?174:166
    for(let u=200;u>=startX;u-=6.25){
      const px=u+Math.sin(u*z)*0.83,pz=z+Math.cos(u+z)*0.81
      if(px>=groveLimit(pz))continue
      const k=1.1+Math.cos(px+pz)*0.14
      if((u+3*j)%5<1.6)cedar(b,px,walkY,pz,k)
      else groveTree(b,px,walkY,pz,k)
    }
  }
}
