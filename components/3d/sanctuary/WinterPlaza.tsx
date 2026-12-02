'use client'
// components/3d/sanctuary/WinterPlaza.tsx — The central plaza dressed for December (lib/season.ts decides when): a tall
// Christmas fir standing in the fountain basin with fairy lights, baubles, a star and presents; snowy shrubs where the
// hedges and flower beds are; the garden lamps striped like candy canes with wreaths, snow on their caps and strings of
// lights between them; two snowmen, firs where the willows stand, and snow falling. The garden itself is untouched and
// comes back when the season ends.

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh,
  LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, Points, RepeatWrapping, Shape, SphereGeometry, SRGBColorSpace,
  Vector2, Vector3, type Material,
} from 'three'
import { FOUNTAIN, FRONT, PATH_END, STAIRS, TERRACE } from './plan'
import { polar, seeded, useInstances, useLamp, type V3 } from './shared'

// ── where the garden's lamps stand (GardenLamps draws them; the winter dressing hangs on the same posts) ──

/** The lamp posts in groups, each group in walking order, so strings of lights can run from one to the next. */
export function lampGroups() {
  const side = (s: number): V3[] => [11, 15, 17, 25.3].map(z => [s * 2.15, 0, z])
  const fountain: V3[] = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return [FOUNTAIN.x + Math.cos(a) * (FOUNTAIN.r + 2.05), 0, FOUNTAIN.z + Math.sin(a) * (FOUNTAIN.r + 2.05)] })
  const ring = (n: number, r: number, off: number, gap: number) => {
    const out: V3[] = []
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + off; if (Math.abs(Math.atan2(Math.sin(a - FRONT), Math.cos(a - FRONT))) < gap) continue; out.push(polar(a, r)) }
    return out
  }
  const inner = ring(20, 28.0, 0.08, 0.18), outer = ring(28, 40.1, 0.05, 0.1)
  const others: V3[] = [-1, 1].flatMap(s => [[s * 2.15, 0, STAIRS.z1 + 0.7], [s * 2.15, 0, 45.5], [s * 2.6, 0, PATH_END + 0.6]] as V3[])
  return { left: side(-1), right: side(1), fountain, inner, outer, all: [...side(-1), ...side(1), ...others, ...fountain, ...inner, ...outer] }
}

// ── textures ──

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4
  return t
}

/** Soft, slightly blue drifts on white: snow lying on the lawn. */
export function snowTexture() {
  const rnd = seeded(31)
  const t = canvasTexture(512, 512, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(150,170,200,${0.04 + rnd() * 0.06})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 10, 0, 7); g.fill() }
  })
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

/** Red and white candy-cane stripes, wound round a lamp post. */
export function candyStripeTexture() {
  const t = canvasTexture(64, 256, g => {
    g.fillStyle = '#F7F2EA'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#C3242E'
    for (let y = -64; y < 320; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 45); g.lineTo(64, y + 61); g.lineTo(0, y + 16); g.fill() }
  })
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1, 3)
  return t
}

/** A fir sprig painted needle by needle: a twig with short needles both sides, longest mid-twig. `snow` adds clumps on top. */
function sprigTexture(snow: boolean) {
  const rnd = seeded(snow ? 41 : 43)
  return canvasTexture(256, 128, g => {
    g.lineCap = 'round'
    const twig = (x0: number, y0: number, x1: number, y1: number, len: number, lw: number) => {
      g.strokeStyle = '#3E2C1E'; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke()
      const n = Math.hypot(x1 - x0, y1 - y0) / 2.2
      for (let i = 0; i < n; i++) {
        const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, l = len * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, k * 1.15)))
        for (const s of [-1, 1]) {
          g.strokeStyle = `hsl(${128 + rnd() * 22},${38 + rnd() * 22}%,${11 + rnd() * 15 + k * 8}%)`; g.lineWidth = 1.5 + rnd()
          const ang = Math.atan2(y1 - y0, x1 - x0) + s * (0.75 + rnd() * 0.25)
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); g.stroke()
        }
      }
    }
    twig(6, 64, 248, 64, 38, 3)
    for (let i = 0; i < 5; i++) { const x = 40 + i * 40, s = i % 2 ? -1 : 1; twig(x, 64, x + 34, 64 + s * 34, 23, 1.6) } // side shoots
    if (snow) for (let i = 0; i < 70; i++) {
      const x = 20 + rnd() * 216, y = 36 + rnd() * 38, r = 4 + rnd() * 9
      const gr = g.createRadialGradient(x, y - r * 0.3, 0, x, y, r); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.7, '#EAF0F8'); gr.addColorStop(1, 'rgba(220,230,245,0)')
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill()
    }
  })
}

