import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MeshBasicMaterial, NearestFilter, SRGBColorSpace, WebGLRenderTarget } from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

function makeGrid() {
  const target = new WebGLRenderTarget(1, 1, {
    minFilter: NearestFilter, magFilter: NearestFilter, colorSpace: SRGBColorSpace, samples: 4,
  })
  const material = new MeshBasicMaterial({ map: target.texture, depthTest: false, depthWrite: false })
  const quad = new FullScreenQuad(material)
  return { target, material, quad }
}

// 材质颗粒以场景为准。可选的第二步统一几何边缘的像素宽度，不处理界面。
export function SceneFrame({ crisp, capture, done }: {
  crisp: boolean; capture: boolean; done: (png: Blob | null) => void
}) {
  const grid = useMemo(() => crisp ? makeGrid() : null, [crisp])
  const invalidate = useThree(s => s.invalidate)
  const pending = useRef(false)
  useLayoutEffect(() => {
    pending.current = capture
    invalidate()
  }, [capture, grid, invalidate])
  useEffect(() => () => {
    grid?.target.dispose()
    grid?.material.dispose()
    grid?.quad.dispose()
  }, [grid])

  useFrame(({ gl, scene, camera, size }) => {
    if (grid) {
      const { width, height } = gl.domElement
      // 优先整数倍放大，竖屏给窗格和踏步保留至少 320 列采样点。
      const scale = Math.max(2, Math.round(1.7 * width / Math.max(1, size.width)))
      const columns = Math.min(width, Math.max(320, Math.ceil(width / scale)))
      grid.target.setSize(columns, Math.max(1, Math.round(height * columns / Math.max(1, width))))
      gl.setRenderTarget(grid.target)
      gl.render(scene, camera)
      gl.setRenderTarget(null)
      // 性能面板同时统计场景与放大这两步。
      const autoReset = gl.info.autoReset
      gl.info.autoReset = false
      try {
        grid.quad.render(gl)
      } finally {
        gl.info.autoReset = autoReset
      }
    } else {
      gl.render(scene, camera)
    }
    // 直接读出当帧，导出与屏幕显示一致，也无需长期保留帧缓冲。
    if (pending.current) {
      pending.current = false
      gl.domElement.toBlob(done, 'image/png')
    }
  }, 1)
  return null
}
