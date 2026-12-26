import { Vector3 } from 'three'
import type { ModelBuilder } from './model'

// 让每棵树和每段花带有各自的变化，增减相邻树木不会影响已保存的构图。
function variation(x: number, z: number) {
  let seed = Math.round((x + 90) * 1733 + (z + 90) * 97)
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0
    return seed / 4294967296
  }
}

// 两端埋进树干和冠簇，四个侧面就能交代分枝的收细和方向。
function branch(b: ModelBuilder, from: Vector3, to: Vector3, size: number) {
  const edges = [[1, 0], [0, 1], [-1, 0], [0, -1]]
  const ring = (p: Vector3, r: number) => edges.map(([x, z]) =>
    new Vector3(p.x + x * r, p.y, p.z + z * r))
  const base = ring(from, size * 0.17)
  const tip = ring(to, size * 0.09)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    b.face('bark', base[i], tip[i], tip[j], base[j])
  }
}

export function tree(b: ModelBuilder, x: number, y: number, z: number, size: number, whitewashed = false) {
  if (b.pixel) {
    if (whitewashed) b.cylinder('limewash',x,y+0.61,z,0.27*size,0.29*size,1.22,7)
    return pixelTree(b, x, y, z, size)
  }

  // 树冠偏心组合，固定种子保证重进场景和机位对照时轮廓一致。
  const seed = Math.round((x + 84) * 173 + z + 78)
  const side = seed % 2 ? -1 : 1
  b.cylinder('bark', x, y + 1.85 * size, z, 0.13 * size, 0.24 * size, 3.7 * size, 8)
  b.crown('foliage', x, y + 4.6 * size, z, 2.65 * size, 2.35 * size, 2.5 * size, seed)
  b.crown('leaf', x + side * 0.7 * size, y + 6.1 * size, z - 0.2, 2 * size, 1.95 * size, 2.03 * size, seed + 1)
}

function pixelTree(b: ModelBuilder, x: number, y: number, z: number, size: number) {
  const rand = variation(x, z)
  const angle = rand() * Math.PI * 2
  const point = (dx: number, dy: number, dz: number) =>
    new Vector3(x + dx * size, y + dy * size, z + dz * size)
  function clump(tone: 'foliage' | 'leaf' | 'leafSun', p: Vector3, r: number, h: number) {
    b.crown(tone, p.x, p.y, p.z, r * size, h * size, r * size * 0.91, rand() * 3)
  }

  b.cylinder('bark', x, y + 2.1 * size, z, 0.13 * size, 0.26 * size, 4.2 * size, 7)
  clump('foliage', point(0, 4.65, 0), 2.42, 1.92)
  // 分枝向四面伸出。下层连成浓荫，中层分散，高光留给迎光面和树梢。
  for (let i = 0; i < 4; i++) {
    const a = angle + i * Math.PI / 2 + rand() * 0.5
    const reach = 1.55 + rand() * 0.7
    const dx = Math.cos(a) * reach, dz = Math.sin(a) * reach
    const h = 4.05 + rand() * 1.35
    const r = 1.52 + rand() * 0.44
    const center = point(dx, h, dz)
    branch(b, point(0, 1.55 + rand() * 0.85, 0), center, size)
    clump('foliage', center, r, 1.34)
    clump('leaf', point(dx + 0.18, h + 0.92, dz - 0.16), r * 0.95, 1.33)
    clump(dx > dz ? 'leafSun' : 'leaf', point(dx + 0.45, h + 1.7, dz - 0.32), 1.15, 0.83)
    clump(dx > dz ? 'leaf' : 'foliage', point(dx * 1.56, h + 0.34, dz * 1.56), 0.82, 0.73)
  }
  const lean = Math.cos(angle) * 0.86
  clump('leaf', point(lean, 6.12, 0.2), 2.38, 1.98)
  clump('leafSun', point(lean + 0.46, 7.21, -0.28), 1.8, 1.22)
}