/** A cluster of small rounded leaves on a transparent card: the outside of a boxwood shrub. */
function boxLeafTexture() {
  const rnd = seeded(47)
  return canvasTexture(128, 128, g => {
    for (let i = 0; i < 46; i++) {
      const x = 18 + rnd() * 92, y = 18 + rnd() * 92, a = rnd() * Math.PI, l = 7 + rnd() * 6
      g.fillStyle = `hsl(${105 + rnd() * 30},${35 + rnd() * 25}%,${14 + rnd() * 18}%)`
      g.beginPath(); g.ellipse(x, y, l, l * 0.5, a, 0, 7); g.fill()
    }
  })
}

// ── shapes ──

const noise3 = (x: number, y: number, z: number) => Math.sin(x * 1.7 + Math.sin(z * 1.3)) * Math.sin(y * 2.1 + Math.cos(x * 0.9)) * Math.sin(z * 1.9 + y * 0.7)
const noRay = () => null

/** Two quads crossed along +x (one upright, one flat): a fir sprig seen from any side. Normals lean outward and up. */
function sprigGeometry() {
  const a = new PlaneGeometry(1, 0.5).toNonIndexed(); a.translate(0.5, 0, 0)
  const b = a.clone(); b.rotateX(Math.PI / 2)
  const g = new BufferGeometry(), pos: number[] = [], uv: number[] = [], nor: number[] = []
  for (const p of [a, b]) { pos.push(...p.attributes.position.array); uv.push(...p.attributes.uv.array) }
  for (let i = 0; i < pos.length / 3; i++) nor.push(0.45, 0.89, 0)
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
  a.dispose(); b.dispose()
  return g
}

/** Frees every geometry and material under an object built by hand (they are not React-managed). */
export function disposeAll(o: Object3D) {
  o.traverse(c => {
    const m = c as Mesh
    m.geometry?.dispose()
    for (const mat of ([] as Material[]).concat(m.material ?? [])) { (mat as MeshStandardMaterial).map?.dispose(); mat.dispose() }
  })
}

/**
 * A fir built like a real one: whorls of branches round the trunk, each branch drooping then lifting at the tip,
 * clothed in sprigs (darker near the trunk), snow lying on the outer upper sprigs. Returns the group and its outline:
 * how far the branches reach at a height above its foot.
 */
