import { alumniBoard, alumniRock, sortingBins } from './alumniDetails'
import { cedar, groveTree, tree, uprightTree } from './grove'
import { librarySouth, walkY, westBoundary, type PlanPoint as P } from './layout'
import type { ModelBuilder } from './model'
import { gardens, southGround, southLevel } from './southGround'

const { east, kerb, farKerb, crossX }=librarySouth
const angle=Math.atan(westBoundary(1)-westBoundary(0))
const cos=Math.cos(angle), sin=Math.sin(angle)
const lamps:P[]=[
  ...[6,25,44,63,81,101].map((z):P=>[westBoundary(-z)+2.03,z]),
  ...[11,32,53,74,96].map((z):P=>[east-2.4,z]),
  [-149,109.4],[-128,111.9],[-103,111.9],[-84,111.9],
  [-59,111.9],[-32,111.9],[crossX+5.4,109.45],[26,111.9],
]
export const courtLamps=lamps.map(([x,z])=>({x,y:southLevel(z)+5.3,z}))

function lightPosts(b:ModelBuilder){
  const shade=b.pixel?'lamp':'trim'
  for(const {x,y,z} of courtLamps){
    const street=z>109
    b.cylinder('metal',x,y-2.65,z,0.061,0.099,5.3,6)
    b.cylinder('shadow',x,y-5,z,0.116,0.175,0.62,6)
    if(street){
      b.panel('metal',x,z,x,z+1.5,y-0.28,y-0.16,0.085,0.51)
      b.box('metal',x,y+0.26,z+1.72,0.48,0.14,0.85)
      b.box(shade,x,y+0.15,z+1.72,0.4,0.1,0.64)
      for(const side of [-1,1]){
        b.box(b.pixel?'cafeRed':'stone',x+side*0.4,y-1.95,z,0.56,1.3,0.053)
        if(b.pixel)b.box('brass',x+side*0.4,y-1.64,z,0.4,0.1,0.057)
      }
    }else{
      b.cylinder('metal',x,y-0.25,z,0.51,0.097,0.52,4)
      b.box(shade,x,y+0.08,z,1.02,0.15,1.02)
      b.box('metal',x,y+0.19,z,1.12,0.11,1.12)
    }
  }
}

function treePit(b:ModelBuilder,x:number,z:number,rotation=0,slender=false){
  const h=southLevel(z)
  b.box('stone',x,h+0.024,z,1.39,0.048,1.39,rotation)
  b.box('grass',x,h+0.05,z,1.14,0.03,1.14,rotation)
  uprightTree(b,x,h+0.065,z,0.93+0.086*Math.sin(x+z),slender)
}

// 04、05、09：砖石广场成排的方篱和石凳。以学院楼斜边作纵轴，按实际边界截出每行的长度。
function alumniTrees(b:ModelBuilder){
  const pitch=5.28
  for(let row=0;row<12;row++){
    const u=6.85+row*pitch
    for(let col=-5;col<23;col++){
      const z=6.2+row*pitch*sin+col*pitch*cos
      const x=westBoundary(-z)+u/cos
      if(x>east-6.25||z<5.7||z>kerb-6.4)continue
      if(z>102&&(x< -140||x> -91))continue
      const h=southLevel(z)
      const k=0.952+0.095*Math.sin(3.37*row+5*col)
      uprightTree(b,x,h,z,k)
      // 矮篱中央露出一点树池和刷白的树干，坡上根部沉入铺地。
      b.box('foliage',x,h+0.32,z,2.24,1.01,2.24,-angle)
      b.box('leaf',x,h+0.87,z,2.34,0.22,2.34,-angle)
      if(b.pixel)b.box('foliage',x,h+0.99,z,1.03,0.055,1.03,-angle)
      if((row+col*2)%5!==0 || Math.abs(z-86.5)<4.5)continue
      const px=x+sin*1.55, pz=z-cos*1.55
      b.box('stone',px,h+0.465,pz,2.06,0.13,0.55,-angle)
      for(const d of [-0.73,0.73])
        b.box('shadow',px+cos*d,h+0.2,pz+sin*d,0.26,0.41,0.44,-angle)
    }
  }
  for(let i=0;i<19;i++){
    const z=3.31+5.31*i
    if(Math.abs(z-86.5)<3.45)continue
    const x=westBoundary(-z)+1.64
    if(!lamps.some(([a,c])=>Math.hypot(a-x,c-z)<1.8))treePit(b,x,z,-angle)
    if(i>0 && !lamps.some(([a,c])=>Math.hypot(a-east+1.55,c-z)<1.8))treePit(b,east-1.55,z)
  }
  for(const x of [-137,-131,-125,-119,-113,-107,-101,-95,-89])treePit(b,x,kerb-1.3)
  for(const x of [-103,-97,-87,-81.7])treePit(b,x,1.84)
  sortingBins(b,-92,0,1.29)
  alumniRock(b,-144,walkY,106.8)
  alumniBoard(b,-84.5,walkY,109.91)
  b.cylinder('stone',east-0.89,walkY+0.064,kerb-1.67,0.44,0.51,0.13,10)
  b.crown('stone',east-0.89,walkY+0.463,kerb-1.67,0.49,0.5,0.49,0.83)
}

