import { walkY, yardY as y } from './layout'
import type { ModelBuilder } from './model'
import type { Finish } from './pixelTiles'

// 25、26、28：车位面对中央通道，入口、岔口和楼北台阶前不停车。
export function parkedCar(b:ModelBuilder, x:number,z:number,body:Finish,base=y,yaw=0) {
  const c=Math.cos(yaw), s=Math.sin(yaw)
  const part=(f:Finish,u:number,h:number,v:number,w:number,height:number,d:number)=>
    b.box(f,x+c*u+s*v,base+h,z-s*u+c*v,w,height,d,yaw)
  part('shadow',0,0.13,0,1.69,0.13,4.05)
  part(body,0,0.61,0,1.92,0.6,4.48)
  part('darkGlass',0,1.1,-0.12,1.68,0.53,2.65)
  part(body,0,1.41,-0.12,1.61,0.15,2.58)
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      part('shadow',side*0.88,0.31,end*1.44,0.28,0.6,0.65)
      part('roof',side*1.028,0.3,end*1.44,0.025,0.28,0.27)
      part(b.pixel && end<0?'cafeRed':'trim',side*0.64,0.7,end*2.24,0.48,0.21,0.06)
    }
    part(body,side*0.85,1.14,-0.32,0.05,0.48,0.096)
  }
}
// 07、15、16、21、72。停车带留出进出校和收发室的通路，车身有小幅错位。
export function bikeRow(b:ModelBuilder,x:number,z:number,base:number,count:number,dir:number,yaw=0) {
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  const part=(f:Finish,u:number,h:number,v:number,w:number,height:number,d:number,turn=0)=>
    b.box(f,x+cs*u+sn*v,h,z-sn*u+cs*v,w,height,d,yaw+turn)
  const paints:Finish[]=['enamel','sign','trim','metal','cafeRed','porcelain','roof','shadow']
  const silver=b.pixel?'steel':'roof'
  for(let i=0;i<count;i++){
    const a=i*0.86, c=Math.sin(i*17+x)*0.29
    const paint=b.pixel?paints[(i*3+Math.floor(Math.abs(x)))%paints.length]:'metal'
    const nose=c+dir*0.55, back=c-dir*0.55
    for(const wheel of [nose,back]) {
      b.wheel(x+cs*a+sn*wheel,base+0.26,z-sn*a+cs*wheel,yaw)
      part(silver,a,base+0.26,wheel,0.19,0.23,0.23)
    }
    part(paint,a,base+0.39,c,0.36,0.17,1.16)
    part(paint,a,base+0.57,c-dir*0.3,0.45,0.34,0.65)
    part('shadow',a,base+0.8,c-dir*0.25,0.48,0.15,0.73)
    const h=1.11+0.07*Math.sin(i)
    part(paint,a,base+0.68,nose,0.39,0.54,0.18)
    part(silver,a,base+1,nose,0.08,0.33,0.08)
    part('metal',a,base+h,nose,0.71,0.078,0.09,Math.sin(i)*0.19)
    part('trim',a,base+0.86,nose+0.115*dir,0.27,0.12,0.07)
    if (i%3!==0) part(i%2?'metal':paint,a,base+0.91,back-dir*0.18,0.46,0.34,0.38)
  }
}

function bikeParking(b: ModelBuilder) {
  // 西侧快递柜的取件面朝校内，柜前留人行空隙。
  b.box('metal',-57,y+1.09,-398.61,6.45,2.18,0.91)
  b.box('trim',-57,y+2.23,-398.55,6.7,0.14,1.15)
  for(let i=0;i<11;i++){
    const x=-59.9+i*0.58
    if(i===5){
      b.box('sign',x,y+1.31,-398.11,0.46,0.54,0.12)
      continue
    }
    for(let j=0;j<5;j++) b.box(b.pixel&&j===4?'orangeTile':'trim',x,y+0.32+0.4*j,-398.13,0.54,0.36,0.1)
  }
  for(let i=0;i<4;i++){
    const x=-59+i*0.82, z=-391+3.55*i
    b.box('trim',x+4.7,y+0.02,z+1.5,10.4,0.04,0.11)
    bikeRow(b,x,z,y,12,i===1?-1:1)
  }
  bikeRow(b,-42,-371.8,y,15,1)
  bikeRow(b,-41.6,-369.15,y,14,-1)
  bikeRow(b,34.8,-370.75,y,6,-1)
  bikeRow(b,45.9,-367.35,y,7,-1)
  bikeRow(b,113.4,-403.41,walkY,16,-1)
}