export function buildFir(h: number, r0: number, seed: number, snowy: number, detail: number) {
  const rnd = seeded(seed)
  const g = new Group()
  const trunk = new Mesh(new CylinderGeometry(r0 * 0.03, r0 * 0.1, h, 10), new MeshStandardMaterial({ color: '#4A3222', roughness: 1 }))
  trunk.position.y = h / 2; trunk.castShadow = true; g.add(trunk)
  // a dark core so you never see daylight through the middle
  const core = new Mesh(new ConeGeometry(r0 * 0.55, h * 0.85, 16), new MeshStandardMaterial({ color: '#0A2315', roughness: 1 }))
  core.position.y = h * 0.575; g.add(core)
  const reach = (y: number) => r0 * Math.pow(Math.max(0, 1 - (y - h * 0.12) / (h * 0.9)), 1.05) + 0.08
  const plain: { m: Object3D['matrix']; c: Color }[] = [], snow: typeof plain = []
  const d = new Object3D(); d.rotation.order = 'YZX'
  const put = (p: Vector3, yaw: number, pitch: number, s: number, shade: number, onTop: boolean) => {
    d.position.copy(p); d.rotation.set(rnd() * 0.6 - 0.3, yaw, pitch); d.scale.setScalar(s); d.updateMatrix()
    ;(onTop ? snow : plain).push({ m: d.matrix.clone(), c: new Color().setScalar(shade) })
  }
  const tiers = Math.round(h * 1.7)
  for (let t = 0; t < tiers; t++) {
    const y = h * 0.12 + (t / tiers) * h * 0.86, L = reach(y), n = Math.max(4, Math.round((6 + L * 2.2) * detail))
    for (let b = 0; b < n; b++) {
      const a = (b / n) * Math.PI * 2 + t * 2.4 + rnd() * 0.3, dir = new Vector3(Math.cos(a), 0, Math.sin(a))
      const steps = Math.max(2, Math.round(L / 0.2))
      for (let i = 0; i <= steps; i++) {
        const k = i / steps, p = dir.clone().multiplyScalar(0.1 + k * L)
        p.y = y - Math.sin(k * Math.PI * 0.8) * L * 0.18 + k * k * L * 0.12 // droop, then lift
        const pitch = -0.25 + k * 0.35, s = (0.45 + 0.35 * Math.sin(Math.PI * Math.min(1, k + 0.2))) * Math.min(1.2, 0.5 + L * 0.4)
        const shade = (0.45 + 0.6 * k) * (0.85 + rnd() * 0.25)
        const top = k > 0.4 && rnd() < snowy * (0.6 + k * 0.6)
        put(p, -a, pitch, s, shade, top)
        if (i % 2 === 0 && k > 0.15) for (const sd of [-1, 1]) put(p, -a + sd * (0.8 + rnd() * 0.4), pitch - 0.1, s * 0.7, shade * 0.9, top && rnd() < 0.5)
      }
    }
  }
  for (let i = 0; i < 5; i++) put(new Vector3(0, h * 0.97, 0), rnd() * 7, 1.1 + rnd() * 0.3, 0.45, 1, false) // the leader
  const geo = sprigGeometry()
  for (const [list, snowOn] of [[plain, false], [snow, true]] as const) {
    if (!list.length) continue
    const im = new InstancedMesh(geo, new MeshStandardMaterial({ map: sprigTexture(snowOn), alphaTest: 0.45, side: DoubleSide, roughness: 0.85 }), list.length)
    list.forEach((o, i) => { im.setMatrixAt(i, o.m); im.setColorAt(i, o.c) })
    im.castShadow = im.receiveShadow = true; im.raycast = noRay; im.computeBoundingSphere(); g.add(im)
  }
  g.traverse(o => { o.raycast = noRay })
  return { group: g, reach }
}

function Fir({ at, h, r, seed, snowy = 0.45, detail }: { at: V3; h: number; r: number; seed: number; snowy?: number; detail: number }) {
  const { group } = useMemo(() => buildFir(h, r, seed, snowy, detail), [h, r, seed, snowy, detail])
  useEffect(() => () => disposeAll(group), [group])
  return <primitive object={group} position={at} />
}

// ── the Christmas tree in the fountain basin ──

const TREE_H = 10.5, TREE_R = 2.9, TREE_FOOT = 0.5 // the snow filling the basin is at 0.5
const BULB_COLOURS = ['#FFE7B0', '#FFD27A', '#FF5A5A', '#7CFF9E', '#7FB8FF', '#FFE7B0']
const GIFT_COLOURS = [['#B3202A', '#F2D27A'], ['#1F6B45', '#F6F0E2'], ['#F6F0E2', '#B3202A'], ['#2D4E8A', '#E9C46A'], ['#D9A93A', '#7A1820']]

