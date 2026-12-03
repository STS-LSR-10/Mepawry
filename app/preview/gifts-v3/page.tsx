'use client'
// app/preview/gifts-v3/page.tsx — Review a sculpted gift sheet: its gifts cut apart beside the older built models, in
// the shrine's light, plus the gift menu with pictures rendered from the sheet's models.

import { Suspense, useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import { EVERYDAY_MODELS } from '@/components/3d/everydayGifts'
import { SHEETS, cutSheet, giftThumb } from '@/components/3d/giftSheet'
import { giftById } from '@/lib/gifts'

// ?sheet=<n> checks that sheet (0 = the first); a new sheet's cell order is set in components/3d/giftSheet.ts
const SHEET = SHEETS[typeof window === 'undefined' ? 0 : Number(new URLSearchParams(location.search).get('sheet') ?? 0)] ?? SHEETS[0]
const IDS = SHEET.cells.flat().filter(Boolean)
const COLS = Math.max(...SHEET.cells.map(r => r.length))

function Item({ build, at }: { build: () => Group; at: [number, number, number] }) {
  const g = useMemo(build, [build])
  return <primitive object={g} position={at} />
}

function Sheet({ onCut }: { onCut: (m: Record<string, () => Group>) => void }) {
  const { scene } = useGLTF(SHEET.url)
  const models = useMemo(() => cutSheet(scene as unknown as Group, SHEET), [scene])
  useEffect(() => onCut(models), [models, onCut])
  return (
    <>
      {IDS.map((id, i) => <Item key={id} build={models[id]} at={[(i % COLS) * 1.25 + 0.6, 1.1 - Math.floor(i / COLS) * 1.35, 0]} />)}
    </>
  )
}

export default function GiftsV3() {
  const [models, setModels] = useState<Record<string, () => Group> | null>(null)
  const thumbs = useMemo(() => (models ? IDS.map(id => giftThumb(`v3-${id}`, models[id])) : []), [models])
  // scripts save these as the gift menu's pictures (public/gifts/3d/<id>.webp)
  useEffect(() => { if (thumbs.length) (window as unknown as { __thumbs: Record<string, string> }).__thumbs = Object.fromEntries(IDS.map((id, i) => [id, giftThumb(`big-${id}`, models![id], 384)])) }, [thumbs, models])
  return (
    <main style={{ minHeight: '100vh', background: '#F4EBDD', color: '#2A1E17', fontFamily: 'system-ui', padding: 16 }}>
      <h1 style={{ fontSize: 16, margin: '0 0 8px' }}>In the shrine · left: today · right: new (from your model)</h1>
      <div style={{ height: 560, borderRadius: 16, background: '#FBF6EC' }}>
        <Canvas camera={{ position: [0, 0, 3 + COLS * 2.2], fov: 40 }} dpr={[1, 2]}>
          <ambientLight intensity={0.3} color="#FFD9B5" />
          <hemisphereLight args={['#FFE9D0', '#3A2414', 0.35]} />
          <directionalLight position={[-2.2, 3, 4]} intensity={1.6} color="#FFE3C2" />
          <Environment resolution={64}>
            <Lightformer intensity={3} color="#FFE2BF" position={[0, 3, 3]} scale={[8, 3, 1]} />
            <Lightformer intensity={2} color="#FFF0DC" position={[0, 0, 5]} scale={[6, 4, 1]} />
          </Environment>
          <group position={[0, -0.4, 0]}>
            {IDS.map((id, i) => EVERYDAY_MODELS[id] && <Item key={id} build={EVERYDAY_MODELS[id]} at={[(i % COLS) * 1.25 - COLS * 1.25 - 0.4, 1.1 - Math.floor(i / COLS) * 1.35, 0]} />)}
            <Suspense fallback={null}><Sheet onCut={setModels} /></Suspense>
          </group>
          <OrbitControls />
        </Canvas>
      </div>
      <h1 style={{ fontSize: 16, margin: '14px 0 8px' }}>Gift menu · top: today (emoji) · bottom: new (same 3D model)</h1>
      {[0, 1].map(row => (
        <div key={row} style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 84px)', gap: 6, marginBottom: 6 }}>
          {IDS.map((id, i) => (
            <div key={id} style={{ background: '#fff', borderRadius: 14, padding: 6, textAlign: 'center', boxShadow: '0 0 0 1px #EFE4D4' }}>
              <div style={{ width: 56, height: 56, margin: '0 auto', borderRadius: 999, background: '#FAF3E8', display: 'grid', placeItems: 'center', fontSize: 32 }}>
                {row === 0 ? giftById(id)?.emoji : thumbs[i] && <img src={thumbs[i]} alt="" style={{ width: 56, height: 56 }} />}
              </div>
              <div style={{ fontSize: 10, marginTop: 4 }}>{giftById(id)?.name}</div>
            </div>
          ))}
        </div>
      ))}
    </main>
  )
}
