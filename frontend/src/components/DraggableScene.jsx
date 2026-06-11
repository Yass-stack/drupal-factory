import { useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text3D, Center, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

/* ── Sphère flottante derrière le YW ── */
function BackSphere() {
  const ref = useRef()
  const mat = useRef()
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.x += 0.003
    ref.current.rotation.y += 0.005
    if (mat.current) {
      mat.current.distort = 0.25 + Math.sin(state.clock.elapsedTime * 0.8) * 0.12
    }
  })
  return (
    <mesh ref={ref} scale={2.2}>
      <sphereGeometry args={[1, 64, 64]} />
      <MeshDistortMaterial
        ref={mat}
        color="#8888cc"
        metalness={0.8}
        roughness={0.15}
        distort={0.25}
        speed={2}
        transparent
        opacity={0.18}
        emissive="#4444aa"
        emissiveIntensity={0.3}
      />
    </mesh>
  )
}

/* ── Texte YW 3D ── */
function YWText() {
  const group = useRef()

  useFrame((state, delta) => {
    if (!group.current) return
    // Légère oscillation quand pas dragué
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.1
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.08
  })

  const matProps = {
    color: '#d0d0e0',
    metalness: 0.85,
    roughness: 0.08,
    emissive: '#2222aa',
    emissiveIntensity: 0.15,
  }

  return (
    <group ref={group}>
      <Center>
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={1.4}
          height={0.38}
          curveSegments={16}
          bevelEnabled
          bevelThickness={0.04}
          bevelSize={0.025}
          bevelOffset={0}
          bevelSegments={6}
        >
          YW
          <meshStandardMaterial {...matProps} />
        </Text3D>
      </Center>
    </group>
  )
}

/* ── Anneaux orbitants ── */
function Ring({ radius, tube, speed, tiltX, phase = 0 }) {
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * speed + phase
    ref.current.rotation.x = tiltX + Math.sin(state.clock.elapsedTime * 0.4) * 0.1
  })
  return (
    <mesh ref={ref}>
      <torusGeometry args={[radius, tube, 16, 100]} />
      <meshStandardMaterial
        color="#ffffff"
        metalness={0.7}
        roughness={0.1}
        transparent
        opacity={0.35}
        emissive="#8888ff"
        emissiveIntensity={0.1}
      />
    </mesh>
  )
}

/* ── Particules ── */
function Dots() {
  const ref = useRef()
  const positions = new Float32Array(
    Array.from({ length: 150 }, () => [
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 6,
    ]).flat()
  )
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.03
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#aaaaff" transparent opacity={0.5} sizeAttenuation />
    </points>
  )
}

/* ── Fallback pendant chargement font ── */
function Fallback() {
  const ref = useRef()
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * 0.5 })
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[1.4, 1]} />
      <meshStandardMaterial color="#ccccdd" metalness={0.8} roughness={0.1} emissive="#2222aa" emissiveIntensity={0.2} />
    </mesh>
  )
}

/* ── Export ── */
export default function DraggableScene({ height = '480px' }) {
  return (
    <Canvas
      style={{ height, width: '100%' }}
      camera={{ position: [0, 0, 6], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[6, 6, 6]} intensity={14} color="#ffffff" />
      <pointLight position={[-5, -3, 5]} intensity={6} color="#5555ff" />
      <pointLight position={[3, -5, 3]} intensity={4} color="#ff5555" />
      <pointLight position={[0, 0, 7]} intensity={4} color="#ffffff" />

      <BackSphere />
      <Dots />
      <Ring radius={2.8} tube={0.04} speed={0.3} tiltX={1.1} phase={0} />
      <Ring radius={3.5} tube={0.03} speed={-0.22} tiltX={0.5} phase={2.1} />

      <Suspense fallback={<Fallback />}>
        <YWText />
      </Suspense>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        dampingFactor={0.07}
        enableDamping
        rotateSpeed={0.9}
      />
    </Canvas>
  )
}