function ChristmasTree({ stone, low }: { stone: Material; low: boolean }) {
  const lamp = useLamp()
  const tree = useMemo(() => buildFir(TREE_H, TREE_R, 5, 0.3, low ? 0.6 : 1), [low])
  useEffect(() => () => disposeAll(tree.group), [tree])
  const basin = useMemo(() => new LatheGeometry([new Vector2(0, 0), new Vector2(3.2, 0), new Vector2(3.3, 0.55), new Vector2(3.0, 0.6), new Vector2(2.9, 0.25), new Vector2(0, 0.25)], 48), [])
  const reachAt = (y: number) => tree.reach(y - TREE_FOOT)

  // fairy lights spiralling up the tree (they twinkle), and baubles
  const { bulbs, bulbBase, baubles } = useMemo(() => {
    const rnd = seeded(19), n = low ? 160 : 260
    const bulbs: { p: V3; c: string }[] = [], bulbBase: Color[] = []
    for (let i = 0; i < n; i++) {
      const t = i / n, y = TREE_FOOT + TREE_H * 0.27 + t * TREE_H * 0.68, a = t * Math.PI * 2 * 8, r = reachAt(y) * 0.92 + 0.05
      const c = BULB_COLOURS[i % BULB_COLOURS.length]
      bulbs.push({ p: [Math.cos(a) * r, y, Math.sin(a) * r], c }); bulbBase.push(new Color(c))
    }
    const baubles = Array.from({ length: 46 }, (_, i) => {
      const y = TREE_FOOT + TREE_H * 0.28 + rnd() * TREE_H * 0.62, a = rnd() * Math.PI * 2, r = reachAt(y) * 0.9, s = 0.9 + rnd() * 0.5
      return { p: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, s: [s, s, s] as V3, c: i % 3 ? '#B3202A' : '#D9A93A' }
    })
    return { bulbs, bulbBase, baubles }
  }, [low]) // eslint-disable-line react-hooks/exhaustive-deps
  const bulbRef = useRef<InstancedMesh>(null), baubleRef = useRef<InstancedMesh>(null)
  useInstances(bulbRef, bulbs); useInstances(baubleRef, baubles)

  const presents = useMemo(() => {
    const rnd = seeded(23)
    return Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.2, r = 2.1 + (i % 2) * 0.55, s = 0.42 + rnd() * 0.32
      return { p: [Math.cos(a) * r, TREE_FOOT + s / 2, Math.sin(a) * r] as V3, ry: rnd() * 3, s, c: GIFT_COLOURS[i % GIFT_COLOURS.length] }
    })
  }, [])
  const star = useMemo(() => {
    const sh = new Shape()
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.28 : 0.65, a = (i / 10) * Math.PI * 2 + Math.PI / 2; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r) }
    const g = new ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); g.center()
    return g
  }, [])
  const starMat = useMemo(() => new MeshStandardMaterial({ color: '#F4CF67', emissive: '#E8B33A', metalness: 0.6, roughness: 0.3 }), [])
  useEffect(() => { starMat.emissiveIntensity = 0.4 + 1.4 * lamp }, [starMat, lamp])
  const starRef = useRef<Mesh>(null)
  const tmp = useMemo(() => new Color(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, dim = (0.35 + 0.65 * lamp) * 1.6
    if (starRef.current) starRef.current.rotation.y = t * 0.6
    const m = bulbRef.current
    if (!m) return
    for (let i = 0; i < bulbBase.length; i++) m.setColorAt(i, tmp.copy(bulbBase[i]).multiplyScalar((0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2 + i * 1.7))) * dim))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })

  return (
    <group position={[FOUNTAIN.x, 0, FOUNTAIN.z]}>
      <mesh geometry={basin} material={stone} castShadow receiveShadow />
      <mesh rotation-x={-Math.PI / 2} position-y={TREE_FOOT} receiveShadow><circleGeometry args={[2.98, 48]} /><meshStandardMaterial color="#F1F5FB" roughness={0.8} /></mesh>
      <mesh rotation-x={Math.PI / 2} position-y={0.6}><torusGeometry args={[3.15, 0.13, 10, 64]} /><meshStandardMaterial color="#F1F5FB" roughness={0.8} /></mesh>
      <primitive object={tree.group} position-y={TREE_FOOT} />
      <instancedMesh ref={bulbRef} args={[undefined, undefined, bulbs.length]} raycast={noRay}>
        <sphereGeometry args={[0.075, 8, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={baubleRef} args={[undefined, undefined, baubles.length]} castShadow raycast={noRay}>
        <sphereGeometry args={[0.17, 16, 12]} />
        <meshStandardMaterial metalness={0.7} roughness={0.25} />
      </instancedMesh>
      <mesh ref={starRef} geometry={star} material={starMat} position-y={TREE_FOOT + TREE_H + 0.5} />
      <pointLight position-y={4} color="#FFC37A" intensity={lamp * 40} distance={16} decay={2} />
      {presents.map((g, i) => (
        <group key={i} position={g.p} rotation-y={g.ry}>
          <mesh castShadow><boxGeometry args={[g.s, g.s, g.s]} /><meshStandardMaterial color={g.c[0]} roughness={0.6} /></mesh>
          <mesh><boxGeometry args={[g.s * 1.02, g.s * 1.02, g.s * 0.16]} /><meshStandardMaterial color={g.c[1]} roughness={0.4} metalness={0.3} /></mesh>
          <mesh><boxGeometry args={[g.s * 0.16, g.s * 1.02, g.s * 1.02]} /><meshStandardMaterial color={g.c[1]} roughness={0.4} metalness={0.3} /></mesh>
          <mesh position-y={g.s * 0.56}><torusGeometry args={[g.s * 0.14, g.s * 0.05, 8, 16]} /><meshStandardMaterial color={g.c[1]} roughness={0.4} metalness={0.3} /></mesh>
        </group>
      ))}
    </group>
  )
}

// ── snowy shrubs where the hedges and flower beds are ──

/** Firs where the willows stand, and the two snowmen (x, z). */
const FIRS: { at: V3; h: number; r: number; seed: number }[] = [{ at: [-11, 0, 1], h: 7, r: 2, seed: 61 }, { at: [12, 0, -1], h: 7.5, r: 2.1, seed: 67 }]
export const SNOWMEN: [number, number, number][] = [[4.2, 13.4, -0.5], [-4.8, 15.6, 0.6]] // x, z, turn: on the grass either side of the path, well inside the inner gallery's wall (r 18)

/**
 * Is a round thing of radius r at (x, z) clear of everything else on the plaza: the gallery walls, the terrace and
 * its stairs, the central path, the tree's basin, the firs, the snowmen and the lamp posts? Keeps the bushes from
 * growing through a post or a wall.
 */
export function plazaClear(x: number, z: number, r: number, lamps = lampGroups().all) {
  const d = Math.hypot(x, z), pad = r + 0.2
  if (d + pad > 18 && d - pad < 24 && !(z > 0 && Math.abs(Math.atan2(x, z)) < 0.47)) return false // inner gallery (open at the front)
  if (d + pad > 30 && d - pad < 36) return false                                                      // outer gallery
  if (x + pad > TERRACE.x0 && x - pad < TERRACE.x1 && z - pad < TERRACE.z1 && z + pad > TERRACE.z0) return false
  if (Math.abs(x) - pad < STAIRS.x1 && z - pad < STAIRS.z1 && z + pad > STAIRS.z0) return false
  if (Math.abs(x) - pad < 1.7 && z > 9) return false                                                   // the central path
  if (Math.hypot(x - FOUNTAIN.x, z - FOUNTAIN.z) < FOUNTAIN.r + 1.7 + pad) return false               // the basin and its walkway
  if (FIRS.some(f => Math.hypot(x - f.at[0], z - f.at[2]) < f.r + pad)) return false
  if (SNOWMEN.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 0.75 + pad)) return false
  return lamps.every(([lx, , lz]) => Math.hypot(x - lx, z - lz) > 0.25 + pad)
}