// 东区 44–46：深色松柏下层宽，朝树梢逐层收尖，冬季保留。
export function cedar(b:ModelBuilder,x:number,turf:number,z:number,k:number){
  b.cylinder('bark',x,turf+2.2*k,z,0.12*k,0.26*k,4.4*k,6)
  for(let i=0;i<4;i++){
    const r=(3.4-0.58*i)*k
    b.cylinder(i===3?'leaf':'foliage',x,turf+(3.2+1.56*i)*k,z,0.06,r,k*3.67,8)
    if(b.pixel && i<3) b.crown('leaf',x+0.08,turf+(2.05+1.56*i)*k,z,r*0.97,0.85*k,r*0.96,i+x)
  }
}

// 长道 007、013：林内树冠单独合批，雪天保留刷白的树干与两级分叉。
export function groveTree(b: ModelBuilder, x: number, y: number, z: number, size: number, site: 'park' | 'belt' = 'park') {
  const rand = variation(x,z)
  const point = (u: number,h: number,v: number) =>
    new Vector3(x+u*size, y+h*size, z+v*size)
  b.cylinder('bark', x,y+size*2.08,z,0.12*size,0.25*size,4.16*size,6)
  if (b.pixel) b.cylinder('limewash',x,y+0.61,z,0.27*size,0.28*size,1.22,6)
  const phase = rand()*Math.PI
  const leader = point(0.48*Math.cos(phase),5.65,0.51*Math.sin(phase))
  branch(b,point(0,3.82,0),leader,size*0.88)
  branch(b,leader,point(-0.48,6.85+0.57*rand(),0.84),size*0.45)
  branch(b,leader,point(0.72,6.43,-0.61),size*0.38)
  for (let i=0; i<4; i++) {
    const a = phase+i*Math.PI/2+rand()*0.42
    const dx = Math.cos(a), dz = Math.sin(a)
    const h = 4.5+rand()*0.85
    const fork = point(dx*1.42,h-0.65,dz*1.42)
    const tip = point(2.33*dx,h+0.52+rand()*0.55,2.33*dz)
    branch(b,point(0,2.05+rand()*1.63,0),fork,size*0.78)
    branch(b,fork,tip,size*0.48)
    branch(b,tip,point(dx*2.61+dz*0.58,h+1.63,2.61*dz-dx*0.58),size*0.31)
    branch(b,fork,point(dx-dz,h+1.65,dz+dx),size*0.43)
    const p = point(dx*1.35,h,dz*1.35)
    b.crown(i%2 ? 'foliage' : 'leaf',p.x,p.y,p.z,2.15*size,1.95*size,2.12*size,a,true)
  }
  // 校界林带树冠相接，只有少数树梢露出亮色。
  const dense = site === 'belt'
  b.crown(dense ? 'foliage' : 'leaf',x,y+6.25*size,z,2.8*size,2*size,2.7*size,phase,true)
  if (b.pixel) b.crown(rand()<(dense ? 0.10 : 0.64) ? 'leafSun' : 'leaf',
    x+0.58*size,y+7.19*size,z-0.4*size,1.87*size,1.33*size,1.94*size,phase+1,true)
}

// 校友林 01–09，馆南 12–16。白干往上收尖，雪天露出主梢和交替向上的侧枝。
export function uprightTree(b:ModelBuilder,x:number,y:number,z:number,k:number,slender=false) {
  const rand=variation(x,z)
  const r=k*(slender?0.89:1.07)
  const yaw=rand()*Math.PI
  const point=(a:number,h:number,d:number)=>new Vector3(x+r*d*Math.cos(a),y+k*h,z+r*d*Math.sin(a))
  b.cylinder('bark',x,y+5.75*k,z,0.043,0.227*r,11.5*k,6)
  if(b.pixel)b.cylinder('limewash',x,y+0.65,z,0.214*r,0.239*r,1.30,6)
  for(let i=0;i<8;i++){
    const a=yaw+2.4*i
    const h=3.05+i*0.86+rand()*0.35
    const length=1.95-0.096*i
    const joint=point(a,h+0.67,length*0.73)
    branch(b,point(a,h,0),joint,k*0.45)
    branch(b,joint,point(a+0.1,h+1.69,length),0.25*k)
    if(i%2===0)branch(b,joint,point(a-0.45,h+1.42,length*1.1),0.19*k)
    if(i>=5)continue
    const p=point(a,5.67+i*0.64,0.96)
    b.crown(i%2?'leaf':'foliage',p.x,p.y,p.z,1.51*r,2.23*k,1.42*r,a,true)
  }
  b.crown('leaf',x,y+8.88*k,z,1.91*r,2.7*k,1.83*r,yaw,true)
  b.crown(b.pixel&&!slender&&rand()<0.82?'leafSun':'leaf',
      x+0.24*r,y+10.26*k,z-0.17*r,1.42*r,1.89*k,1.48*r,yaw+1,true)
}

