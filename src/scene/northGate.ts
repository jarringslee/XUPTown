import type { ModelBuilder } from './model'
import { gateZ, walkY, yardY as y, type PlanPoint } from './layout'
import { metroEntrance } from './metroEntrance'
import { northStreet } from './northStreet'

// 17、20、61：两端高度不同，透过玻璃看到层板和交叉的金属骨架。
function tower(b:ModelBuilder,x:number,z:number,w:number,h:number,levels:number){
  b.box('glass',x,y+h/2,z,w,h,w*0.83)
  for(let i=0;i<levels;i++){
    const side=i%2?-1:1
    for(const s of [-1,1]){
      b.panel('roof',x+w*s*0.51,z-side*w*0.41,x+w*s*0.51,z+side*w*0.41,y+h*i/levels,y+h*i/levels+0.14,0.15,h/levels)
      b.box('trim',x,y+h*(i+0.5)/levels,z+s*w*0.42,w,0.065,0.08)
    }
  }
  for(let i=0;i<=levels;i++) b.box('metal',x,y+h*i/levels,z,w+0.22,0.13,w*0.83+0.22)
  for(const s of [-1,1]){
    for(const t of [-1,1]) b.box('metal',x+s*w/2,y+h/2,z+t*w*0.415,0.16,h,0.16)
    for(let i=0;i<levels;i++){
      const a=i%2?-1:1
      b.panel('roof',x-a*w/2,z+s*w*0.43,x+a*w/2,z+s*w*0.43,y+h*i/levels,y+h*i/levels+0.12,0.12,h/levels)
    }
  }
}

const z=gateZ

function curvedWall(b: ModelBuilder, points: PlanPoint[], height: number) {
  for (let i=1;i<points.length;i++) {
    b.panel(b.pixel?'orangeTile':'stone',...points[i-1],...points[i],y,y+height,0.72)
    b.panel('roof',...points[i-1],...points[i],y+height,y+height+0.12,0.82)
  }
}

function westHall(b:ModelBuilder){
  const white=b.pixel?'porcelain':'wall'
  b.box('stone',-36,y+0.29,z-0.8,21,0.58,16)
  for(let i=0;i<4;i++) b.box('stone',-35,y+0.073*(4-i),z-9-i*0.46,19,0.146*(4-i),0.47)
  b.cylinder(white,-31,y+3.26,z,6,6,5.4,36)
  b.cylinder('roof',-31,y+6.05,z,6.1,6.1,0.18,36)
  b.box(white,-39.5,y+3.05,z,10,5.1,9.6)
  curvedWall(b,[[-46,z+1],[-43,z+4.9],[-38,z+7],[-32,z+8],[-27,z+8.1]],5.78)
  const arc=(k:number):PlanPoint=>[-31+6*Math.sin((k-5)*Math.PI/18),z-6*Math.cos((k-5)*Math.PI/18)]
  for(let i=0;i<12;i++) b.panel('darkGlass',...arc(i),...arc(i+1),y+1.4,y+3.35,0.17)
  b.box('darkGlass',-39,y+2.22,z-4.86,7,3.3,0.13)
  b.box('glass',-27,y+2.05,z+4.25,6,2.9,0.65)
  tower(b,-22,z-0.6,3.55,5.7,3)
  b.box(white,-22,y+0.96,z,4.7,1.92,5)
  b.panel('metal',-25.6,z,-19,z,y,y+2.22,0.12)
  for(let i=0;i<=8;i++) b.box('trim',-25.6+i*0.82,y+1.17,z+0.12,0.08,2.34,0.11)
}