/** The garden's shrubs and flower beds, as round bushes: the same places Hedges and Flowers use, minus any that would collide. */
export function shrubSpots() {
  const rnd = seeded(29), out: { p: V3; s: V3 }[] = []
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + Math.PI / 12; if (Math.abs(Math.cos(a)) < 0.3) continue; const [x, , z] = polar(a, 6.1); out.push({ p: [x, 0, 5 + z], s: [0.6, 0.85, 0.6] }) }
  ;[-1, 1].forEach(s => [43, 47.5].forEach(z => out.push({ p: [s * 3, 0, z], s: [0.6, 1.2, 0.6] })))
  const fixed = out.length // the clipped shrubs above stand where the garden's hedges are, by design
  const bed = (cx: number, cz: number, rx: number, rz: number) => {
    const n = Math.max(2, Math.round((rx * rz) / 1.4))
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.8, s = 0.55 + rnd() * 0.35
      out.push({ p: [cx + Math.cos(a) * rx * d, 0, cz + Math.sin(a) * rz * d], s: [s * 1.1, s * 0.75, s * 1.1] })
    }
  }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; if (Math.sin(a) > 0.7 || Math.sin(a) < -0.7) continue; bed(Math.cos(a) * 7.2, 5 + Math.sin(a) * 6.6, 1.5, 1.0) }
  ;[-1, 1].forEach(sd => { bed(sd * 7.5, 11, 3.2, 2); bed(sd * 6.5, -2.4, 3.6, 1.2); bed(sd * 13, 5.5, 2.2, 2.8) })
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; if (Math.sin(a) > 0.97) continue; bed(Math.cos(a) * 40.8, Math.sin(a) * 40.8, 2.2, 0.9) }
  const lamps = lampGroups().all
  return out.filter((b, i) => i < fixed || plazaClear(b.p[0], b.p[2], Math.max(b.s[0], b.s[2]), lamps))
}

