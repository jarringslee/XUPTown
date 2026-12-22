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

export function pixelTree(b: ModelBuilder, x: number, y: number, z: number, size: number) {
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

// 馆 001 与湖 002：岸边的柳树。枝条下垂的长短由树的位置确定。
export function willow(b: ModelBuilder, x: number, y: number, z: number) {
  const rand = variation(x,z)
  b.cylinder('bark',x,y+2.28,z,0.18,0.32,4.56,8)
  b.crown('leaf',x,y+5.9,z,2.62,1.75,2.55,0)
  for (let i=0;i<7;i++) {
    const a = i*Math.PI*2/7
    const dx = Math.cos(a), dz = Math.sin(a)
    const h = y + 4.95 + rand()
    const end = new Vector3(x+dx*2.23,h,z+dz*2.23)
    branch(b,new Vector3(x,y+3.13,z),end,1.04)
    b.crown('leaf',end.x,h,end.z,1.63,1.53,1.51,a)
    if (!b.pixel) continue
    b.crown('leafSun',end.x+0.2,h+0.71,end.z,1.34,0.88,1.4,a)
    for (let j=-2;j<=2;j++) {
      const length = 1.84 + rand()*2.27
      const shift = rand()*0.57+0.5
      b.box(j%2 ? 'leaf' : 'leafSun',end.x+dx*shift+dz*j*0.42,
        h-length*0.5,end.z+dz*shift-dx*j*0.42,0.31,length,0.35)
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
