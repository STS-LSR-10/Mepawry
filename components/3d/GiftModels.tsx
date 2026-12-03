'use client'
// components/3d/GiftModels.tsx — Gifts in the shrine built as real 3D models instead of a flat emoji picture.
// Each model stands on the spot its sprite would (foot at the bottom of the sprite), about as tall. Gifts without a
// model yet still show as their emoji (GiftSprite).

import { Suspense, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Color, Group, Vector3, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, SphereGeometry, CylinderGeometry, ExtrudeGeometry, Shape } from 'three'
import { giftById } from '@/lib/gifts'
import { buildFir, disposeAll } from './sanctuary/WinterPlaza'
import { GiftSprite } from './ShrineCabinet'
import { CHRISTMAS_MODELS } from './christmasGifts'
import { EVERYDAY_MODELS } from './everydayGifts'
import { SPECIAL_MODELS } from './specialGifts'
import { sheetModels, sheetOf, type GiftSheet } from './giftSheet'

type V3 = [number, number, number]

/**
 * A little potted Christmas tree, 1 unit tall: a real fir (whorls of needled branches) in a red pot, hung with
 * baubles and warm fairy lights, a gold star on top.
 */
function buildTree() {
  const g = new Group()
  const H = 10, R = 3.4, POT = 1.4 // built at full size, then scaled down to 1 unit
  const fir = buildFir(H, R, 71, 0, 0.75)
  fir.group.position.y = POT * 0.85; g.add(fir.group)
  const reach = (y: number) => fir.reach(y - POT * 0.85)

  const pot = new Mesh(new CylinderGeometry(1.05, 0.8, POT, 32), new MeshStandardMaterial({ color: '#8E1B22', roughness: 0.45 }))
  pot.position.y = POT / 2; pot.castShadow = true; g.add(pot)
  const rim = new Mesh(new CylinderGeometry(1.12, 1.12, 0.22, 32), new MeshStandardMaterial({ color: '#C9A15A', roughness: 0.3, metalness: 0.8 }))
  rim.position.y = POT - 0.05; g.add(rim)
  const soil = new Mesh(new CylinderGeometry(1.0, 1.0, 0.05, 24), new MeshStandardMaterial({ color: '#2E2018', roughness: 1 }))
  soil.position.y = POT - 0.02; g.add(soil)

  // baubles and fairy lights sit at the branch tips
  const d = new Object3D(), place = (list: InstancedMesh, i: number, y: number, a: number, inset: number, s: number) => {
    const r = reach(y) * inset; d.position.set(Math.cos(a) * r, y, Math.sin(a) * r); d.scale.setScalar(s); d.updateMatrix(); list.setMatrixAt(i, d.matrix)
  }
  const colours = ['#B3202A', '#D9A93A', '#B3202A', '#1F4E8A', '#D9A93A', '#E8E2D6']
  const baubles = new InstancedMesh(new SphereGeometry(0.28, 16, 12), new MeshStandardMaterial({ metalness: 0.75, roughness: 0.2 }), 26)
  for (let i = 0; i < 26; i++) {
    const t = (i + 0.5) / 26, y = POT + 1.4 + t * (H * 0.72)
    place(baubles, i, y, i * 2.39996, 0.88, 0.8 + ((i * 7) % 5) * 0.1); baubles.setColorAt(i, new Color(colours[i % colours.length]))
  }
  baubles.castShadow = true; g.add(baubles)
  const bulbs = new InstancedMesh(new SphereGeometry(0.11, 8, 6), new MeshStandardMaterial({ color: '#FFE9B8', emissive: '#FFC36A', emissiveIntensity: 2.2 }), 90)
  for (let i = 0; i < 90; i++) { const t = i / 90; place(bulbs, i, POT + 1.2 + t * (H * 0.78), t * Math.PI * 2 * 6, 0.95, 1) }
  g.add(bulbs)

  const star = new Shape()
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.32 : 0.75, a = (i / 10) * Math.PI * 2 + Math.PI / 2; if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r); else star.moveTo(Math.cos(a) * r, Math.sin(a) * r) }
  const starGeo = new ExtrudeGeometry(star, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); starGeo.center()
  const starMesh = new Mesh(starGeo, new MeshStandardMaterial({ color: '#F4CF67', emissive: '#E8B33A', emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.25 }))
  starMesh.position.y = POT * 0.85 + H + 0.45; g.add(starMesh)

  g.traverse(o => { o.raycast = () => {} })
  const tall = POT * 0.85 + H + 1.2
  g.scale.setScalar(1 / tall)
  const unit = new Group(); unit.add(g) // the caller sets the outer scale
  return unit
}

const MODELS: Record<string, () => Group> = { tree: buildTree, ...CHRISTMAS_MODELS, ...EVERYDAY_MODELS, ...SPECIAL_MODELS }

/**
 * A model on a gift's spot: its foot where the sprite's picture would stand, as tall as the picture unless that would
 * make it wider than `fit` of its size or deeper than `deep` (so it never pokes through a wall or off a shelf).
 */
function Model({ build, at, size, fit, deep, shared = false }: { build: () => Group; at: V3; size: number; fit: number; deep: number; shared?: boolean }) {
  const g = useMemo(build, [build])
  useEffect(() => () => { if (!shared) disposeAll(g) }, [g, shared]) // sheet gifts share one geometry and texture set: keep them
  const box = useMemo(() => new Box3().setFromObject(g).getSize(new Vector3()), [g]) // models are 1 tall (or less), centred
  const k = Math.min(size * 0.95, (size * fit) / box.x, deep / box.z)
  return <primitive object={g} position={[at[0], at[1] - size / 2, at[2]]} scale={k} />
}

/** A gift cut from a sculpted sheet model (loaded the first time a shrine shows one of its gifts). */
function SheetGift({ sheet, id, ...spot }: { sheet: GiftSheet; id: string; at: V3; size: number; fit: number; deep: number }) {
  const { scene } = useGLTF(sheet.url)
  const build = sheetModels(sheet, scene as unknown as Group)[id]
  return <Model build={build} shared {...spot} />
}

/** A gift in the shrine: free ones as their picture; bought ones as their sculpted model, else its built model, else its picture (also shown while a sheet loads). */
export function GiftItem({ id, at, size = 0.22, fit = 1, deep = 0.4 }: { id: string; at: V3; size?: number; fit?: number; deep?: number }) {
  const gift = giftById(id)
  const picture = <GiftSprite emoji={gift?.emoji ?? '🎁'} img={gift?.img} at={at} size={size} fit={fit} />
  if (!gift?.price) return picture // free gifts stay their emoji picture (the 3D versions looked off)
  const sheet = sheetOf(id)
  if (sheet) return <Suspense fallback={picture}><SheetGift sheet={sheet} id={id} at={at} size={size} fit={fit} deep={deep} /></Suspense>
  const build = MODELS[id]
  if (build) return <Model build={build} at={at} size={size} fit={fit} deep={deep} />
  return picture
}
