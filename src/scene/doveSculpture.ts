import { Vector3 } from 'three'
import { ring, walkY } from './layout'
import type { ModelBuilder } from './model'

// 120644：以胸部为原点，局部 +Z 指向喙。翅膀分肩、腕、翼尖三段，上下两层封边。
function dove(b: ModelBuilder, x: number, y: number, z: number, heading: number, size: number, lift: number) {
  const silver = b.pixel ? 'silver' : 'metal'
  const sin = Math.sin(heading), cos = Math.cos(heading)
  function point(u: number, h: number, v: number) {
    return new Vector3(x+size*(u*cos+v*sin),y+size*h,z+size*(v*cos-u*sin))
  }
  const body = (h: number, v: number, w: number, height: number, depth: number) => {
    const p = point(0,h,v)
    b.crown(silver,p.x,p.y,p.z,w*size,height*size,depth*size,heading/2.4)
  }
  body(0,0,0.15,0.15,0.31)
  body(0.112,0.209,0.113,0.134,0.128)
  body(0.109,0.337,0.047,0.042,0.082)
  const tail = [point(-0.065,0,-0.13),point(0.065,0,-0.13),point(0.19,-0.06,-0.54),point(-0.19,-0.06,-0.54)]
  b.face(silver,tail[0],tail[1],tail[2],tail[3])
  b.face(silver,tail[3],tail[2],tail[1],tail[0])
  for (const side of [-1,1]) {
    const face = (a: Vector3,c: Vector3,d: Vector3,e: Vector3) => {
      if (side===1) b.face(silver,a,c,d,e)
      else b.face(silver,e,d,c,a)
    }
    const reach = 1.1-0.42*lift
    const row = (u: number, h: number, front: number, back: number, thickness: number) => [
      point(side*u,h,front),point(side*u,h-0.036,back),
      point(side*u,h-0.036-thickness,back),point(side*u,h-thickness,front),
    ]
    const wing = [
      row(0.06,0.054,0.13,-0.19,0.081),
      row(0.34*reach,0.066+lift*0.12,0.16,-0.25,0.068),
      row(0.63*reach,lift*0.54,0.036,-0.325,0.05),
      row(0.81*reach,lift,-0.16,-0.22,0.024),
    ]
    for (let i=1; i<wing.length; i++) {
      const a=wing[i-1], c=wing[i]
      for (let j=0; j<4; j++) {
        const k = (j+1)%4
        face(a[j],c[j],c[k],a[k])
      }
    }
    const tip = wing[3]
    face(tip[3],tip[2],tip[1],tip[0])
  }
}

export function doveSculpture(b: ModelBuilder) {
  const { z } = ring
  const top = walkY+1.03
  // 收底的低台与下沿灯具。四周用短竖肋交代实拍可见的暗色边框。
  b.cylinder('shadow',0,walkY+0.44,z,6.15,4.72,0.76,48)
  b.box('metal',0,top-0.17,z,13.4,0.22,11.8)
  b.box('roof',0,top-0.03,z,13.45,0.06,11.85)
  for (const side of [-1,1]) {
    for (const k of [-1,0,1]) {
      b.box('shadow',k*2.65,walkY+0.195,z+side*6.75,0.48,0.25,0.31)
      b.box(b.pixel?'lamp':'trim',k*2.65,walkY+0.334,z+side*6.75,0.36,0.052,0.22)
    }
    if (!b.pixel) continue
    for (let i=-22; i<=22; i++) b.box('shadow',i*0.29,top-0.16,z+side*5.90,0.091,0.24,0.063)
    for (let i=-20; i<=20; i++) b.box('shadow',side*6.7,top-0.16,z+i*0.28,0.065,0.24,0.091)
  }

  // 少数鸽子沿梁端起飞。主群按低处散开、上部收束的轮廓排列，省去实物支杆。
  for (const side of [-1,1]) {
    for (const k of [-1,1]) {
      dove(b,side*4.97,top+0.72,z+k*0.79,-side*1.2,0.89,0.38+0.16*k)
    }
  }
  const levels = [5,6,5,5,4,3,3,1]
  for (const [i,count] of levels.entries()) {
    const radius = count===1 ? 0 : 0.34*count+0.23
    for (let j=0; j<count; j++) {
      const a = 2*Math.PI*j/count+i*1.93
      const x = 0.39*i-1.26+radius*Math.cos(a)
      const v = 0.18*i-0.94+radius*Math.sin(a)
      const h = top+0.53+0.82*i+0.23*Math.sin(4*j+3*i)
      const heading = 0.83+0.99*Math.sin(a+0.4)+0.42*Math.cos(j*3.6)
      dove(b,x,h,z+v,heading,0.96+0.15*Math.sin(j*13+i*5),0.27+0.44*((i+2*j)%5)/4)
    }
  }
}
