import type { PlanPoint } from './layout'

// 两条手绘测线只用于估量楼段和转角。共用中段方向，用面宽、连廊跨距和路口复核折点。
// along 沿楼体自西北向东南递增，depth 朝西南为正，两排楼的内院在深度 10 至 32 之间。
export type Wing = {
  length:number
  yaw:number
  point:(along:number,depth:number)=>PlanPoint
}
function wing([x,z]:PlanPoint,angle:number,length:number):Wing {
  const dx=Math.cos(angle),dz=Math.sin(angle)
  return {length,yaw:-angle,point:(a,d)=>[x+dx*a-dz*d,z+dz*a+dx*d]}
}
const angle=Math.atan2(46,40)
function row(origin:PlanPoint,first:number,mid:number,last:number){
  const start=wing(origin,angle+Math.PI/10,first)
  const middle=wing(origin,angle,mid)
  return [
    wing(start.point(-first,0),-start.yaw,first),
    middle,
    wing(middle.point(mid,0),angle-0.418,last),
  ] as const
}

export const teachingAPath=row([-147,-292],37,62,42)
export const teachingBPath=row(teachingAPath[1].point(6,42),44,50,47)
// 东端楼梯间以 B 楼末段为基准，北向门和门前铺地共用同一位置。
const tip=teachingBPath[2].length
export const teachingEastAnnex={start:tip,end:tip+9,north:-2.5,south:5.5,door:tip+2.5} as const
export const teachingAStair={axis:teachingAPath[2].length+1.88,back:5.1,foot:9.4}
// 卫星图中支路从 B 楼后路拐角向南，学院楼西端尚待建模校准。
export const collegeWalk:PlanPoint[]=[[-160,-210],[-161,-189],[-165,-132],[-165,-114]]
export const passageAxes=[6,56] as const

export const teachingLights:PlanPoint[]=[
  teachingAPath[1].point(13,-25),teachingAPath[1].point(49,-25),[-128,-315],
  [-178.65,-319.6],[-205.6,-288.5],[-199.65,-251.6],[-173,-219],[-150,-199.2],[-114,-182.2],
  [-157.6,-201],[-158.7,-181],[-160.2,-161],[-161.5,-141],[-162.1,-121],
  teachingAPath[2].point(46.6,20.8),[-57,-222],[-72.7,-181.9],[-50.5,-218],[-64,-264],
]
