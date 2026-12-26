import { yardY } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'
import { passageAxes, teachingAPath } from './teachingLayout'

// 两端均能穿行。底层留出正中的大开间，楼上三跨中间一段挑出，砖栏板下留滴水槽。
export function teachingPassages(b:ModelBuilder) {
  const axis=teachingAPath[1]
  const tile=b.pixel?'porcelain':'hallWall'
  const light=b.pixel?'lamp':'trim'
  for(const along of passageAxes){
    function part(f:Finish,offset:number,d:number,w:number,l:number,y:number,h:number) {
      const [x,z]=axis.point(along+offset,d)
      b.box(f,x,yardY+y+h/2,z,w,h,l,axis.yaw)
    }
    part(b.pixel?'metroStone':'paving',0,21,5,22,-0.03,0.12)
    const piers=[10.4,16.9,25.1,31.6]
    for(const side of [-1,1]){
      for(const d of piers){
        part(tile,2.29*side,d,0.56,0.58,0,12.48)
        part('stone',2.29*side,d,0.63,0.64,0,0.6)
        part('trim',2.29*side,d,0.66,0.69,12.48,0.1)
      }
      for(const d of [13.5,28.5]){
        part('hallWall',2.24*side,d,0.32,6.4,0,1.1)
        part('stone',2.24*side,d,0.41,6.4,1.1,0.09)
      }
    }
    for(const level of [4,8,12]){
      const finish=level===4 && b.pixel?'officeBrick':tile
      part('hallWall',0,21,4.87,22.18,level-0.35,0.35)
      part(level===12?'roof':'paving',0,21,4.36,21.9,level,0.038)
      for(const d of piers.slice(1,3))part('wall',0,d,4.75,0.43,level-0.61,0.27)
      for(const [i,from] of piers.slice(0,3).entries()){
        const to=piers[i+1],d=(from+to)/2,len=to-from-0.54
        part(light,0,d,0.54,0.54,level-0.42,0.08)
        for(const side of [-1,1]){
          const out=side*(i===1?2.46:2.28),h=level===12?0.52:1.08
          part(finish,out,d,0.32,len,level-0.23,h+0.23)
          part('stone',out,d,0.4,len,level+h,0.085)
          for(const k of [-1,1])part(finish,out,d+k*(len/2-0.48),0.32,0.96,level-0.5,0.27)
        }
      }
    }
  }
}
