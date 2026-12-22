import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry,
  ExtrudeGeometry, IcosahedronGeometry, Matrix4, Shape, Vector3,
} from 'three'

import { layerIndex, tileSpan, type Finish } from './pixelTiles'

// 素模通过冷暖和明度区分表面，不烘焙雪色或贴实景照片。
const palette = {
  wall: '#f4f1e9', trim: '#fffef9', stone: '#d7d9d7', roof: '#bdc9cf',
  glass: '#abc4d2', darkGlass: '#627f94', metal: '#8299a7', shadow: '#566b7b',
  paving: '#e8e5dd', seam: '#d2d1ca', road: '#becbd0', grass: '#cedacb', water: '#70aabe',
  deck: '#cdbfb0', lake: '#90b6c3', louver: '#a7a9a5', grille: '#958e87', sign: '#8299a7',
  foliage: '#a2bdaf', leaf: '#bfd0b8', bark: '#968f83',
}
type Point = [number, number]

const colors = new Map(Object.entries(palette).map(([name, hex]) => [name, new Color(hex)]))
const plants = new Set<Finish>(['bark', 'foliage', 'leaf', 'leafSun', 'flowerWhite', 'flowerPink', 'flowerGold'])
const box = new BoxGeometry()
const crown = new IcosahedronGeometry(1, 0)

// 将静态构件的三角面写入同一顶点缓冲，保留每个面的法线和颜色。
class Batch {
  positions: number[] = []
  private surfaces: Finish[] = []
  private vertex = new Vector3()

  add(finish: Finish, source: BufferGeometry, transform: Matrix4) {
    const pos = source.getAttribute('position')
    const count = source.index?.count ?? pos.count
    for (let i = 0; i < count; i++) {
      const index = source.index ? source.index.getX(i) : i
      const p = this.vertex.fromBufferAttribute(pos, index).applyMatrix4(transform)
      this.positions.push(p.x, p.y, p.z)
      this.surfaces.push(finish)
    }
  }

  quad(finish: Finish, a: Vector3, b: Vector3, c: Vector3, d: Vector3) {
    for (const p of [a, b, c, a, c, d]) {
      this.positions.push(p.x, p.y, p.z)
      this.surfaces.push(finish)
    }
  }

  build(pixel: boolean) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3))
    geometry.computeVertexNormals()
    const normal = geometry.getAttribute('normal')
    const data = new BufferAttribute(new Float32Array(this.positions.length), 3)
    this.surfaces.forEach((surface, i) => {
      if (!pixel) {
        const c = colors.get(surface)!
        data.setXYZ(i, c.r, c.g, c.b)
        return
      }
      // 按三角面的主朝向展开。跨过不同窗格和构件的点共享同一把尺子。
      const nx = Math.abs(normal.getX(i)), ny = Math.abs(normal.getY(i)), nz = Math.abs(normal.getZ(i))
      const x = this.positions[i*3], y = this.positions[i*3 + 1], z = this.positions[i*3 + 2]
      const flat = ny >= Math.max(nx, nz)
      const u = !flat && nx > nz ? z : -x
      data.setXYZ(i, 0.5 + u / tileSpan, (flat ? z : y) / tileSpan, layerIndex[surface])
    })
    geometry.setAttribute(pixel ? 'pixelUV' : 'color', data)
    geometry.computeBoundingSphere()
    return geometry
  }
}

export class ModelBuilder {
  private solid = new Batch()
  private trees = new Batch()
  private matrix = new Matrix4()
  private scale = new Vector3()

  readonly pixel: boolean

  constructor(pixel = false) {
    this.pixel = pixel
  }

  private batch(finish: Finish) {
    return plants.has(finish) ? this.trees : this.solid
  }

  private add(finish: Finish, source: BufferGeometry) {
    this.batch(finish).add(finish, source, this.matrix)
  }

  box(finish: Finish, x: number, y: number, z: number, width: number, height: number, depth: number, yaw = 0) {
    this.matrix.makeRotationY(yaw).scale(this.scale.set(width, height, depth)).setPosition(x, y, z)
    this.add(finish, box)
  }

  panel(finish: Finish, x1: number, z1: number, x2: number, z2: number, bottom: number, top: number, thickness: number) {
    this.box(finish, (x1+x2)/2, (bottom+top)/2, (z1+z2)/2,
      Math.hypot(x2-x1, z2-z1), top-bottom, thickness, Math.atan2(z1-z2, x2-x1))
  }

  // 俯视轮廓沿 Y 轴拉伸，或将台阶的侧面轮廓沿 X 轴拉伸。
  extrude(finish: Finish, points: readonly Point[], from: number, to: number, axis: 'x' | 'y') {
    const shape = new Shape()
    // 踏步侧面有多组共线点。三角化前先对齐顶点缓冲精度，避免写入时三角形退化。
    const draw = ([a, b]: Point): Point =>
      axis === 'y' ? [a, -b] : [-Math.fround(a), Math.fround(b)]
    shape.moveTo(...draw(points[0]))
    for (const p of points.slice(1)) shape.lineTo(...draw(p))
    shape.closePath()
    const geometry = new ExtrudeGeometry(shape, { depth: to-from, bevelEnabled: false })
    if (axis === 'y') this.matrix.makeRotationX(-Math.PI/2).setPosition(0, from, 0)
    else this.matrix.makeRotationY(Math.PI/2).setPosition(from, 0, 0)
    this.add(finish, geometry)
    geometry.dispose()
  }

  slab(finish: Finish, points: readonly Point[], bottom: number, top: number) {
    this.extrude(finish, points, bottom, top, 'y')
  }

  cylinder(finish: Finish, x: number, y: number, z: number, rTop: number, rBottom: number, height: number, sides = 16) {
    const geometry = new CylinderGeometry(rTop, rBottom, height, sides)
    this.matrix.makeTranslation(x, y, z)
    this.add(finish, geometry)
    geometry.dispose()
  }

  crown(finish: Finish, x: number, y: number, z: number, rx: number, ry: number, rz: number, seed: number) {
    this.matrix.makeRotationY(seed * 2.4).scale(this.scale.set(rx, ry, rz)).setPosition(x, y, z)
    this.add(finish, crown)
  }

  // 用一对不同形状的上下边线连接一个四边形。顶点顺序决定朝外方向。
  face(finish: Finish, a: Vector3, b: Vector3, c: Vector3, d: Vector3) {
    this.batch(finish).quad(finish, a, b, c, d)
  }

  finish() {
    return { site: this.solid.build(this.pixel), vegetation: this.trees.build(this.pixel) }
  }
}