// 20–24、61–64。校外正面和校内收发室分开定轮廓，保留内凹院口。
function eastHall(b:ModelBuilder){
  const white=b.pixel?'porcelain':'wall'
  const gold=b.pixel?'brass':'stone'
  const green=b.pixel?'enamel':'metal'
  b.box(white,19,y+4.2,z,14,2.48,8.2)
  b.box(white,21.1,y+1.48,z,9.8,2.96,8.2)
  b.box(white,12.64,y+1.48,z,1.28,2.96,8.2)
  b.box('roof',19,y+5.48,z,14.2,0.1,8.4)
  tower(b,20,z,5.5,17.9,8)
  b.box(white,32.3,y+3.8,z-0.2,9.3,7.6,9.2)
  b.box('roof',32.3,y+7.68,z-0.2,9.55,0.18,9.44)
  b.box(white,26.82,y+2.12,z,1.76,4.24,8.04)
  b.box(white,40.95,y+2.19,z-0.09,8.18,4.38,7.76)
  // 外侧长窗、台基、牌匾的金色笔画。暂不标注真实校名。
  for (let i=0;i<2;i++) {
    b.box('darkGlass',18.6+3.78*i,y+1.85,z-4.15,3.45,1.04,0.13)
    for(let j=-1;j<=1;j++) b.box('roof',18.6+3.78*i+j*0.85,y+1.85,z-4.24,0.07,1.07,0.08)
  }
  if(b.pixel){
    for(let i=0;i<6;i++){
      const x=13.8+i*2.08
      b.box(gold,x,y+4.12,z-4.23,1.04,0.17,0.15)
      b.box(gold,x+0.21*Math.cos(i),y+4.17,z-4.24,0.18,1.06,0.19)
      b.box(gold,x,y+3.84,z-4.23,0.64,0.14,0.16)
    }
    b.box(gold,19,y+3.37,z-4.22,12.8,0.1,0.15)
  }
  b.box('stone',34.4,y+0.22,z-6,20.6,0.44,4.2)
  for(let i=0;i<3;i++) b.box('stone',34.2,y+0.073*(3-i),z-8.33-i*0.46,19,0.146*(3-i),0.46)
  b.box('darkGlass',30.4,y+2.06,z-4.86,3.1,3.3,0.14)
  b.box('darkGlass',30.4,y+6,z-4.87,1.2,1.17,0.17)
  b.box('darkGlass',35.7,y+2.2,z-4.89,1.32,3.55,0.2)
  curvedWall(b,[[44,z-3],[46.8,z-6.8],[50,z-9.87],[54,z-12]],7.12)
  // 从校内看，竖窗在门廊西侧，邮政门面在东侧小院内。
  b.box('darkGlass',19.6,y+2.24,z+4.16,2.05,1.59,0.14)
  for(let i=0;i<4;i++) b.box('darkGlass',23.28+i*1.18,y+2.13,z+4.15,0.46,3.51,0.16)
  b.box('darkGlass',28.68,y+1.53,z+4.49,1.49,3.06,0.23)
  b.box('darkGlass',34.7,y+5.7,z+4.47,3.1,1.79,0.2)
  b.box(gold,29.3,y+6.21,z+4.52,0.73,0.73,0.38)
  b.box(white,34.52,y+3.9,z+6.55,8.96,1,4.56)
  b.box(white,30.53,y+1.7,z+6.55,0.98,3.4,4.56)
  b.box(white,36.8,y+1.71,z+6.35,4.4,3.42,4.87)
  b.box('darkGlass',36.8,y+1.8,z+8.85,3.3,2.96,0.17)
  b.box('darkGlass',32.85,y+1.5,z+4.51,2.37,3,0.26)
  for(let i=0;i<3;i++) b.box('stone',32.65,y+0.065*(3-i),z+6.4+i*0.42,3.7,0.13*(3-i),0.42)
  b.slab(white,[[45,z-3.2],[57.5,z+0.5],[52.3,z+13],[45,z+13]],y,y+4.24)
  b.box('darkGlass',42,y+1.57,z+3.87,5.6,3.14,0.23)
  b.box('darkGlass',44.9,y+1.58,z+7.73,0.25,3.16,7.8)
  b.box(green,42.06,y+3.55,z+4.16,6.2,1.03,0.82)
  b.box(green,44.6,y+3.55,z+8.52,0.85,1.04,8.74)
  b.box(gold,40.03,y+3.51,z+4.61,0.87,0.46,0.09)
  for (let i=0;i<5;i++){
    b.box('trim',40.98+i*0.58,y+3.57,z+4.6,0.37,0.4,0.1)
    b.box('trim',44.15,y+3.58,z+7.3+i*0.64,0.1,0.4,0.4)
  }
  b.box('darkGlass',48.1,y+2.42,z+13.05,1.02,1.55,0.15)
  for (let i=0;i<4;i++) {
    const t=(i+1)/5
    b.box('darkGlass',57.55-5.2*t,y+2.21,z+0.5+12.5*t,0.18,2.87,0.78,-0.394)
  }
}

