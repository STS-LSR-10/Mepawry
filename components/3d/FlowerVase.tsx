'use client'
// components/3d/FlowerVase.tsx — A glazed ceramic vase holding the flowers visitors left: each one the kind they picked
// (the same picture as in the picker: a sunflower is a sunflower), on its own stem, the newest at the front.
// No flowers left: an empty vase.

import { useMemo } from 'react'
import { CanvasTexture, CatmullRomCurve3, DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, SplineCurve, Vector2, Vector3 } from 'three'
import { flowerById } from '@/lib/flowers'

type V3 = [number, number, number]

const NECK = 0.17 // where the stems leave the vase
const HEAD = 0.11 // how big a flower head is drawn

/** A leaf: a plane pointed at both ends, its edges curled. */
function leafGeometry() {
  const w = 0.042, h = 0.07
  const g = new PlaneGeometry(w, h, 6, 8)
  g.translate(0, h / 2, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2), y = p.getY(i) / h
    p.setX(i, p.getX(i) * Math.max(0, Math.sin(Math.PI * y)) ** 0.8) // sin(π) can round below 0: a NaN tip
    p.setZ(i, 0.3 * x * x * w - 0.1 * (y - 0.5) * (y - 0.5) * h)
  }
  g.computeVertexNormals()
  return g
}

/** One picture per kind of flower, drawn once and shared. */
const heads = new Map<string, CanvasTexture>()
function headTexture(id: string | null): CanvasTexture {
  const f = flowerById(id) ?? flowerById('rose')! // flowers from before kinds were roses
  const hit = heads.get(f.id)
  if (hit) return hit
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!
  g.font = '104px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  if (f.tint) g.filter = 'grayscale(1)' // white rose: a red one turned grey, then washed with cream (no white rose emoji)
  g.fillText(f.emoji, 64, 70)
  if (f.tint) { g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,250,240,0.62)'; g.fillRect(0, 0, 128, 128) }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace
  heads.set(f.id, t)
  return t
}

/** Where the stems end for a bouquet of n, front-most first (the newest flower goes there). */
function slots(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.39996 + 1.2, ring = i === 0 ? 0 : i < 5 ? 1 : 2
    const lean = (n === 1 ? 0 : 0.1) + ring * 0.2 + (i % 3) * 0.03
    const len = 0.21 + (ring === 0 ? 0.06 : ring === 1 ? 0.03 : 0) + (i % 4) * 0.01
    return { a, tip: new Vector3(Math.cos(a) * Math.sin(lean) * len, NECK + Math.cos(lean) * len, Math.sin(a) * Math.sin(lean) * len) }
  }).sort((p, q) => q.tip.z - p.tip.z)
}

/** `kinds`: the flowers in the vase, newest first (lib/flowers.ts ids; null for ones from before kinds). */
export function FlowerVase({ at, kinds }: { at: V3; kinds: (string | null)[] }) {
  const shown = kinds.slice(0, 12)
  const key = shown.join()
  const blooms = useMemo(() => slots(shown.length).map((s, i) => ({
    ...s,
    head: headTexture(shown[i]),
    stem: new CatmullRomCurve3([new Vector3(s.tip.x * 0.05, 0.06, s.tip.z * 0.05), new Vector3(s.tip.x * 0.18, NECK, s.tip.z * 0.18), new Vector3(s.tip.x * 0.7, (NECK + s.tip.y) / 2 + 0.03, s.tip.z * 0.7), s.tip]),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [key])

  const geo = useMemo(() => ({
    leaf: leafGeometry(),
    // a smooth bottle-bellied vase: a spline through the outline, then a small lip
    vase: [...new SplineCurve([[0.036, 0], [0.058, 0.02], [0.07, 0.06], [0.064, 0.105], [0.044, 0.138], [0.029, 0.158], [0.028, NECK - 0.004]].map(([x, y]) => new Vector2(x, y))).getPoints(36),
      new Vector2(0.034, NECK + 0.004), new Vector2(0.031, NECK + 0.008)],
  }), [])

  const mats = useMemo(() => ({
    glaze: new MeshPhysicalMaterial({ color: '#E8DDCB', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.2 }),
    gold: new MeshStandardMaterial({ color: '#C9A15A', roughness: 0.3, metalness: 0.9 }),
    inside: new MeshStandardMaterial({ color: '#3A2A20', roughness: 1 }),
    stem: new MeshStandardMaterial({ color: '#5E7F45', roughness: 0.8 }),
    leaf: new MeshStandardMaterial({ color: '#6E9A55', roughness: 0.55, side: DoubleSide }),
  }), [])

  return (
    <group position={at}>
      <mesh material={mats.glaze} castShadow><latheGeometry args={[geo.vase, 40]} /></mesh>
      <mesh position-y={NECK + 0.004} rotation-x={Math.PI / 2} material={mats.gold}><torusGeometry args={[0.0325, 0.0028, 8, 40]} /></mesh>
      <mesh position-y={NECK + 0.005} rotation-x={-Math.PI / 2} material={mats.inside}><circleGeometry args={[0.029, 24]} /></mesh>
      {blooms.map((b, i) => (
        <group key={i}>
          <mesh material={mats.stem}><tubeGeometry args={[b.stem, 12, 0.0022, 5, false]} /></mesh>
          {i % 2 === 0 && (() => { const pt = b.stem.getPoint(0.55); return <mesh geometry={geo.leaf} material={mats.leaf} position={pt} rotation={[0.9, b.a + 1.2, 0.3, 'YXZ']} /> })()}
          {/* the flower itself, always facing the viewer; front ones drawn over the ones behind */}
          <sprite position={b.tip} scale={HEAD} center={new Vector2(0.5, 0.3)} renderOrder={10 + shown.length - i}>
            <spriteMaterial map={b.head} transparent alphaTest={0.1} toneMapped={false} />
          </sprite>
        </group>
      ))}
    </group>
  )
}