// 馆南 10–16：内侧松柏冬天仍是深绿，两排街树冬天落叶。中央车道前没有横向绿篱。
function libraryGardens(b:ModelBuilder){
  const h=walkY+0.061
  for(const [a,c] of gardens){
    const n=Math.round((c-a-10)/6.15)
    for(let i=0;i<=n;i++){
      const x=a+5+(c-a-10)*i/n
      const k=1+0.17*Math.sin(53*x)
      cedar(b,x,h,94.5+Math.sin(i*4.28),1.18*k)
      if(i%4===0)groveTree(b,x+0.85,h,102.4,1.12)
      else if(i%3===1)tree(b,x-0.52,h,101.5,k)
      else cedar(b,x+Math.cos(x),h,101.21,1.26+0.24*Math.sin(x*67))
      if(i%3!==2)tree(b,x-0.32,h,106.35+0.55*Math.cos(x),0.36+0.14*Math.sin(x))
      const pz=86.48
      groveTree(b,x,southLevel(pz)-0.026,pz,k*0.95)
    }
    for(const side of [-1,1]){
      const x=side<0?a+1.3:c-1.3
      for(const z of [92,99.6,106.1])treePit(b,x,z)
    }
    const count=Math.round((c-a-9)/5.38)
    for(let j=0;j<=count;j++){
      const x=a+4.5+(c-a-9)*j/count
      if(lamps.every(([u,v])=>Math.hypot(u-x,v-kerb+1.75)>1.6))treePit(b,x,kerb-1.75,0,true)
    }
    for(let i=0;i<30;i++){
      const x=a+3.82+(c-a-7.64)*(0.5+0.5*Math.sin(i*18.1))
      const z=90.1+16*(0.5+0.5*Math.sin(39*i+0.8))
      b.crown(i%3?'foliage':'leaf',x,h+0.37,z,1.52,0.86,1.38,x)
    }
  }
  // 12 的单行标志，面朝顺着大道往东看的方向。
  const x=-45.65, z=kerb-1.15
  b.cylinder('metal',x,walkY+1.56,z,0.056,0.08,3.12,6)
  b.box(b.pixel?'sign':'metal',x,walkY+2.86,z,0.097,1.26,0.91)
  b.box('trim',x-0.06,walkY+2.83,z,0.05,0.62,0.11)
  b.extrude('trim',[[z-0.27,walkY+2.99],[z,walkY+3.28],[z+0.27,walkY+2.99]],x-0.092,x-0.052,'x')
  for(let i=0;i<36;i++){
    const x=36-5.56*i
    treePit(b,x,farKerb+1.37,0,true)
  }
}

export function alumniCourt(b:ModelBuilder){
  southGround(b)
  alumniTrees(b)
  libraryGardens(b)
  lightPosts(b)
}
