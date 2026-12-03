'use client'
// app/preview/glb/page.tsx — Looks at a .glb under /public/_review (?f=name, ?top=1 looks straight down) in the
// shrine's warm light. For reviewing models people send in; the files in _review are not committed.

import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei'

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} />
}

export default function GlbPreview() {
  const [q, setQ] = useState<{ f: string; top: boolean } | null>(null)
  useEffect(() => { const p = new URLSearchParams(location.search); setQ({ f: p.get('f') ?? 's1', top: p.has('top') }) }, [])
  return (
    <main style={{ height: '100vh', background: '#F4EBDD' }}>
      {q && (
        <Canvas camera={{ position: q.top ? [0, 4, 0.001] : [0, 0, 4], fov: 35 }} dpr={[1, 2]}>
          <ambientLight intensity={0.35} color="#FFD9B5" />
          <hemisphereLight args={['#FFE9D0', '#3A2414', 0.4]} />
          <directionalLight position={[-2.2, 3, 4]} intensity={1.6} color="#FFE3C2" />
          <Environment resolution={64}>
            <Lightformer intensity={3} color="#FFE2BF" position={[0, 3, 3]} scale={[8, 3, 1]} />
            <Lightformer intensity={2} color="#FFF0DC" position={[0, 0, 5]} scale={[6, 4, 1]} />
          </Environment>
          <Suspense fallback={null}><Bounds fit clip observe margin={1.05}><Model url={`/_review/${q.f}.glb`} /></Bounds></Suspense>
          <OrbitControls makeDefault />
        </Canvas>
      )}
    </main>
  )
}