function SnowShrubs({ low }: { low: boolean }) {
  const { body, cap, bushes, caps, leaves, leafTex } = useMemo(() => {
    const rnd = seeded(37)
    const body = new SphereGeometry(1, 24, 16), bp = body.attributes.position
    for (let i = 0; i < bp.count; i++) { const v = new Vector3().fromBufferAttribute(bp, i); v.multiplyScalar(0.9 + 0.1 * noise3(v.x * 3, v.y * 3, v.z * 3)); bp.setXYZ(i, v.x, v.y, v.z) }
    body.computeVertexNormals()
    // snow lying on top with a wavy edge; below the edge the surface sinks inside the bush
    const cap = new SphereGeometry(1, 40, 26), cp = cap.attributes.position
    for (let i = 0; i < cp.count; i++) {
      const v = new Vector3().fromBufferAttribute(cp, i).normalize()
      const k = MathUtils.smoothstep(v.y + 0.18 * noise3(v.x * 4, v.z * 4, v.y * 2), 0.42, 0.62)
      v.multiplyScalar(0.7 + k * (0.31 + 0.04 * noise3(v.x * 6, v.y * 6, v.z * 6))); cp.setXYZ(i, v.x, v.y, v.z)
    }
    cap.computeVertexNormals()
    const bushes: { p: V3; s: V3; ry: number }[] = [], caps: typeof bushes = [], leaves: { p: V3; rx: number; ry: number; rz: number; s: V3; c: string }[] = []
    const o = new Object3D(), per = low ? 30 : 80
    for (const { p, s } of shrubSpots()) {
      const c: V3 = [p[0], s[1] * 0.85, p[2]], ry = rnd() * 7
      bushes.push({ p: c, s, ry }); caps.push({ p: c, s: s.map(v => v * 1.02) as V3, ry })
      for (let j = 0; j < per; j++) {
        const n = new Vector3(rnd() * 2 - 1, rnd() * 1.6 - 0.5, rnd() * 2 - 1).normalize()
        const q = new Vector3(n.x * s[0], n.y * s[1], n.z * s[2]).multiplyScalar(0.98).add(new Vector3(...c))
        o.position.copy(q); o.lookAt(q.clone().add(n)); o.rotateZ(rnd() * 7)
        const k = 0.38 + rnd() * 0.18, v = Math.round((0.55 + (n.y + 0.5) * 0.4) * 255)
        leaves.push({ p: q.toArray() as V3, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, s: [k, k, k], c: `rgb(${v},${v},${v})` })
      }
    }
    return { body, cap, bushes, caps, leaves, leafTex: boxLeafTexture() }
  }, [low])
  useEffect(() => () => { body.dispose(); cap.dispose(); leafTex.dispose() }, [body, cap, leafTex])
  // leaf cards keep their lookAt rotation (XYZ order), so they're set here rather than through useInstances' YXZ
  const leafRef = useRef<InstancedMesh>(null)
  useEffect(() => {
    const m = leafRef.current; if (!m) return
    const o = new Object3D(), col = new Color()
    leaves.forEach((l, i) => { o.position.set(...l.p); o.rotation.set(l.rx, l.ry, l.rz, 'XYZ'); o.scale.set(...l.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(l.c)) })
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere()
  }, [leaves])
  const bodyRef = useRef<InstancedMesh>(null), capRef = useRef<InstancedMesh>(null)
  useInstances(bodyRef, bushes); useInstances(capRef, caps)
  return (
    <>
      <instancedMesh ref={bodyRef} args={[body, undefined, bushes.length]} castShadow={!low} receiveShadow raycast={noRay}>
        <meshStandardMaterial color="#10301B" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[undefined, undefined, leaves.length]} castShadow={!low} receiveShadow raycast={noRay}>
        <planeGeometry />
        <meshStandardMaterial map={leafTex} alphaTest={0.5} side={DoubleSide} roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[cap, undefined, caps.length]} receiveShadow raycast={noRay}>
        <meshStandardMaterial color="#F1F5FB" roughness={0.75} />
      </instancedMesh>
    </>
  )
}

// ── the lamps' dressing: wreaths, snow on the caps, strings of lights ──