// 实拍 18–20、60。蓝白护栏把通道分开，学生闸机在两侧棚下，车杆只跨本车道。
function lanes(b: ModelBuilder) {
  const red=b.pixel?'cafeRed':'metal'
  const blue=b.pixel?'sign':'metal'
  const silver=b.pixel?'steel':'roof'
  const yellow=b.pixel?'brass':'stone'
  // 东侧墙下的窄门与雨棚旁的门禁齐平。
  for(const x of [13.49,14.74,15.99]){
    b.box(silver,x,y+0.54,z,0.32,1.08,1.4)
    b.box('shadow',x,y+1.14,z,0.35,0.14,1.43)
    if(x<15) b.box('glass',x+0.43,y+0.63,z,0.54,0.77,0.08)
  }
  for(const x of [-19,-12,-6,0,6,12]){
    const start=z-14.4, end=z+9
    for (const h of [0.21,0.95]) b.panel('trim',x,start,x,end,y+h,y+h+0.09,0.11)
    for(let i=0;i<=9;i++){
      const v=start+i*2.6
      b.box('trim',x,y+0.54,v,0.15,1.08,0.15)
      b.box(blue,x,y+0.78,v,0.18,0.29,0.18)
      b.box('shadow',x,y+0.085,v,0.46,0.17,0.32)
      if (i===9) continue
      for(let j=1;j<5;j++) b.box('trim',x,y+0.62,v+0.52*j,0.065,0.71,0.07)
    }
  }
  for(const x of [-15.5,9]){
    const w=x<0?6.86:5.97
    b.box('metal',x,y+3.85,z,w,0.27,6.4)
    for(const u of [-1,1]) for(const v of [-2.95,2.95])
      b.box(silver,x+u*(w/2-0.17),y+1.9,z+v,0.14,3.8,0.14)
    for(let i=-3;i<=3;i++)b.box('roof',x+i*0.82,y+4.01,z,0.1,0.14,6.45)
    for(const v of [-2.25,2.25]) b.box(b.pixel?'lamp':'trim',x,y+3.69,z+v,3.5,0.065,0.23)
    for(let i=0;i<=4;i++){
      const u=x-2.41+i*1.205
      b.box(silver,u,y+0.48,z,0.34,0.96,1.72)
      b.box('metal',u,y+1,z,0.39,0.13,1.78)
      for(const d of [-1,1]){
        b.box('shadow',u,y+1.25,z+d*0.64,0.23,0.41,0.19)
        b.box(i===2?red:blue,u,y+1.28,z+d*0.75,0.16,0.18,0.06)
      }
      if(i<4) b.box('glass',u+0.37,y+0.54,z,0.45,0.65,0.084)
    }
  }
  // 岗亭、车道岛和道闸。
  b.box('shadow',4.68,y+1.5,z,2.16,3,3.41)
  b.box('darkGlass',4.68,y+1.92,z,2.25,1.55,3.48)
  b.box('metal',4.68,y+3.11,z,2.71,0.28,3.92)
  for(const s of [-1,1]){
    const x=3*s, v=z-2.9*s
    b.box('stone',s*0.78,y+0.09,v,0.91,0.18,3.56)
    b.box(blue,s*0.85,y+0.63,v,0.61,1.26,0.63)
    b.box('shadow',s*0.85,y+1.52,v+0.64,0.38,0.7,0.42)
    b.box('trim',x,y+1.035,v,4.24,0.16,0.16)
    for(let i=-2;i<=2;i++) b.box(red,x+i*0.86,y+1.035,v,0.36,0.17,0.19)
  }
  for (const x of [-15.5,-9,-3,3]) {
    for (let i=0;i<11;i++) b.box(i%4===1?yellow:'shadow',x+(i-5)*0.49,y+0.043,z+6.3,0.484,0.086,0.42)
  }
  // 门外禁停区的交叉黄线，裁到车道范围内。
  for (const s of [-1,1]) for(let i=-3;i<=3;i++){
    const a=Math.max(-12,i*4-4), c=Math.min(12,i*4+4)
    b.panel(yellow,a,z-18+s*(a-i*4),c,z-18+s*(c-i*4),y+0.018,y+0.039,0.14)
  }
}

export function northGate(b: ModelBuilder) {
  westHall(b)
  eastHall(b)
  lanes(b)
  metroEntrance(b)
  northStreet(b)
  b.box('trim',-70,walkY-0.106,-407.96,92,0.18,0.18)
  b.box('trim',104,walkY-0.106,-407.96,160,0.18,0.18)
  for(let i=0;i<14;i++) b.box('trim',i*1.8-12,y-0.024,-411,0.76,0.028,5.6)
}
