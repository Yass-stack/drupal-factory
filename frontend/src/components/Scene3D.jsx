import { useRef, useMemo, createContext, useContext } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MeshDistortMaterial, Torus } from '@react-three/drei'
import * as THREE from 'three'

const ScrollCtx = createContext(null)
const useScrollProgress = () => useContext(ScrollCtx)
const readProgress = (p) => (p && typeof p.get === 'function' ? p.get() : 0)

/* ─── Caméra qui recule + tilte au scroll ─── */
function CameraRig() {
  const progress = useScrollProgress()
  const { camera } = useThree()
  useFrame(() => {
    const p = readProgress(progress)
    const targetZ = 5.5 + p * 4.5
    const targetY = p * -1.4
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.06)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06)
    camera.lookAt(0, 0, 0)
  })
  return null
}

/* ─── Halo de glow autour de la sphère ─── */
function GlowHalo() {
  const ref = useRef()
  const progress = useScrollProgress()
  useFrame((state) => {
    if (!ref.current) return
    const p = readProgress(progress)
    const s = 1.85 + Math.sin(state.clock.elapsedTime * 0.9) * 0.06 + p * 0.4
    ref.current.scale.setScalar(s)
    ref.current.material.opacity = 0.09 + Math.sin(state.clock.elapsedTime * 1.3) * 0.03 + p * 0.08
  })
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1.65, 32, 32]} />
      <meshStandardMaterial color="#8888ff" transparent opacity={0.1} side={THREE.BackSide} emissive="#6666ff" emissiveIntensity={2} depthWrite={false} />
    </mesh>
  )
}

/* ─── Sphère centrale interactive ─── */
function MouseSphere() {
  const mesh = useRef()
  const mat  = useRef()
  const progress = useScrollProgress()
  const baseColor = useMemo(() => new THREE.Color('#e0e0f8'), [])
  const endColor  = useMemo(() => new THREE.Color('#ff88dd'), [])
  const tmpColor  = useMemo(() => new THREE.Color(), [])

  useFrame((state) => {
    if (!mesh.current) return
    const p = readProgress(progress)
    mesh.current.rotation.x = THREE.MathUtils.lerp(mesh.current.rotation.x, state.mouse.y * -0.6 + p * 1.5, 0.07)
    mesh.current.rotation.y = THREE.MathUtils.lerp(mesh.current.rotation.y, state.mouse.x * 0.8 + p * Math.PI * 2, 0.07)
    if (mat.current) {
      const d = Math.sqrt(state.mouse.x ** 2 + state.mouse.y ** 2)
      mat.current.distort = THREE.MathUtils.lerp(mat.current.distort, 0.18 + d * 0.55 + p * 0.5, 0.05)
      mat.current.speed   = 2 + p * 4
      tmpColor.copy(baseColor).lerp(endColor, p)
      mat.current.color.copy(tmpColor)
    }
    const targetScale = 1 + p * 0.15
    mesh.current.scale.x = THREE.MathUtils.lerp(mesh.current.scale.x, targetScale, 0.12)
    mesh.current.scale.y = THREE.MathUtils.lerp(mesh.current.scale.y, targetScale, 0.12)
    mesh.current.scale.z = THREE.MathUtils.lerp(mesh.current.scale.z, targetScale, 0.12)
  })

  return (
    <mesh ref={mesh} onClick={() => { if (mesh.current) mesh.current.scale.setScalar(1.32) }}>
      <sphereGeometry args={[1.65, 128, 128]} />
      <MeshDistortMaterial
        ref={mat}
        color="#e0e0f8"
        metalness={0.6}
        roughness={0.08}
        distort={0.2}
        speed={2}
        emissive="#3333aa"
        emissiveIntensity={0.35}
      />
    </mesh>
  )
}

/* ─── Anneau orbitant avec glow ─── */
function OrbitRing({ radius, tube, speed, tiltX, tiltZ, phase = 0, color = '#ffffff' }) {
  const ref = useRef()
  const progress = useScrollProgress()
  useFrame((state) => {
    if (!ref.current) return
    const p = readProgress(progress)
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, Math.PI / 2.2 + state.mouse.y * tiltX + p * 0.7, 0.05)
    ref.current.rotation.y = state.clock.elapsedTime * speed * (1 + p * 1.8) + phase
    ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, state.mouse.x * tiltZ - p * 0.5, 0.05)
    const s = 1 + p * 0.25
    ref.current.scale.setScalar(s)
  })
  return (
    <Torus ref={ref} args={[radius, tube, 16, 120]}>
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.1} transparent opacity={0.55} emissive={color} emissiveIntensity={0.4} />
    </Torus>
  )
}

/* ─── Particules lumineuses ─── */
function Particles() {
  const ref = useRef()
  const progress = useScrollProgress()
  const count = 340

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors    = new Float32Array(count * 3)
    const palette   = [
      new THREE.Color('#8888ff'),
      new THREE.Color('#ff8888'),
      new THREE.Color('#88ffcc'),
      new THREE.Color('#ffffff'),
    ]
    for (let i = 0; i < count; i++) {
      const r = 2.8 + Math.random() * 5
      const theta = Math.random() * Math.PI * 2
      const phi   = Math.acos(2 * Math.random() - 1)
      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
      const c = palette[Math.floor(Math.random() * palette.length)]
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
    }
    return { positions, colors }
  }, [])

  useFrame((state) => {
    if (!ref.current) return
    const p = readProgress(progress)
    ref.current.rotation.y = state.clock.elapsedTime * (0.04 + p * 0.25)
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, state.mouse.y * 0.12 + p * 0.6, 0.02)
    ref.current.scale.setScalar(1 + p * 0.6)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.038} transparent opacity={0.7} sizeAttenuation vertexColors />
    </points>
  )
}

/* ─── Export ─── */
export default function Scene3D({ height = '100%', scrollProgress }) {
  return (
    <ScrollCtx.Provider value={scrollProgress}>
      <Canvas
        style={{ height, width: '100%' }}
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]}   intensity={10} color="#ffffff" />
        <pointLight position={[-5, -4, 4]} intensity={8}  color="#6655ff" />
        <pointLight position={[4, -5, 2]}  intensity={5}  color="#ff6644" />
        <pointLight position={[-3, 4, -2]} intensity={4}  color="#44ffcc" />
        <pointLight position={[0, 0, 6]}   intensity={3}  color="#ffffff" />

        <CameraRig />
        <Particles />
        <GlowHalo />
        <MouseSphere />
        <OrbitRing radius={2.6} tube={0.045} speed={0.35}  tiltX={0.4} tiltZ={0.25} phase={0}            color="#aaaaff" />
        <OrbitRing radius={3.3} tube={0.035} speed={-0.27} tiltX={0.3} tiltZ={0.2}  phase={Math.PI/3}    color="#ffaaaa" />
        <OrbitRing radius={2.0} tube={0.055} speed={0.52}  tiltX={0.5} tiltZ={0.35} phase={Math.PI*2/3}  color="#aaffcc" />
      </Canvas>
    </ScrollCtx.Provider>
  )
}