function LampDressing() {
  const lamp = useLamp()
  const { wreaths, bows, snowCaps, bulbs, bulbBase, wires } = useMemo(() => {
    const g = lampGroups()
    const wreaths: { p: V3; ry: number }[] = [], bows: { p: V3; ry: number; s: V3 }[] = []
    for (const [x, , z] of g.all) {
      // the wreath faces away from the plaza's centre line, so you see it walking the paths
      const ry = Math.atan2(x - FOUNTAIN.x, z - FOUNTAIN.z), nx = Math.sin(ry), nz = Math.cos(ry)
      wreaths.push({ p: [x + nx * 0.08, 1.62, z + nz * 0.08], ry })
      bows.push({ p: [x + nx * 0.14, 1.46, z + nz * 0.14], ry, s: [1.4, 0.7, 0.5] })
    }
    const snowCaps = g.all.map(([x, , z]) => ({ p: [x, 2.67, z] as V3 }))
    const bulbs: { p: V3; c: string }[] = [], bulbBase: Color[] = [], wires: number[] = []
    const cols = ['#FF5A5A', '#FFE7B0', '#7CFF9E', '#FFD27A']
    const drape = (a: V3, b: V3, sag: number) => {
      let prev: Vector3 | null = null
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, p = new Vector3(a[0] + (b[0] - a[0]) * t, 2.2 - Math.sin(Math.PI * t) * sag, a[2] + (b[2] - a[2]) * t)
        if (prev) wires.push(prev.x, prev.y, prev.z, p.x, p.y, p.z)
        if (i % 2 === 1) { const c = cols[(bulbs.length) % 4]; bulbs.push({ p: p.toArray() as V3, c }); bulbBase.push(new Color(c)) }
        prev = p
      }
    }
    const chain = (list: V3[], loop: boolean, maxGap: number) => list.forEach((p, i) => {
      const q = list[(i + 1) % list.length]
      if ((i + 1 < list.length || loop) && Math.hypot(q[0] - p[0], q[2] - p[2]) < maxGap) drape(p, q, 0.45)
    })
    chain(g.fountain, true, 9); chain(g.left, false, 9); chain(g.right, false, 9)
    chain(g.inner, true, 10); chain(g.outer, true, 10)
    for (const z of [15, 25.3]) drape([-2.15, 0, z], [2.15, 0, z], 0.3) // arches across the central path
    return { wreaths, bows, snowCaps, bulbs, bulbBase, wires }
  }, [])
  const wireGeo = useMemo(() => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(wires, 3)); return g }, [wires])
  useEffect(() => () => wireGeo.dispose(), [wireGeo])
  const refs = { wreath: useRef<InstancedMesh>(null), bow: useRef<InstancedMesh>(null), cap: useRef<InstancedMesh>(null), bulb: useRef<InstancedMesh>(null) }
  useInstances(refs.wreath, wreaths); useInstances(refs.bow, bows); useInstances(refs.cap, snowCaps); useInstances(refs.bulb, bulbs)
  const tmp = useMemo(() => new Color(), [])
  useFrame(({ clock }) => {
    const m = refs.bulb.current; if (!m) return
    const t = clock.elapsedTime, dim = (0.3 + 0.7 * lamp) * 1.4
    for (let i = 0; i < bulbBase.length; i++) m.setColorAt(i, tmp.copy(bulbBase[i]).multiplyScalar((0.5 + 0.5 * Math.max(0, Math.sin(t * 1.3 + i * 0.9))) * dim))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  })
  return (
    <group>
      <instancedMesh ref={refs.wreath} args={[undefined, undefined, wreaths.length]} raycast={noRay}>
        <torusGeometry args={[0.17, 0.06, 8, 18]} />
        <meshStandardMaterial color="#1F5A36" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={refs.bow} args={[undefined, undefined, bows.length]} raycast={noRay}>
        <sphereGeometry args={[0.06, 8, 6]} />
        <meshStandardMaterial color="#C3242E" roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={refs.cap} args={[undefined, undefined, snowCaps.length]} raycast={noRay}>
        <coneGeometry args={[0.19, 0.1, 6]} />
        <meshStandardMaterial color="#F1F5FB" roughness={0.75} />
      </instancedMesh>
      <lineSegments geometry={wireGeo} raycast={noRay}><lineBasicMaterial color="#2A2A2A" /></lineSegments>
      <instancedMesh ref={refs.bulb} args={[undefined, undefined, bulbs.length]} raycast={noRay}>
        <sphereGeometry args={[0.055, 8, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

// ── snowmen and falling snow ──

function Snowman({ at, turn }: { at: [number, number]; turn: number }) {
  return (
    <group position={[at[0], 0, at[1]]} rotation-y={turn}>
      {([[0.7, 0.62], [0.5, 1.6], [0.36, 2.3]] as const).map(([r, y]) => (
        <mesh key={y} position-y={y} castShadow receiveShadow><sphereGeometry args={[r, 24, 16]} /><meshStandardMaterial color="#F1F5FB" roughness={0.75} /></mesh>
      ))}
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.12, 2.4, 0.31]}><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial color="#15151A" /></mesh>)}
      {[1.45, 1.65, 1.85].map(y => <mesh key={y} position={[0, y, 0.48]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#15151A" /></mesh>)}
      <mesh position={[0, 2.3, 0.48]} rotation-x={Math.PI / 2}><coneGeometry args={[0.06, 0.32, 10]} /><meshStandardMaterial color="#E8772E" /></mesh>
      <mesh position-y={2.0} rotation-x={Math.PI / 2}><torusGeometry args={[0.32, 0.08, 8, 24]} /><meshStandardMaterial color="#C3242E" roughness={0.6} /></mesh>
      <mesh position-y={2.75} castShadow><cylinderGeometry args={[0.22, 0.24, 0.36, 16]} /><meshStandardMaterial color="#15151A" /></mesh>
      <mesh position-y={2.58}><cylinderGeometry args={[0.36, 0.36, 0.04, 16]} /><meshStandardMaterial color="#15151A" /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.75, 1.75, 0]} rotation-z={-s}><cylinderGeometry args={[0.025, 0.03, 0.9, 6]} /><meshStandardMaterial color="#5B3B26" /></mesh>)}
    </group>
  )
}

