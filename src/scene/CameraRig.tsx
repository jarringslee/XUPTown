import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrthographicCamera, PerspectiveCamera, Vector3 } from 'three'
import { MapControls } from 'three/addons/controls/MapControls.js'
import { eastSite, forestWalk, gateZ, northEdge, ring, campusWest } from './layout'
import { teachingAPath } from './teachingLayout'

export type View = 'overview' | 'front' | 'west' | 'lake' | 'avenue' | 'activity' | 'bridge' | 'ring' | 'gate' | 'garden' | 'forest' | 'trail' | 'eastGate' | 'overpass' | 'alumni' | 'south' | 'northwest' | 'teaching' | 'courtyard'
export type Request = { view: View; sequence: number }

const axis=teachingAPath[1]
const [courtX,courtZ]=axis.point(30,21)
const [eyeX,eyeZ]=axis.point(10,21)

const poses = {
  teaching: { target: [-137, 8, -258], offset: [-96, 178, 99], width: 208, height: 119, portrait: 146 },
  courtyard: { target: [courtX, 4, courtZ], offset: [eyeX-courtX, -2.37, eyeZ-courtZ], width: 38, height: 21, portrait: 20 },
  overview: { target: [-6, 7, 12], offset: [-83, 102, -164], width: 162, height: 104, portrait: 113 },
  front: { target: [-2.6, 12.4, 36], offset: [3, -8.4, -93], width: 136, height: 76, portrait: 82 },
  west: { target: [-29, 8, 16], offset: [-124, 57, -101], width: 108, height: 70, portrait: 76 },
  lake: { target: [45, 7, 19], offset: [145, 51, -44], width: 101, height: 56, portrait: 78 },
  avenue: { target: [-14, 1, -104], offset: [189, 195, -110], width: 236, height: 144, portrait: 141 },
  activity: { target: [65, 3.6, -78], offset: [-165, 86, -91], width: 180, height: 115, portrait: 131 },
  bridge: { target: [99, 3.5, -6], offset: [154, 104, 54], width: 164, height: 96, portrait: 124 },
  ring: { target: [0, 1, ring.z], offset: [56, 98, -146], width: 108, height: 69, portrait: 98 },
  garden: { target: [118, 2, -158], offset: [-44, 76, -57], width: 93, height: 58, portrait: 68 },
  forest: { target: [forestWalk.x, 1.23, forestWalk.start-19.4], offset: [-0.085, 0.74, 17.6], width: 28, height: 17, portrait: 15 },
  trail: { target: [forestWalk.x, 0.96, eastSite.schoolZ-16], offset: [-0.06, 0.88, 20.2], width: 29, height: 18, portrait: 16 },
  eastGate: { target: [184, 1.5, eastSite.gateZ-13], offset: [91, 74, -55], width: 86, height: 56, portrait: 80 },
  overpass: { target: [eastSite.mid-6, 2, eastSite.deckZ-5], offset: [19, 94, -123], width: 120, height: 70, portrait: 104 },
  alumni: { target: [-107, 3, 61], offset: [-46, 140, 158], width: 161, height: 124, portrait: 103 },
  south: { target: [-18, 4, 93], offset: [-22, 80, 125], width: 149, height: 89, portrait: 100 },
  northwest: { target: [-184, 3, -344], offset: [30, 103, 167], width: 225, height: 123, portrait: 183 },
  gate: { target: [4, 3, gateZ+13], offset: [39, 72, -171], width: 129, height: 78, portrait: 113 },
}
const lower = new Vector3(campusWest+4, 0, northEdge+3)
const upper = new Vector3(eastSite.farEdge-4, 25, eastSite.south-4)

