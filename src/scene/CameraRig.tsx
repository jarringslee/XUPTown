import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrthographicCamera, PerspectiveCamera, Vector3 } from 'three'
import { MapControls } from 'three/addons/controls/MapControls.js'
import { field, parkEdge, westCorner } from './layout'

export type View = 'overview' | 'front' | 'west' | 'lake' | 'avenue' | 'activity' | 'bridge'
export type Request = { view: View; sequence: number }

const poses = {
  overview: { target: [-6, 7, 12], offset: [-83, 102, -164], width: 162, height: 104, portrait: 113 },
  front: { target: [-2.6, 12.4, 36], offset: [3, -8.4, -93], width: 136, height: 76, portrait: 82 },
  west: { target: [-29, 8, 16], offset: [-124, 57, -101], width: 108, height: 70, portrait: 76 },
  lake: { target: [45, 7, 19], offset: [145, 51, -44], width: 101, height: 56, portrait: 78 },
  avenue: { target: [-14, 1, -104], offset: [189, 195, -110], width: 236, height: 144, portrait: 141 },
  activity: { target: [65, 3.6, -78], offset: [-165, 86, -91], width: 180, height: 115, portrait: 131 },
  bridge: { target: [99, 3.5, -6], offset: [154, 104, 54], width: 164, height: 96, portrait: 124 },
}
const lower = new Vector3(westCorner[0]+4, 0, field.n+3)
const upper = new Vector3(parkEdge-4, 25, 79)

function makeRig(view: View, element: HTMLCanvasElement, invalidate: () => void) {
  const pose = poses[view]
  // 两种投影共用一种拖动和缩放尺度。透视对照时改变焦距，避免推镜头穿进楼体。
  const orbit = new OrthographicCamera(-1, 1, 1, -1, 0.1, 650)
  const camera = view === 'front' ? new PerspectiveCamera(45, 1, 0.4, 650) : orbit
  Object.assign(camera, { manual: true })
  const nav = new MapControls(orbit, element)
  nav.target.fromArray(pose.target)
  const offset = new Vector3(...pose.offset)
  if (view === 'avenue' && element.clientHeight > element.clientWidth) {
    offset.set(55, 285, -211)
  }
  // 正交缩放由视锥控制。给扩场后的北口留足近裁面距离，正面透视仍沿用原距离。
  if (camera === orbit) offset.setLength(350)
  orbit.position.copy(nav.target).add(offset)
  nav.minZoom = 0.5
  nav.maxZoom = 7
  nav.minPolarAngle = 0.05
  nav.maxPolarAngle = Math.PI / 2 + (view === 'front' ? 0.125 : -0.06)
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
      // 将场地包围盒投到观察方向，保证相机在最靠外的立面前方，保留近地视线。
      const { x, y, z } = direction
      const clearance = 66*Math.abs(x) + 14*Math.abs(y) + 45*Math.abs(z)
        + 14*y + 28*z - nav.target.dot(direction)
      const distance = Math.max(orbit.position.distanceTo(nav.target), clearance + 33 + 26 * Math.max(z, 0))
      camera.position.copy(nav.target).addScaledVector(direction, distance)
      camera.position.y = Math.max(1.4, camera.position.y)
      camera.lookAt(nav.target)
      camera.fov = 360 / Math.PI * Math.atan(orbit.top / 101)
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
