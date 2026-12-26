import { Vector3 } from 'three'
import { tree } from './grove'
import { palm } from './lake'
import { yardY } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'
import { passageAxes, teachingAPath } from './teachingLayout'

const axis=teachingAPath[1]
const mid=axis.length/2
const crossing=9

// 两段拼石路在正门前让出横向方砖道。共用格点错开石缝，素模只保留路基。
function mosaic(b:ModelBuilder,start:number,end:number){
  const palette:Finish[]=['stone','paving','metroStone','forestStone','brickWalk','officeBrick','paving','metroStone']
  const cols=Math.round((end-start)/0.48),rows=6
  const vertex=(i:number,j:number)=>{
    const along=start+(end-start)*i/cols+(i===0||i===cols?0:0.115*Math.sin(41*i+17*j))
    const depth=19.5+j*0.5+(j===0||j===rows?0:0.11*Math.sin(11*i-21*j))
    const [x,z]=axis.point(along,depth)
    return new Vector3(x,yardY+0.085,z)
  }
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const corners=[vertex(i,j),vertex(i,j+1),vertex(i+1,j+1),vertex(i+1,j)]
    const center=new Vector3().lerpVectors(corners[0],corners[2],0.5)
    for(const p of corners)p.lerp(center,0.045)
    const tone=palette[(i*3+j*7+i*j*5)%palette.length]
    b.face(tone,corners[0],corners[1],corners[2],corners[3])
  }
}

export function teachingCourt(b:ModelBuilder){
  function part(f:Finish,a:number,d:number,w:number,l:number,y:number,h:number){
    const [x,z]=axis.point(a,d)
    b.box(f,x,yardY+y+h/2,z,w,h,l,axis.yaw)
  }
  const gray=b.pixel?'metroStone':'paving'
  const red=b.pixel?'officeBrick':'deck'
  part(b.pixel?'squarePavers':'stone',mid,21,crossing,22.1,-0.04,0.065)
  for(const sign of [-1,1]){
    const edge=mid+sign*crossing/2
    const limit=passageAxes[sign<0?0:1]-sign*2.5
    const length=Math.abs(limit-edge),center=(limit+edge)/2
    part(b.pixel?'bankBrick':'paving',center,21,length,3,-0.04,0.105)
    if(b.pixel)mosaic(b,Math.min(edge,limit),Math.max(edge,limit))
    for(const d of [19.4,22.6])part('stone',center,d,length,0.2,-0.04,0.135)
    part(gray,center,11.9,length,3.8,-0.04,0.08)
    part(gray,center,30.9,length,2.2,-0.04,0.08)
    const lawn=center-sign*0.75
    part('grass',lawn,16.55,length-1.5,5.5,-0.04,0.11)
    part('grass',lawn,26.25,length-1.5,7.1,-0.04,0.11)
    part('foliage',lawn,19,length-1.5,0.6,0.07,0.45)
    part('foliage',limit-sign*1.8,16.4,0.6,5.2,0.07,0.62)

    // A 楼后墙的红石树池兼坐凳，棕榈和低矮灌木之间留出人行空间。
    for(const offset of [8,13,18]){
      const a=mid+sign*offset
      part(red,a,12.75,2.15,1.55,0.04,0.37)
      part(b.pixel?'seam':'stone',a,12.75,2.25,1.65,0.41,0.1)
      part('grass',a,12.75,1.42,0.96,0.51,0.035)
      const [x,z]=axis.point(a,12.75)
      palm(b,x,z,5.95+Math.sin(a)*0.64)
    }
    for(const [u,d] of [[6,17.7],[10,16],[14,16],[18,16],[10,23.7],[14,24],[19.5,28.3]]){
      const [x,z]=axis.point(mid+sign*u,d)
      const r=0.81+0.16*Math.cos(x)
      b.cylinder('bark',x,yardY+0.43,z,0.085,0.115,0.8,6)
      b.crown('foliage',x,yardY+1,z,r,r,r,x)
      b.crown('leaf',x,yardY+1.36,z,r*0.89,r*0.72,r*0.89,z)
    }
    // B 楼窗下的小块草坪由窄砖带分隔，树冠避开中央通道。
    for(const offset of [6,9,12])part('stone',mid+sign*offset,28.1,0.37,3.4,0.07,0.025)
    part('stone',mid+sign*9,28.1,7.6,0.33,0.07,0.035)
    for(const [u,d,k] of [[7,25.7,0.78],[15,27.4,1.04],[18.6,24.8,0.85]]){
      const [x,z]=axis.point(mid+sign*u,d)
      tree(b,x,yardY+0.07,z,k,true)
    }
  }
}