export function northStreet(b:ModelBuilder) {
  bikeParking(b)
  const colors:Finish[]=['wall','sign','trim','roof','metal','grille','wall']
  for(const [first,last,z] of [[62,180,-392],[68,99,-382],[137,179,-383.6]]){
    for(let i=0;first+i*3<last;i++){
      const x=first+i*3
      if(z===-392 && x>=101 && x<135)continue
      b.box('trim',x,y+0.011,z,0.1,0.022,5.22)
      if(x+3>=last || (i*13+first)%9<5)continue
      parkedCar(b,x+1.5,z,b.pixel?colors[(i+first)%colors.length]:'roof')
    }
  }
  for(const x of [65,99,139,171]) b.box(b.pixel?'brass':'trim',x,y+0.015,-387.65,4.8,0.03,0.17)
  // 林荫道的窄路灯和红色挂旗。
  for(const [x,z] of [[56,-255.6],[79,-246.1],[100,-235.25],[123,-225.85],[-74,-316],[-58,-307.5],[-62,-344.5]]){
    b.cylinder('metal',x,walkY+3.56,z,0.073,0.13,7.44,8)
    b.box('roof',x,walkY+7.3,z,1.12,0.16,0.61)
    b.box(b.pixel?'lamp':'trim',x,walkY+7.16,z,0.85,0.17,0.46)
    for(const s of [-1,1]){
      b.box(b.pixel?'grille':'metal',x,walkY+3.95,z+0.47*s,0.075,1.62,0.65)
      b.box('trim',x,walkY+3.34,z+0.47*s,0.09,0.08,0.56)
    }
  }
  // 办公楼前岔口标牌和成排宣传栏。
  b.box('sign',57,walkY+1.52,-358.85,0.53,3.05,1.05)
  for(let i=0;i<5;i++){
    const x=68+5*i,z=-354.2-(x-68)*0.31
    for(const side of [-1,1]) b.box('metal',x+side*1.86,walkY+1.08,z-side*0.57,0.12,2.16,0.12)
    b.box('metal',x,walkY+1.87,z,4.47,1.53,0.22,0.30)
    b.box('trim',x+0.033,walkY+1.87,z+0.11,4.14,1.23,0.08,0.30)
    for(let j=-1;j<=1;j++) b.box(j===0?'sign':'grille',x+j*1.14+0.06,walkY+1.92,z+0.19-j*0.35,0.86,0.66,0.1,0.30)
  }
  // 校外与校内的分隔。人行口在路缘处留平口。
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=side*(19+i*6.45), z=-397.2
      b.cylinder('trim',x,y+0.32,z,1.27,0.79,0.64,12)
      b.cylinder('foliage',x,y+0.71,z,1.04,1.17,0.24,12)
      for(let j=0;j<7;j++){
        const a=j*Math.PI*2/7
        b.crown(b.pixel?(i%2?'flowerGold':'flowerPink'):'leaf',x+0.7*Math.sin(a),y+0.88,z+0.7*Math.cos(a),0.41,0.22,0.4,j)
      }
      for(const sign of [-1,1]){
        const u=x+sign*2
        b.cylinder('metal',u,y+0.39,z,0.16,0.19,0.78,8)
        b.cylinder(b.pixel?'brass':'stone',u,y+0.53,z,0.19,0.19,0.18,8)
      }
    }
    const x=side*13.02
    b.box('metal',x,y+2.2,-391,0.15,4.4,0.15)
    b.box('sign',x,y+2.04,-391,0.95,1.23,0.17)
    b.box('trim',x,y+2.04,-391.1,0.64,0.14,0.05)
    for(let j=0;j<6;j++) b.box('trim',side*(1.15+2.1*j),y+0.017,-372,0.95,0.034,3.14)
  }
  for(const x of [-15,-9,-3,3,9]) for(let i=0;i<3;i++) b.box('trim',x,y+0.018,-392+i*7.9,0.15,0.036,3.6)
  for(const x of [-42,-24,22,42]){
    b.cylinder('metal',x,y+3.8,-394,0.08,0.13,7.6,8)
    b.box('metal',x,y+7.6,-394,0.85,0.14,0.85)
    b.box(b.pixel?'lamp':'trim',x,y+7.46,-394,0.68,0.16,0.68)
  }
}
