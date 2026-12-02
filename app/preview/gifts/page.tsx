'use client'
// app/preview/gifts/page.tsx — Every gift's 3D model side by side, in the shrine's warm light, to look them over.
// ?cat=food|toys|little|special shows one group bigger; ?only=id,id just those.

import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { GIFTS, type GiftCategory } from '@/lib/gifts'
import { GiftItem } from '@/components/3d/GiftModels'

export default function GiftsPreview() {
  const [cat, setCat] = useState<GiftCategory | null>(null)
  const [only, setOnly] = useState<string[] | null>(null)
  useEffect(() => { const q = new URLSearchParams(window.location.search), c = q.get('cat'), o = q.get('only'); if (c) setCat(c as GiftCategory); if (o) setOnly(o.split(',')) }, [])
  const list = GIFTS.filter(g => (!cat || g.category === cat) && (!only || only.includes(g.id)))
  const cols = Math.ceil(Math.sqrt(list.length * 1.6)), rows = Math.ceil(list.length / cols)
  return (
    <main style={{ minHeight: '100vh', background: '#F4EBDD' }}>
      <div style={{ height: '86vh' }}>
        <Canvas camera={{ position: [0, 0, cols * 0.95], fov: 40 }} dpr={[1, 2]}>
          <ambientLight intensity={0.3} color="#FFD9B5" />
          <hemisphereLight args={['#FFE9D0', '#3A2414', 0.35]} />
          <directionalLight position={[-2.2, 3, 4]} intensity={1.6} color="#FFE3C2" />
          <Environment resolution={64}>
            <Lightformer intensity={3} color="#FFE2BF" position={[0, 3, 3]} scale={[8, 3, 1]} />
            <Lightformer intensity={2} color="#FFF0DC" position={[0, 0, 5]} scale={[6, 4, 1]} />
          </Environment>
          {list.map((g, i) => {
            const x = (i % cols) - (cols - 1) / 2, y = (rows - 1) / 2 - Math.floor(i / cols)
            return <GiftItem key={g.id} id={g.id} at={[x * 1.05, y * 1.1, 0]} size={0.9} fit={1} deep={1} />
          })}
          <OrbitControls />
        </Canvas>
      </div>
      <ol style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', padding: 12, fontSize: 12, color: '#5C5046' }}>
        {list.map((g, i) => <li key={g.id}>{i + 1}. {g.emoji} {g.name}</li>)}
      </ol>
    </main>
  )
}