// 馆 001 与湖 002：岸边的柳树。枝条下垂的长短由树的位置确定。
export function willow(b: ModelBuilder, x: number, y: number, z: number, deciduous = false) {
  const rand = variation(x,z)
  b.cylinder('bark',x,y+2.28,z,0.18,0.32,4.56,8)
  b.crown('leaf',x,y+5.9,z,2.62,1.75,2.55,0,deciduous)
  if (deciduous && b.pixel) b.cylinder('limewash',x,y+0.56,z,0.304,0.33,1.12,8)
  for (let i=0;i<7;i++) {
    const a = i*Math.PI*2/7
    const dx = Math.cos(a), dz = Math.sin(a)
    const h = y + 4.95 + rand()
    const end = new Vector3(x+dx*2.23,h,z+dz*2.23)
    branch(b,new Vector3(x,y+3.13,z),end,1.04)
    b.crown('leaf',end.x,h,end.z,1.63,1.53,1.51,a,deciduous)
    if (!b.pixel) continue
    if (deciduous) {
      const fork = new Vector3(end.x+0.48*dx,h+0.47,end.z+0.48*dz)
      branch(b,end,fork,0.54)
      for (const s of [-1,1]) {
        const tip = new Vector3(fork.x+dx*0.57+s*dz*0.42,h-0.64,fork.z+dz*0.57-s*dx*0.42)
        branch(b,fork,tip,0.36)
        const drop = 0.92+0.66*Math.cos(a+s)
        b.box('bark',tip.x,tip.y-drop/2,tip.z,0.044,drop,0.044)
      }
    }
    b.crown('leafSun',end.x+0.2,h+0.71,end.z,1.34,0.88,1.4,a,deciduous)
    for (let j=-2;j<=2;j++) {
      const length = 1.84 + rand()*2.27
      const shift = rand()*0.57+0.5
      b.box(j%2 ? 'leaf' : 'leafSun',end.x+dx*shift+dz*j*0.42,
        h-length*0.5,end.z+dz*shift-dx*j*0.42,0.31,length,0.35,0,deciduous)
    }
  }
}

// 长道两侧和广场西端沿各自的树池长边布置花带，给座椅一侧留出空间。
export function floweringHedge(b: ModelBuilder, x: number, y: number, z: number,
  length: number, alongX = false) {
  const rand = variation(x, z)
  const count = Math.round(length / 1.2)
  b.box('foliage', x, y + 0.17, z, alongX ? length : 0.74, 0.34, alongX ? 0.64 : length)
  for (let i = 0; i < count; i++) {
    const along = length * ((i + 0.5) / count - 0.5)
    const offset = (rand() - 0.5) * 0.22
    const cx = x + (alongX ? along : offset), cz = z + (alongX ? offset : along)
    const cy = y + 0.37, h = 0.34 + rand() * 0.24
    b.crown(rand() < 0.27 ? 'foliage' : 'leaf', cx, cy, cz,
      alongX ? 0.97 : 0.58, h, alongX ? 0.58 : 0.97, rand() * 0.15)
    if (rand() < 0.35) continue
    const tone = rand() < 0.55 ? 'flowerGold' : 'flowerPink'
    for (const d of [-0.3, 0, 0.29]) {
      const side = (rand() - 0.5) * 0.4
      b.box(d === 0 ? 'flowerWhite' : tone, cx + (alongX ? d : side),
        cy + h * (d === 0 ? 0.89 : 0.76), cz + (alongX ? side : d), 0.22, 0.19, 0.22)
    }
  }
}
