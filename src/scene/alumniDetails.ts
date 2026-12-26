import { Vector3 } from 'three'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'

// 06：浅刻字贴着石头朝南的斜面。每行的连续笔画像素只占一个四边形。
const inscription = [
  '..#....#... ..#....#... ..#..###### #####.#..#. ..#..#....# .###...#.#. .##.#..#.#. #.#.....#.. #.#....#.#. ..#...#...# ..#.##....#',
  '....#...... ....#...... ########### ...#....... ...#######. ...#.#...#. ..#...#.#.. ..#....#... .#....#.#.. #...##...#. ...#......#',
  '..#.....#.. ..#.....#.. ..#.....#.. #####.##### ..#.....#.. .###...###. .##.#..###. #.#...#.#.# #.#..#..#.# ..#.....#.. ..#.....#..',
]

export function alumniRock(b:ModelBuilder,x:number,y:number,z:number){
  const rock=b.pixel?'rock':'stone'
  const p=(u:number,h:number,v:number)=>new Vector3(x+u,y+h,z+v)
  const front=(u:number,h:number,offset=0)=>p(u,h,0.8-0.26*h+offset)
  const foot=[
    front(-1.23,0),front(1.12,0),p(1.6,0,0.42),p(1.53,0,-0.39),
    p(0.88,0,-0.72),p(-0.34,0,-0.81),p(-1.35,0,-0.47),p(-1.59,0,0.28),
  ]
  const shoulder=[
    front(-0.99,1.25),front(0.97,1.39),p(1.31,0.76,0.25),p(1.26,0.93,-0.19),
    p(0.59,1.03,-0.46),p(-0.24,1.13,-0.72),p(-1.11,0.81,-0.4),p(-1.26,0.66,0.13),
  ]
  const ridge=[
    p(-0.48,1.59,0.19),p(0.33,1.68,0.16),p(0.81,1.42,0.09),p(0.74,1.37,-0.14),
    p(0.4,1.52,-0.26),p(-0.22,1.46,-0.35),p(-0.76,1.34,-0.24),p(-0.83,1.29,0.04),
  ]
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    b.face(rock,foot[i],foot[j],shoulder[j],shoulder[i])
    b.face(rock,shoulder[i],shoulder[j],ridge[j],ridge[i])
  }
  for(const i of [1,3,5]){
    b.face(rock,ridge[0],ridge[i],ridge[i+1],ridge[i+2])
    b.face(rock,foot[0],foot[i+2],foot[i+1],foot[i])
  }
  if(!b.pixel)return
  const mark=(u:number,v:number)=>front(u*0.051,0.49+v*0.051,0.012)
  inscription.forEach((glyph,i)=>glyph.split(' ').forEach((row,j)=>{
    for(const run of row.matchAll(/#+/g)){
      const a=13*i+run.index-18.5,c=a+run[0].length
      b.face('water',mark(a,10-j),mark(c,10-j),mark(c,11-j),mark(a,11-j))
    }
  }))
}

// 08：湖蓝边框，背后的支架沿底座向北伸出。海报只保留分栏与色块。
export function alumniBoard(b:ModelBuilder,x:number,y:number,z:number){
  b.box(b.pixel?'sign':'metal',x,y+1.24,z+0.36,5.8,2.48,0.16)
  for(const u of [-2.68,0,2.68]){
    b.box('metal',x+u,y+0.045,z-0.12,0.13,0.09,0.85)
    b.box('metal',x+u,y+1.14,z-0.44,0.066,2.28,0.066)
    for(const h of [0.65,1.45,2.25])b.box('metal',x+u,y+h,z-0.08,0.064,0.055,0.74)
  }
  b.box(b.pixel?'letterWhite':'trim',x,y+1.1,z+0.46,5.59,2.02,0.048)
  if(!b.pixel)return
  function print(f:Finish,u:number,v:number,w:number,h:number){
    const point=(a:number,c:number)=>new Vector3(x+a,y+c,z+0.49)
    b.face(f,point(u,v),point(u+w,v),point(u+w,v+h),point(u,v+h))
  }
  for(let i=0;i<4;i++){
    const u=-2.69+1.37*i
    print('letterWhite',u,2.26,1.09,0.079)
    for(let j=0;j<2;j++){
      const v=0.15+j
      print('sign',u,v+0.79,1.24,0.09)
      print((i+j)%2?'orangeTile':'cafeRed',u,v+0.21,0.41,0.47)
      print('steel',u,v+0.055,1.22,0.065)
      for(let k=0;k<4;k++)print('silver',u+0.5,v+0.21+0.13*k,k?0.72:0.51,0.059)
    }
  }
}

// 01：桶口朝北，桶底内收，色序按从馆前横路看向林内的顺序排列。
export function sortingBins(b:ModelBuilder,x:number,y:number,z:number){
  const colors=['shadow','metal','silver','enamel','cafeRed','sign'] as const
  colors.forEach((color,i)=>{
    const u=x+(i-2.5)*0.815
    const shell=b.pixel?color:'metal'
    b.extrude(shell,[[u-0.28,y+0.08],[u+0.28,y+0.08],[u+0.35,y+1.04],[u-0.35,y+1.04]],z-0.34,z+0.34,'z')
    b.box('shadow',u,y+0.077,z,0.58,0.154,0.59)
    b.box(shell,u,y+1.08,z,0.757,0.094,0.76)
    b.box('shadow',u,y+1.14,z-0.22,0.24,0.038,0.09)
    if(b.pixel)b.box('letterWhite',u,y+0.71,z-0.347,0.23,0.165,0.024)
  })
}
