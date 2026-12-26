import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry,
  ExtrudeGeometry, IcosahedronGeometry, Matrix4, Shape, Vector3,
} from 'three'

import { layerIndex, tileSpan, type Finish } from './pixelTiles'

// 素模通过冷暖和明度区分表面，不烘焙雪色或贴实景照片。
const palette = {
  wall: '#f4f1e9', trim: '#fffef9', stone: '#d7d9d7', roof: '#bdc9cf',
  hallWall: '#f4f1e9',
  glass: '#abc4d2', darkGlass: '#627f94', metal: '#8299a7', shadow: '#566b7b',
  paving: '#e8e5dd', seam: '#d2d1ca', road: '#becbd0', grass: '#cedacb', water: '#70aabe',
  deck: '#cdbfb0', lake: '#90b6c3', louver: '#a7a9a5', grille: '#958e87', sign: '#8299a7',
  foliage: '#a2bdaf', leaf: '#bfd0b8', bark: '#968f83',
}
type Point = [number, number]

const colors = new Map(Object.entries(palette).map(([name, hex]) => [name, new Color(hex)]))
const plants = new Set<Finish>(['bark', 'limewash', 'foliage', 'leaf', 'leafSun', 'flowerWhite', 'flowerPink', 'flowerGold'])
const box = new BoxGeometry()
const wheelShape = new CylinderGeometry(0.26,0.26,0.172,8).rotateZ(Math.PI/2)
const crown = new IcosahedronGeometry(1, 0)

// 将静态构件的三角面写入同一顶点缓冲，保留每个面的法线和颜色。
class Batch {
  positions: number[] = []
  private surfaces: Finish[] = []
  private localUV = new Map<number, Point>()
  private vertex = new Vector3()

  add(finish: Finish, source: BufferGeometry, transform: Matrix4, transverse = false) {
    const pos = source.getAttribute('position')
    const count = source.index?.count ?? pos.count
    for (let i = 0; i < count; i++) {
      const index = source.index ? source.index.getX(i) : i
      const p = this.vertex.fromBufferAttribute(pos, index).applyMatrix4(transform)
      // 木道沿局部宽度横铺，斜向台阶的板缝也随踏鼻转动。
      if (transverse && source.attributes.normal.getY(index) > 0.9) {
        const m = transform.elements
        const length = Math.hypot(m[0], m[2])
        this.localUV.set(this.surfaces.length, [
          (p.z*m[0] - p.x*m[2])/length, 2*(p.x*m[0] + p.z*m[2])/length,
        ])
      } else if (finish === 'walkInlay') {
        // 每处菱纹以这块铺面的中心为准，避免纹理周期控制路口间距。
        this.localUV.set(this.surfaces.length, [-p.x, p.z - transform.elements[14] - tileSpan/2])
      }
      this.positions.push(p.x, p.y, p.z)
      this.surfaces.push(finish)
    }
  }

  quad(finish: Finish, a: Vector3, b: Vector3, c: Vector3, d: Vector3, uv?: Point[]) {
    const corners = [a,b,c,d]
    for (const i of [0,1,2,0,2,3]) {
      const p = corners[i]
      if (uv) this.localUV.set(this.surfaces.length,uv[i])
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
      const local = this.localUV.get(i)
      const u = local?.[0] ?? (!flat && nx > nz ? z : -x)
      const v = local?.[1] ?? (flat ? z : y)
      data.setXYZ(i, 0.5 + u / tileSpan, v / tileSpan, layerIndex[surface])
    })
    geometry.setAttribute(pixel ? 'pixelUV' : 'color', data)
    geometry.computeBoundingSphere()
    return geometry
  }
}

export class ModelBuilder {
  private solid = new Batch()
  private trees = new Batch()
  private summer = new Batch()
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

  box(finish: Finish, x: number, y: number, z: number, width: number, height: number, depth: number,
    yaw = 0, deciduous = false) {
    this.matrix.makeRotationY(yaw).scale(this.scale.set(width, height, depth)).setPosition(x, y, z)
    if (deciduous) this.summer.add(finish,box,this.matrix)
    else this.add(finish, box)
  }

  panel(finish: Finish, x1: number, z1: number, x2: number, z2: number,
    bottom: number, top: number, thickness: number, rise = 0) {
    this.matrix.makeRotationY(Math.atan2(z1-z2, x2-x1))
      .scale(this.scale.set(Math.hypot(x2-x1, z2-z1), top-bottom, thickness))
      .setPosition((x1+x2)/2, (bottom+top+rise)/2, (z1+z2)/2)
    // 沿长边线性抬升，端面保持竖直。坡板和扶手可以共用两端的平面坐标。
    this.matrix.elements[1] = rise
    this.batch(finish).add(finish, box, this.matrix, this.pixel && finish === 'deck')
  }

  // 沿 Y 拉伸平面图，沿 X 拉伸台阶侧面，沿 Z 拉伸正立面。
  extrude(finish: Finish, points: readonly Point[], from: number, to: number, axis: 'x' | 'y' | 'z',
    holes: readonly (readonly Point[])[] = []) {
    // 踏步侧面有多组共线点。三角化前先对齐顶点缓冲精度，避免写入时三角形退化。
    const draw = ([a, b]: Point): Point => {
      if (axis === 'x') return [-Math.fround(a), Math.fround(b)]
      return [a, axis === 'y' ? -b : b]
    }
    const contour = (ring: readonly Point[]) => {
      const path = new Shape()
      path.moveTo(...draw(ring[0]))
      for (const p of ring.slice(1)) path.lineTo(...draw(p))
      path.closePath()
      return path
    }
    const shape = contour(points)
    shape.holes = holes.map(contour)
    const geometry = new ExtrudeGeometry(shape, { depth: to-from, bevelEnabled: false })
    if (axis === 'y') this.matrix.makeRotationX(-Math.PI/2).setPosition(0, from, 0)
    else if (axis === 'x') this.matrix.makeRotationY(Math.PI/2).setPosition(from, 0, 0)
    else this.matrix.makeTranslation(0, 0, from)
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

  wheel(x:number,y:number,z:number,yaw:number) {
    this.matrix.makeRotationY(yaw).setPosition(x,y,z)
    this.add('shadow',wheelShape)
  }

  crown(finish: Finish, x: number, y: number, z: number, rx: number, ry: number, rz: number, seed: number,
    deciduous = false) {
    this.matrix.makeRotationY(seed * 2.4).scale(this.scale.set(rx, ry, rz)).setPosition(x, y, z)
    if (deciduous) this.summer.add(finish, crown, this.matrix)
    else this.add(finish, crown)
  }

  // 用一对不同形状的上下边线连接一个四边形。顶点顺序决定朝外方向。
  face(finish: Finish, a: Vector3, b: Vector3, c: Vector3, d: Vector3, uv?: Point[]) {
    this.batch(finish).quad(finish, a, b, c, d, this.pixel ? uv : undefined)
  }

  finish() {
    return {
      site: this.solid.build(this.pixel), vegetation: this.trees.build(this.pixel),
      canopy: this.summer.build(this.pixel),
    }
  }
}