function makeRig(view: View, element: HTMLCanvasElement, invalidate: () => void) {
  const pose = poses[view]
  // 两种投影共用一种拖动和缩放尺度。透视对照时改变焦距，避免推镜头穿进楼体。
  const orbit = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1260)
  const inside = view === 'forest' || view === 'trail' || view === 'courtyard'
  const camera = view === 'front' || inside ? new PerspectiveCamera(45, 1, 0.4, 650) : orbit
  Object.assign(camera, { manual: true })
  const nav = new MapControls(orbit, element)
  nav.target.fromArray(pose.target)
  const offset = new Vector3(...pose.offset)
  if (view === 'avenue' && element.clientHeight > element.clientWidth) {
    offset.set(55, 285, -211)
  }
  if (view === 'teaching' && element.clientHeight > element.clientWidth) {
    offset.set(95, 180, 122)
  }
  if (view === 'northwest' && element.clientHeight > element.clientWidth) {
    offset.set(172, 202, 19)
  }
  // 正交缩放由视锥控制。给扩场后的北口留足近裁面距离，正面透视仍沿用原距离。
  if (camera === orbit) offset.setLength(620)
  orbit.position.copy(nav.target).add(offset)
  const focusDistance = inside ? offset.length() : 101
  nav.minZoom = 0.5
  nav.maxZoom = 7
  nav.minPolarAngle = 0.05
  nav.maxPolarAngle = Math.PI / 2 + (camera === orbit ? -0.06 : 0.125)
  nav.enableDamping = true
  nav.dampingFactor = 0.16
  nav.rotateSpeed = 0.72
  nav.zoomSpeed = 1.12
  nav.screenSpacePanning = view === 'front'

  const shift = new Vector3()
  const direction = new Vector3()
  function sync() {
    shift.copy(nav.target).clamp(lower, upper).sub(nav.target)
    nav.target.add(shift)
    orbit.position.add(shift)
    if (camera instanceof PerspectiveCamera) {
      direction.subVectors(orbit.position, nav.target).normalize()
      // 正面机位在立面之外。林道和内院保持近距离透视。
      const { x, y, z } = direction
      const clearance = 66*Math.abs(x) + 14*Math.abs(y) + 45*Math.abs(z)
        + 14*y + 28*z - nav.target.dot(direction)
      const distance = inside ? focusDistance : Math.max(orbit.position.distanceTo(nav.target), clearance + 33 + 26 * Math.max(z, 0))
      camera.position.copy(nav.target).addScaledVector(direction, distance)
      camera.position.y = Math.max(1.4, camera.position.y)
      camera.lookAt(nav.target)
      camera.fov = 360 / Math.PI * Math.atan(orbit.top / focusDistance)
      camera.zoom = orbit.zoom
      camera.updateProjectionMatrix()
    }
    invalidate()
  }

  function resize(width: number, height: number) {
    const ratio = width / height
    const blend = Math.max(0, Math.min(1, (ratio - 0.55) / 0.5))
    const span = Math.max(pose.height, (pose.portrait + blend * (pose.width - pose.portrait)) / ratio)
    orbit.top = span / 2
    orbit.bottom = -orbit.top
    orbit.right = orbit.top * ratio
    orbit.left = -orbit.right
    orbit.updateProjectionMatrix()
    if (camera instanceof PerspectiveCamera) camera.aspect = ratio
    sync()
  }

  // 触控板和键盘用户也能环绕观察，按钮保留原生键盘操作。
  function keydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return
    switch (event.key) {
      case 'ArrowLeft': nav.rotateLeft(Math.PI / 12); break
      case 'ArrowRight': nav.rotateLeft(-Math.PI / 12); break
      case 'ArrowUp': nav.rotateUp(0.1); break
      case 'ArrowDown': nav.rotateUp(-0.1); break
      default: return
    }
    event.preventDefault()
  }
  // 只在镜头有变化时推进惯性。停稳后切换昼夜、保存图片等重绘不再移动镜头。
  let moving = false
  function onChange() {
    moving = true
    sync()
  }
  window.addEventListener('keydown', keydown)
  nav.addEventListener('change', onChange)
  nav.update()
  return {
    camera, resize,
    update() {
      if (moving) moving = nav.update()
    },
    dispose() {
      window.removeEventListener('keydown', keydown)
      nav.removeEventListener('change', onChange)
      nav.dispose()
    },
  }
}

export function CameraRig({ request }: { request: Request }) {
  const { gl, size, set, invalidate } = useThree()
  const rig = useRef<ReturnType<typeof makeRig> | null>(null)
  useLayoutEffect(() => {
    const next = makeRig(request.view, gl.domElement, invalidate)
    rig.current = next
    set({ camera: next.camera })
    return () => {
      next.dispose()
      rig.current = null
    }
  }, [request, gl, set, invalidate])

  useLayoutEffect(() => {
    rig.current?.resize(size.width, size.height)
  }, [request, size.width, size.height])
  useFrame(() => { rig.current?.update() })
  return null
}
