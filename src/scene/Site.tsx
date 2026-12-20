import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { MeshLambertMaterial } from 'three'
import { makePixelMaterial } from './pixelTiles'
import { makePixelSky } from './pixelSky'
import { ModelBuilder } from './model'
import { mainBuilding } from './mainBuilding'
import { grounds } from './grounds'
import { entrance } from './entrance'
import { eastWing } from './eastWing'

function assemble(pixel: boolean) {
  const b = new ModelBuilder(pixel)
  grounds(b)
  mainBuilding(b)
  entrance(b)
  eastWing(b)
  return b.finish()
}

export function Site({ trees, pixel }: { trees: boolean; pixel: boolean }) {
  const { site, vegetation } = useMemo(() => assemble(pixel), [pixel])
  const aspect = useThree(s => s.size.width / Math.max(1, s.size.height))
  const sky = useMemo(() => makePixelSky(aspect || 1), [aspect])
  useEffect(() => () => sky.dispose(), [sky])
  const day = useMemo(() => ({
    ...makePixelMaterial(),
    white: new MeshLambertMaterial({ vertexColors: true }),
  }), [])
  const material = pixel ? day.material : day.white
  const get = useThree(s => s.get)
  useLayoutEffect(() => {
    const { gl } = get()
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
  }, [get, trees, pixel])
  useEffect(() => () => {
    day.material.dispose()
    day.atlas.dispose()
    day.white.dispose()
  }, [day])
  useEffect(() => () => {
    site.dispose()
    vegetation.dispose()
  }, [site, vegetation])

  return (
    <>
      {pixel ? <primitive object={sky} attach="background" /> : <color attach="background" args={['#c2dce8']} />}
      <hemisphereLight args={pixel ? ['#c0e0ff', '#a6a0df', 1.85] : ['#e5f2ff', '#d2c8bb', 1.92]} />
      <directionalLight position={[74, 112, -67]} color={pixel ? '#fff0cc' : '#fff2db'} intensity={pixel ? 3.6 : 2.18}
        castShadow shadow-mapSize={[2048,2048]}
        shadow-camera-left={-112} shadow-camera-right={112}
        shadow-camera-top={112} shadow-camera-bottom={-112}
        shadow-camera-near={10} shadow-camera-far={290}
        shadow-normalBias={0.07} shadow-bias={-0.00017} shadow-radius={2} />
      <mesh geometry={site} material={material} castShadow receiveShadow />
      <mesh geometry={vegetation} material={material} castShadow receiveShadow visible={trees} />
    </>
  )
}
