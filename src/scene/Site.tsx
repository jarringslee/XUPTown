import { useEffect, useLayoutEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { MeshLambertMaterial } from 'three'
import { makePixelMaterial } from './pixelTiles'
import { makePixelSky } from './pixelSky'
import { makeNightSky } from './pixelNightSky'
import { makeRainSky } from './pixelRainSky'
import { makeSnowSky } from './pixelSnowSky'
import { makeWeatherCover } from './weatherCover'
import { Precipitation } from './Precipitation'
import { lightingFor, type Environment } from './environment'
import { LampHalos } from './LampHalos'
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

export function Site({ trees, pixel, environment, economy, paused }: {
  trees: boolean; pixel: boolean; environment: Environment; economy: boolean; paused: boolean
}) {
  const night = pixel && environment.time === 'night'
  const rain = pixel && environment.weather === 'rain'
  const snow = pixel && environment.weather === 'snow'
  const light = lightingFor(environment, pixel)
  const { site, vegetation } = useMemo(() => assemble(pixel), [pixel])
  const aspect = useThree(s => s.size.width / Math.max(1, s.size.height))
  const sky = useMemo(() => {
    if (rain) return makeRainSky(aspect || 1, night)
    if (snow) return makeSnowSky(aspect || 1, night)
    return night ? makeNightSky(aspect || 1) : makePixelSky(aspect || 1)
  }, [aspect, night, rain, snow])
  useEffect(() => () => sky.dispose(), [sky])
  const cover = useMemo(() => rain || snow ? makeWeatherCover(site, trees ? vegetation : undefined, snow) : null,
    [rain, snow, site, trees, vegetation])
  useEffect(() => () => cover?.dispose(), [cover])
  const materials = useMemo(() => ({
    ...makePixelMaterial(),
    white: new MeshLambertMaterial({ vertexColors: true }),
  }), [])
  const material = pixel ? materials.material : materials.white
  const get = useThree(s => s.get)
  useLayoutEffect(() => {
    const { gl, invalidate } = get()
    materials.setEnvironment(night, cover, snow)
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
    invalidate()
  }, [get, trees, pixel, materials, night, cover, snow])
  useEffect(() => () => {
    materials.material.dispose()
    materials.atlas.dispose()
    materials.white.dispose()
  }, [materials])
  useEffect(() => () => {
    site.dispose()
    vegetation.dispose()
  }, [site, vegetation])

  return (
    <>
      {pixel ? <primitive object={sky} attach="background" /> : <color attach="background" args={['#c2dce8']} />}
      <hemisphereLight args={[light.sky, light.ground, light.ambient]} />
      <directionalLight position={[74, 112, -67]} color={light.key} intensity={light.intensity}
        castShadow shadow-mapSize={[2048,2048]}
        shadow-camera-left={-112} shadow-camera-right={112}
        shadow-camera-top={112} shadow-camera-bottom={-112}
        shadow-camera-near={10} shadow-camera-far={290}
        shadow-normalBias={0.07} shadow-bias={-0.00017} shadow-radius={2} />
      <mesh geometry={site} material={material} castShadow receiveShadow />
      <mesh geometry={vegetation} material={material} castShadow receiveShadow visible={trees} />
      {night && <LampHalos />}
      {cover && <Precipitation cover={cover} night={night} snow={snow} economy={economy} paused={paused} />}
    </>
  )
}