/** Snow drifting down over the plaza. Plain points, each falling with a little sway, back to the top when it lands. */
function Snowfall({ low }: { low: boolean }) {
  const n = low ? 1400 : 3500
  const { geo, speed, tex } = useMemo(() => {
    const rnd = seeded(53), pos = new Float32Array(n * 3), speed = new Float32Array(n)
    for (let i = 0; i < n; i++) { pos[i * 3] = (rnd() - 0.5) * 110; pos[i * 3 + 1] = rnd() * 32; pos[i * 3 + 2] = 10 + (rnd() - 0.5) * 110; speed[i] = 0.6 + rnd() * 0.8 }
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
    const tex = canvasTexture(32, 32, g => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32) })
    return { geo, speed, tex }
  }, [n])
  useEffect(() => () => { geo.dispose(); tex.dispose() }, [geo, tex])
  const ref = useRef<Points>(null)
  useFrame(({ clock }, delta) => {
    const p = geo.attributes.position.array as Float32Array, dt = Math.min(delta, 0.05), t = clock.elapsedTime
    for (let i = 0; i < n; i++) {
      p[i * 3 + 1] -= dt * speed[i] * 1.1; p[i * 3] += Math.sin(t * 0.8 + i) * dt * 0.25
      if (p[i * 3 + 1] < 0) p[i * 3 + 1] = 32
    }
    geo.attributes.position.needsUpdate = true
  })
  return (
    <points ref={ref} geometry={geo} frustumCulled={false} raycast={noRay}>
      <pointsMaterial size={0.18} map={tex} transparent depthWrite={false} opacity={0.9} />
    </points>
  )
}

// ── all of it ──

/** Everything December adds to the plaza. `stone` is the fountain's stone, for the basin the tree stands in. */
export function WinterPlaza({ low, stone }: { low: boolean; stone: Material }) {
  const detail = low ? 0.5 : 0.8
  return (
    <>
      <ChristmasTree stone={stone} low={low} />
      <SnowShrubs low={low} />
      <LampDressing />
      {/* firs where the willows stand */}
      {FIRS.map(f => <Fir key={f.seed} {...f} detail={detail} />)}
      {SNOWMEN.map(([x, z, turn]) => <Snowman key={x} at={[x, z]} turn={turn} />)}
      <Snowfall low={low} />
    </>
  )
}
