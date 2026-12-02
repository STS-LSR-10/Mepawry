// components/3d/specialGifts.ts — 3D models of the special (bought) gifts other than Christmas: flowers, keepsakes of
// light and love, New Year things, and ten more for everyone, Thai and from anywhere. `unit` stands each on y = 0.

import {
  BoxGeometry, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Shape, SphereGeometry, TorusGeometry, Vector2, type Material,
} from 'three'
import { canvasTex, gold, mesh, std, tube, unit } from './christmasGifts'
import { butterflyGroup, flat, glass, glaze, lathe, leafShape } from './everydayGifts'

type V3 = [number, number, number]
const glow = (color: string, k = 1.5) => new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.4 })
const stem = (g: Group, from: V3, to: V3, r = 0.012) => g.add(tube([from, [(from[0] + to[0]) / 2 + 0.02, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], to], r, std('#3F7A3A', 0.6)))

// ── flowers ──

function roseHead(color: string) {
  const g = new Group(), m = new MeshPhysicalMaterial({ color, roughness: 0.5, sheen: 1, sheenColor: '#FFFFFF', side: DoubleSide })
  // petals curled round a bud, opening outwards
  for (let i = 0; i < 14; i++) {
    const t = i / 14, r = 0.02 + t * 0.07, a = i * 2.4
    const p = mesh(new SphereGeometry(0.06 + t * 0.03, 12, 8, 0, Math.PI), m, [Math.cos(a) * r * 0.4, 0.02 + (1 - t) * 0.04, Math.sin(a) * r * 0.4], [-Math.PI / 2 + t * 0.9, -a, 0], [1, 1.2, 0.7])
    g.add(p)
  }
  return g
}
function bouquetOf(heads: (i: number) => Group, n: number, wrap: string) {
  const g = new Group()
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = i ? 0.06 + (i % 3) * 0.05 : 0, top: V3 = [Math.cos(a) * r * 1.6, 0.75 + (i % 2) * 0.06 - r * 0.5, Math.sin(a) * r * 1.6]
    stem(g, [Math.cos(a) * 0.02, 0.05, Math.sin(a) * 0.02], top)
    const h = heads(i); h.position.set(...top); h.rotation.set(Math.sin(a) * r * 3, 0, -Math.cos(a) * r * 3); g.add(h)
    if (i % 2) g.add(flat(leafShape(0.14, 0.05), 0.006, std('#3F8A3A', 0.5)).rotateY(a).rotateZ(0.9).translateY(0.5))
  }
  // paper wrap and a ribbon
  g.add(lathe([[0.03, 0.05], [0.18, 0.4], [0.3, 0.62], [0.28, 0.63], [0.16, 0.42], [0.02, 0.07]], new MeshStandardMaterial({ color: wrap, roughness: 0.8, side: DoubleSide }), 32))
  g.add(mesh(new TorusGeometry(0.1, 0.02, 8, 24), std('#C9A15A', 0.4, 0.3), [0, 0.22, 0], [Math.PI / 2, 0, 0]))
  return g
}
const roses = () => unit(bouquetOf(() => roseHead('#B3122A'), 7, '#F4EFE6'))
function sunflowerHead() {
  const g = new Group(), petal = std('#F7C531', 0.6)
  for (let i = 0; i < 18; i++) g.add(flat(leafShape(0.11, 0.035), 0.004, petal, 0).rotateZ((i / 18) * Math.PI * 2).translateY(0.05))
  g.add(mesh(new SphereGeometry(0.06, 16, 10), std('#4A2A14', 0.9), [0, 0, 0.01], undefined, [1, 1, 0.4]))
  const h = new Group(); h.add(g); h.rotation.x = -0.3
  return h
}
const sunflowers = () => unit(bouquetOf(sunflowerHead, 3, '#C9B48A'))
function tulipHead(color: string) {
  const g = new Group(), m = new MeshPhysicalMaterial({ color, roughness: 0.45, sheen: 0.6, side: DoubleSide })
  for (let i = 0; i < 6; i++) g.add(mesh(new SphereGeometry(0.06, 12, 10, 0, Math.PI * 0.6, 0, Math.PI * 0.6), m, [0, 0.0, 0], [0, (i / 6) * Math.PI * 2, 0], [1, 1.6, 1]))
  return g
}
const tulips = () => unit(bouquetOf(() => tulipHead('#F28AB2'), 6, '#E8F0E0'))
function daisyHead() {
  const g = new Group()
  for (let i = 0; i < 14; i++) g.add(flat(leafShape(0.08, 0.02), 0.003, std('#FFFFFF', 0.6), 0).rotateZ((i / 14) * Math.PI * 2).translateY(0.025))
  g.add(mesh(new SphereGeometry(0.03, 12, 8), std('#F2C230', 0.6), [0, 0, 0.01], undefined, [1, 1, 0.5]))
  const h = new Group(); h.add(g); h.rotation.x = -0.5
  return h
}
const daisies = () => unit(bouquetOf(daisyHead, 9, '#B9D6E8'))
const bouquet = () => unit(bouquetOf(i => [roseHead('#F28AB2'), daisyHead(), tulipHead('#F7C531'), roseHead('#FBE7EF')][i % 4], 9, '#F6E1D3'))
function lotus() {
  const g = new Group(), pink = new MeshPhysicalMaterial({ color: '#F7B3C8', roughness: 0.45, sheen: 1, sheenColor: '#FFFFFF', side: DoubleSide })
  g.add(mesh(new CylinderGeometry(0.5, 0.5, 0.02, 40, 1, false, 0.4, Math.PI * 2 - 0.4), std('#3F7A3A', 0.5), [0, 0.01, 0]))
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + ring * 0.4, tilt = 1.1 - ring * 0.35
    g.add(mesh(new SphereGeometry(0.16 - ring * 0.025, 14, 10, 0, Math.PI), pink, [Math.cos(a) * 0.08, 0.12, Math.sin(a) * 0.08], [-tilt, -a + Math.PI / 2, 0], [0.55, 1.4, 0.5]))
  }
  g.add(mesh(new CylinderGeometry(0.06, 0.05, 0.05, 20), std('#E8C24A', 0.5), [0, 0.18, 0]))
  return unit(g)
}

// ── light and love ──

function balloons() {
  const g = new Group(), cols = ['#E8414E', '#F7C531', '#2D8CE0', '#F28AB2', '#59A35E']
  cols.forEach((c, i) => {
    const a = i * 1.3, x = Math.cos(a) * 0.22, z = Math.sin(a) * 0.15, y = 0.85 + (i % 2) * 0.18
    g.add(lathe([[0, -0.2], [0.14, -0.14], [0.19, 0.02], [0.15, 0.17], [0, 0.22]], new MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 1 }), 28).translateX(x).translateY(y).translateZ(z))
    g.add(tube([[x, y - 0.21, z], [x * 0.5 + 0.03, y * 0.5, z * 0.5], [0, 0.05, 0]], 0.003, std('#EDE6DA')))
  })
  g.add(mesh(new CylinderGeometry(0.06, 0.07, 0.06, 16), gold(), [0, 0.03, 0]))
  return unit(g)
}
function rainbow() {
  const g = new Group()
  ;['#F28B82', '#FBBC74', '#FDE37A', '#9BD49A', '#8EC5F0', '#B8A2E8'].forEach((c, i) => g.add(mesh(new TorusGeometry(0.5 - i * 0.05, 0.026, 10, 48, Math.PI), std(c, 0.5), [0, 0.1, 0])))
  const cloud = std('#FFFFFF', 0.95)
  for (const s of [-1, 1]) for (const [dx, dy, r] of [[0, 0, 0.12], [0.1, 0.03, 0.1], [-0.1, 0.02, 0.09], [0.04, 0.1, 0.09]]) g.add(mesh(new SphereGeometry(r, 16, 12), cloud, [s * 0.37 + dx, 0.1 + dy, 0.02]))
  return unit(g)
}
function starShape(r0: number, r1: number) {
  const s = new Shape()
  for (let i = 0; i < 10; i++) { const r = i % 2 ? r1 : r0, a = (i / 10) * Math.PI * 2 + Math.PI / 2; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r) }
  return s
}
function star() {
  const g = new Group(), m = new MeshStandardMaterial({ color: '#F4CF67', emissive: '#E8B33A', emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.25 })
  const s = mesh(new ExtrudeGeometry(starShape(0.4, 0.17), { depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 3 }), m); s.position.y = 0.62; g.add(s)
  g.add(mesh(new CylinderGeometry(0.012, 0.012, 0.25, 8), gold(), [0, 0.12, 0]))
  g.add(mesh(new CylinderGeometry(0.14, 0.16, 0.04, 32), std('#2A2630', 0.4), [0, 0.02, 0]))
  return unit(g)
}
function moon() {
  // a crescent: the outer edge's left side, back along an inner arc
  const s = new Shape(); s.absarc(0, 0, 0.42, Math.PI * 0.32, Math.PI * 1.68, false); s.absarc(0.2, 0, 0.32, Math.PI * 1.43, Math.PI * 0.57, true)
  const g = new Group(), m = new MeshStandardMaterial({ color: '#F6E7A8', emissive: '#E8C25A', emissiveIntensity: 0.7, roughness: 0.6 })
  const c = mesh(new ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 48 }), m); c.position.y = 0.5; c.rotation.z = 0.5; g.add(c)
  const st = mesh(new ExtrudeGeometry(starShape(0.08, 0.035), { depth: 0.02, bevelEnabled: false }), glow('#FFF1C4', 1.2)); st.position.set(0.12, 0.6, 0.04); g.add(st)
  return unit(g)
}
function halo() {
  const g = new Group()
  g.add(mesh(new TorusGeometry(0.34, 0.05, 20, 64), new MeshStandardMaterial({ color: '#F4D47A', emissive: '#F2B640', emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.25 }), [0, 0.8, 0], [1.25, 0, 0]))
  g.add(mesh(new CylinderGeometry(0.01, 0.01, 0.6, 8), glass(), [0, 0.42, 0]))
  g.add(mesh(new CylinderGeometry(0.16, 0.18, 0.06, 32), std('#F4EFE6', 0.3), [0, 0.03, 0]))
  return unit(g)
}
function crown() {
  const g = new Group(), m = new MeshStandardMaterial({ color: '#E2B64C', metalness: 0.95, roughness: 0.2, side: DoubleSide })
  const pts: Vector2[] = []
  g.add(mesh(new CylinderGeometry(0.4, 0.38, 0.18, 48, 1, true), m, [0, 0.09, 0]))
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    g.add(mesh(new ConeGeometry(0.08, 0.3, 4), m, [Math.cos(a) * 0.38, 0.32, Math.sin(a) * 0.38], [0, -a, 0]))
    g.add(mesh(new SphereGeometry(0.035, 12, 8), std('#FFFFFF', 0.1, 0.2), [Math.cos(a) * 0.38, 0.49, Math.sin(a) * 0.38]))
    g.add(mesh(new SphereGeometry(0.04, 12, 8), new MeshPhysicalMaterial({ color: i % 2 ? '#C0161F' : '#1F4E8A', roughness: 0.05, clearcoat: 1 }), [Math.cos(a) * 0.4, 0.09, Math.sin(a) * 0.4], undefined, [1, 1, 0.6]))
  }
  g.add(mesh(new TorusGeometry(0.39, 0.025, 8, 48), m, [0, 0.0, 0], [Math.PI / 2, 0, 0]))
  void pts
  return unit(g)
}
function sparkles() {
  // a jar of fairy lights
  const g = new Group()
  g.add(lathe([[0, 0], [0.28, 0], [0.3, 0.05], [0.3, 0.6], [0.22, 0.68], [0.22, 0.74], [0, 0.74]], glass()))
  g.add(mesh(new CylinderGeometry(0.23, 0.23, 0.08, 32), std('#B08A5A', 0.8), [0, 0.76, 0]))
  const bulbs = new InstancedMesh(new SphereGeometry(0.02, 8, 6), glow('#FFE4A0', 2.5), 60), d = new Object3D()
  for (let i = 0; i < 60; i++) { const t = i / 60, a = t * Math.PI * 14, r = 0.12 + (i % 5) * 0.025; d.position.set(Math.cos(a) * r, 0.08 + t * 0.5, Math.sin(a) * r); d.updateMatrix(); bulbs.setMatrixAt(i, d.matrix) }
  g.add(bulbs)
  return unit(g)
}
function dove() {
  const g = new Group(), feather = std('#FBFAF5', 0.8)
  g.add(mesh(new SphereGeometry(0.18, 24, 16), feather, [0, 0.5, 0], undefined, [1.7, 0.9, 0.9]))
  g.add(mesh(new SphereGeometry(0.11, 20, 14), feather, [0.3, 0.62, 0]))
  g.add(mesh(new ConeGeometry(0.03, 0.08, 8), std('#E8A060', 0.5), [0.42, 0.61, 0], [0, 0, -Math.PI / 2]))
  g.add(mesh(new SphereGeometry(0.015, 8, 6), std('#111', 0.2), [0.36, 0.65, 0.07]))
  const wing = new Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(0.1, 0.35, -0.2, 0.55, -0.35, 0.5); wing.bezierCurveTo(-0.3, 0.3, -0.15, 0.1, 0, 0)
  for (const s of [-1, 1]) { const w = flat(wing, 0.01, feather, 0.01); w.position.set(0.02, 0.56, s * 0.08); w.rotation.x = s * -0.5; g.add(w) }
  const tail = new Shape(); tail.moveTo(0, 0); tail.lineTo(-0.22, 0.08); tail.lineTo(-0.22, -0.08)
  g.add(flat(tail, 0.01, feather, 0.01).translateX(-0.28).translateY(0.5))
  // an olive sprig in its beak
  g.add(tube([[0.42, 0.59, 0], [0.5, 0.55, 0.02], [0.58, 0.52, 0.03]], 0.005, std('#5B6E3A')))
  for (const x of [0.48, 0.54]) g.add(mesh(new SphereGeometry(0.018, 8, 6), std('#6E8A3A'), [x, 0.53, 0.04], undefined, [1.6, 0.8, 0.8]))
  g.add(mesh(new CylinderGeometry(0.01, 0.01, 0.38, 6), std('#C9A15A', 0.4, 0.6), [0, 0.2, 0]))
  g.add(mesh(new CylinderGeometry(0.12, 0.14, 0.03, 24), std('#C9A15A', 0.4, 0.6), [0, 0.015, 0]))
  return unit(g)
}
function heartShape(s: number) {
  const h = new Shape(); h.moveTo(0, -0.35 * s)
  h.bezierCurveTo(-0.55 * s, 0.05 * s, -0.45 * s, 0.5 * s, 0, 0.3 * s); h.bezierCurveTo(0.45 * s, 0.5 * s, 0.55 * s, 0.05 * s, 0, -0.35 * s)
  return h
}
function heart() {
  const g = new Group()
  const m = new MeshPhysicalMaterial({ color: '#F25C8A', emissive: '#E8306A', emissiveIntensity: 0.6, roughness: 0.1, clearcoat: 1, transmission: 0.2, thickness: 0.2 })
  const h = mesh(new ExtrudeGeometry(heartShape(1), { depth: 0.12, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.1, bevelSegments: 8, curveSegments: 32 }), m); h.position.set(0, 0.55, -0.06); g.add(h)
  g.add(mesh(new CylinderGeometry(0.15, 0.18, 0.05, 32), std('#F4EFE6', 0.3), [0, 0.025, 0]))
  return unit(g)
}
function wings() {
  const g = new Group(), feather = new MeshStandardMaterial({ color: '#E4D2B4', emissive: '#FFF4E0', emissiveIntensity: 0.08, roughness: 0.7, side: DoubleSide })
  for (const s of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
    const f = flat(leafShape(0.32 - row * 0.07 - i * 0.02, 0.05), 0.004, feather, 0)
    f.position.set(s * (0.06 + row * 0.04), 0.7 - i * 0.05 - row * 0.03, -row * 0.01)
    f.rotation.z = s * (-0.35 - i * 0.22); f.scale.x = s; g.add(f)
  }
  g.add(mesh(new SphereGeometry(0.03, 10, 8), gold(), [0, 0.68, 0.02]))
  return unit(g)
}
function shootingstar() {
  const g = new Group()
  const s = mesh(new ExtrudeGeometry(starShape(0.18, 0.08), { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), new MeshStandardMaterial({ color: '#F4CF67', emissive: '#E8B33A', emissiveIntensity: 1, metalness: 0.6, roughness: 0.25 }))
  s.position.set(0.3, 0.75, 0); g.add(s)
  ;['#FDE37A', '#F7B5CF', '#8EC5F0'].forEach((c, i) => g.add(tube([[0.25, 0.72 - i * 0.04, 0], [-0.05, 0.5 - i * 0.05, 0], [-0.4, 0.3 - i * 0.05, 0]], 0.025 - i * 0.005, glow(c, 0.8))))
  g.add(mesh(new CylinderGeometry(0.12, 0.14, 0.04, 24), std('#2A2630', 0.4), [0, 0.02, 0]))
  g.add(mesh(new CylinderGeometry(0.008, 0.008, 0.7, 6), gold(), [0.15, 0.37, 0], [0, 0, -0.25]))
  return unit(g)
}
function windchime() {
  const g = new Group(), brass = std('#D4B06A', 0.25, 0.9)
  g.add(mesh(new CylinderGeometry(0.22, 0.22, 0.03, 24), std('#8A5A3A', 0.6), [0, 0.95, 0]))
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, l = 0.3 + (i % 3) * 0.1; g.add(mesh(new CylinderGeometry(0.02, 0.02, l, 12), brass, [Math.cos(a) * 0.15, 0.85 - l / 2, Math.sin(a) * 0.15])); g.add(tube([[Math.cos(a) * 0.15, 0.95, Math.sin(a) * 0.15], [Math.cos(a) * 0.15, 0.85, Math.sin(a) * 0.15]], 0.002, std('#DDD'))) }
  g.add(mesh(new CylinderGeometry(0.06, 0.06, 0.02, 16), std('#8A5A3A'), [0, 0.5, 0]))
  g.add(mesh(new BoxGeometry(0.12, 0.2, 0.005), new MeshStandardMaterial({ color: '#F4EFE6', side: DoubleSide }), [0, 0.3, 0]))
  g.add(tube([[0, 0.95, 0], [0, 1.1, 0]], 0.004, std('#DDD')))
  return unit(g)
}

// ── New Year ──

function fireworks() {
  const g = new Group()
  ;[['#F25C8A', -0.2, 0.75], ['#FDE37A', 0.22, 0.85], ['#8EC5F0', 0, 0.55]].forEach(([c, x, y], k) => {
    const m = glow(c as string, 2)
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.add(tube([[x as number, y as number, 0], [(x as number) + Math.cos(a) * 0.1, (y as number) + Math.sin(a) * 0.1, 0], [(x as number) + Math.cos(a) * 0.2, (y as number) + Math.sin(a) * 0.2 - 0.02, 0]], 0.006, m)); g.add(mesh(new SphereGeometry(0.014, 6, 4), m, [(x as number) + Math.cos(a) * 0.2, (y as number) + Math.sin(a) * 0.2 - 0.02, 0])) }
    void k
  })
  g.add(mesh(new CylinderGeometry(0.06, 0.06, 0.25, 16), std('#C0392F', 0.5), [0, 0.12, 0]))
  return unit(g)
}
function sparklers() {
  const g = new Group()
  for (const [x, r] of [[-0.08, 0.25], [0.08, -0.2]] as const) {
    g.add(mesh(new CylinderGeometry(0.006, 0.006, 0.8, 6), std('#888', 0.4, 0.6), [x, 0.4, 0], [0, 0, r]))
    const top: V3 = [x - Math.sin(r) * 0.4, 0.4 + Math.cos(r) * 0.4, 0]
    const m = glow('#FFE7A0', 3)
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; g.add(tube([top, [top[0] + Math.cos(a) * 0.06, top[1] + Math.sin(a) * 0.06, Math.sin(a * 3) * 0.03], [top[0] + Math.cos(a) * 0.12, top[1] + Math.sin(a) * 0.12 - 0.01, Math.sin(a * 3) * 0.05]], 0.003, m)) }
    g.add(mesh(new SphereGeometry(0.03, 10, 8), m, top))
  }
  return unit(g)
}
function popper() {
  const g = new Group()
  const stripes = canvasTex(128, 64, c => { for (let x = 0; x < 128; x += 16) { c.fillStyle = (x / 16) % 2 ? '#F7C531' : '#2D8CE0'; c.fillRect(x, 0, 16, 64) } })
  g.add(lathe([[0, 0], [0.04, 0], [0.18, 0.5], [0, 0.5]], new MeshStandardMaterial({ map: stripes, roughness: 0.6 }), 24))
  const cols = ['#F25C8A', '#FDE37A', '#8EC5F0', '#9BD49A', '#B8A2E8']
  for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.05 + (i % 7) * 0.03; g.add(mesh(new BoxGeometry(0.03, 0.012, 0.03), std(cols[i % 5], 0.5), [Math.cos(a) * r, 0.55 + (i % 9) * 0.05, Math.sin(a) * r * 0.5], [a, a * 0.5, 0])) }
  for (let i = 0; i < 4; i++) g.add(tube([[0, 0.5, 0], [Math.cos(i) * 0.1, 0.7, 0], [Math.cos(i) * 0.2, 0.85 + i * 0.03, 0.05]], 0.005, std(cols[i], 0.5)))
  const c = new Group(); c.add(g); c.rotation.z = -0.35
  return unit(c)
}
function confetti() {
  const g = new Group(), cols = ['#F25C8A', '#FDE37A', '#8EC5F0', '#9BD49A', '#B8A2E8', '#FBBC74']
  for (let i = 0; i < 90; i++) { const a = i * 2.4, r = (i % 11) * 0.04, y = 0.02 + ((i * 37) % 100) / 100 * 0.9 * (1 - r); g.add(mesh(new BoxGeometry(0.04, 0.008, 0.025), std(cols[i % cols.length], 0.5), [Math.cos(a) * r, y, Math.sin(a) * r * 0.6], [a, a * 2, a * 0.5])) }
  g.add(mesh(new CylinderGeometry(0.3, 0.3, 0.02, 32), std('#F4EFE6', 0.4), [0, 0.0, 0]))
  return unit(g)
}
function kadomatsu() {
  const g = new Group(), bamboo = new MeshPhysicalMaterial({ color: '#6EA34A', roughness: 0.35, clearcoat: 0.6 }), cut = std('#E8DDB0', 0.6)
  for (const [x, z, h] of [[0, 0, 0.95], [-0.1, 0.06, 0.8], [0.1, 0.06, 0.7]] as const) {
    g.add(mesh(new CylinderGeometry(0.06, 0.06, h, 16, 1, false), bamboo, [x, h / 2, z]))
    g.add(mesh(new CylinderGeometry(0.058, 0.058, 0.01, 16), cut, [x, h + 0.01, z], [0.5, 0, 0]))
  }
  g.add(mesh(new CylinderGeometry(0.25, 0.27, 0.3, 24), std('#C9A97A', 0.9), [0, 0.15, 0]))
  for (let i = 0; i < 3; i++) g.add(mesh(new TorusGeometry(0.255, 0.012, 6, 32), std('#5B3B26'), [0, 0.06 + i * 0.1, 0], [Math.PI / 2, 0, 0]))
  for (let i = 0; i < 8; i++) g.add(mesh(new ConeGeometry(0.05, 0.25, 6), std('#2E6A3A', 0.6), [Math.cos(i) * 0.18, 0.38, Math.sin(i) * 0.18], [Math.sin(i) * 0.6, 0, Math.cos(i) * 0.6]))
  for (const x of [-0.12, 0.12]) g.add(mesh(new SphereGeometry(0.035, 10, 8), std('#E8414E', 0.4), [x, 0.33, 0.2]))
  return unit(g)
}
function angpao() {
  const g = new Group()
  const red = canvasTex(128, 192, c => { c.fillStyle = '#C8102E'; c.fillRect(0, 0, 128, 192); c.strokeStyle = '#E8C25A'; c.lineWidth = 4; c.strokeRect(10, 10, 108, 172); c.fillStyle = '#E8C25A'; c.font = 'bold 64px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('福', 64, 106) })
  g.add(mesh(new BoxGeometry(0.5, 0.75, 0.02), [std('#B00E28'), std('#B00E28'), std('#B00E28'), std('#B00E28'), new MeshStandardMaterial({ map: red, roughness: 0.5 }), std('#B00E28')] as unknown as Material, [0, 0.42, 0], [-0.1, 0, 0]))
  g.add(mesh(new BoxGeometry(0.55, 0.04, 0.3), std('#8A6A3A', 0.6), [0, 0.02, 0.05]))
  return unit(g)
}

// ── ten more, for everyone ──

function jasmine() {
  // พวงมาลัย: a garland of jasmine buds strung round, with a rose and a tassel of marigold and ribbon
  const g = new Group(), bud = std('#FBFAF2', 0.6)
  const n = 80, buds = new InstancedMesh(new CapsuleGeometry(0.018, 0.05, 4, 8), bud, n), d = new Object3D()
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, j = i % 4; d.position.set(Math.cos(a) * (0.32 + Math.cos(j) * 0.02), 0.7 + Math.sin(a) * 0.3, Math.sin(j * 1.7) * 0.03); d.rotation.set(j, a, j * 0.7); d.updateMatrix(); buds.setMatrixAt(i, d.matrix) }
  buds.castShadow = true; g.add(buds)
  const rose = new Group()
  for (let i = 0; i < 10; i++) { const t = i / 10, a = i * 2.4; rose.add(mesh(new SphereGeometry(0.04 + t * 0.02, 10, 8, 0, Math.PI), new MeshPhysicalMaterial({ color: '#C0162E', roughness: 0.5, sheen: 1, side: DoubleSide }), [Math.cos(a) * t * 0.03, 0, Math.sin(a) * t * 0.03], [-Math.PI / 2 + t, -a, 0])) }
  rose.position.set(0, 0.38, 0.05); rose.rotation.x = 1.2; g.add(rose)
  for (let i = 0; i < 5; i++) g.add(mesh(new SphereGeometry(0.035, 12, 10), std('#F29A1E', 0.7), [0, 0.32 - i * 0.05, 0.04]))
  for (const s of [-1, 1]) g.add(tube([[0, 0.12, 0.04], [s * 0.04, 0.02, 0.05], [s * 0.06, -0.08, 0.05]], 0.012, std('#2E8A4A', 0.4)))
  return unit(g)
}
function elephant() {
  // a little Thai elephant in a gold-trimmed red saddle cloth
  const g = new Group(), hide = std('#8E8E94', 0.85)
  g.add(mesh(new SphereGeometry(0.3, 28, 20), hide, [0, 0.5, 0], undefined, [1.35, 1, 1]))
  for (const x of [-0.25, 0.25]) for (const z of [-0.14, 0.14]) g.add(mesh(new CylinderGeometry(0.08, 0.09, 0.32, 16), hide, [x, 0.16, z]))
  g.add(mesh(new SphereGeometry(0.2, 24, 18), hide, [0.42, 0.68, 0]))
  g.add(tube([[0.56, 0.66, 0], [0.66, 0.48, 0], [0.64, 0.3, 0], [0.7, 0.24, 0]], 0.045, hide))
  for (const s of [-1, 1]) {
    g.add(mesh(new SphereGeometry(0.17, 20, 14), hide, [0.36, 0.7, s * 0.18], [0, s * 0.3, 0], [0.4, 1, 0.9]))
    g.add(mesh(new SphereGeometry(0.02, 8, 6), std('#111', 0.2), [0.56, 0.75, s * 0.11]))
    g.add(mesh(new ConeGeometry(0.02, 0.14, 8), std('#F6F0E2', 0.3), [0.6, 0.56, s * 0.08], [0, 0, -2.2]))
  }
  const cloth = canvasTex(64, 64, c => { c.fillStyle = '#B3202A'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#E8C25A'; c.lineWidth = 4; c.strokeRect(3, 3, 58, 58); c.fillStyle = '#E8C25A'; c.beginPath(); c.moveTo(32, 14); c.lineTo(46, 32); c.lineTo(32, 50); c.lineTo(18, 32); c.fill() })
  g.add(mesh(new SphereGeometry(0.31, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.32), new MeshStandardMaterial({ map: cloth, roughness: 0.6, side: DoubleSide }), [0, 0.53, 0], undefined, [1.1, 1.05, 1.08]))
  g.add(tube([[-0.4, 0.55, 0], [-0.46, 0.42, 0], [-0.45, 0.32, 0]], 0.012, hide))
  return unit(g, -0.4)
}
function collar() {
  const g = new Group(), leather = std('#8A2D31', 0.55)
  g.add(mesh(new TorusGeometry(0.34, 0.05, 12, 48), leather, [0, 0.4, 0], [0.25, 0, 0], [1, 1, 0.5]))
  g.add(mesh(new BoxGeometry(0.1, 0.08, 0.06), gold(), [0, 0.07, 0.1]))
  g.add(mesh(new TorusGeometry(0.035, 0.01, 8, 16), gold(), [0, 0.03, 0.12]))
  const tag = canvasTex(128, 128, c => { c.fillStyle = '#E2B64C'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#8A6420'; c.beginPath(); c.ellipse(64, 76, 22, 18, 0, 0, 7); c.fill(); for (const [x, y] of [[38, 46], [54, 34], [74, 34], [90, 46]]) { c.beginPath(); c.ellipse(x, y, 8, 10, 0, 0, 7); c.fill() } })
  const t = mesh(new CylinderGeometry(0.12, 0.12, 0.02, 40), [new MeshStandardMaterial({ color: '#E2B64C', metalness: 0.9, roughness: 0.25 }), new MeshStandardMaterial({ map: tag, metalness: 0.8, roughness: 0.3 }), new MeshStandardMaterial({ color: '#E2B64C', metalness: 0.9, roughness: 0.25 })] as unknown as Material, [0, -0.1, 0.14], [Math.PI / 2, 0, 0])
  g.add(t)
  return unit(g)
}
function musicbox() {
  const g = new Group(), wood = std('#7A4A2A', 0.4), inlay = gold()
  g.add(mesh(new BoxGeometry(0.7, 0.32, 0.46), wood, [0, 0.16, 0]))
  g.add(mesh(new BoxGeometry(0.72, 0.02, 0.48), inlay, [0, 0.33, 0]))
  const lid = new Group(); lid.position.set(0, 0.34, -0.23); lid.rotation.x = -1.2
  lid.add(mesh(new BoxGeometry(0.7, 0.04, 0.46), wood, [0, 0.02, 0.23]))
  lid.add(mesh(new BoxGeometry(0.64, 0.005, 0.4), new MeshStandardMaterial({ color: '#C9CED6', metalness: 1, roughness: 0.05 }), [0, -0.003, 0.23])) // the mirror
  g.add(lid)
  g.add(mesh(new BoxGeometry(0.66, 0.01, 0.42), std('#8A1E3A', 1), [0, 0.32, 0])) // velvet
  // a tiny dancer turning on a post: here a paw-shaped charm
  g.add(mesh(new CylinderGeometry(0.008, 0.008, 0.14, 6), inlay, [0, 0.4, 0.05]))
  g.add(mesh(new SphereGeometry(0.05, 14, 10), std('#F6E7D2', 0.4), [0, 0.5, 0.05]))
  for (let i = 0; i < 4; i++) g.add(mesh(new SphereGeometry(0.018, 8, 6), std('#F6E7D2', 0.4), [-0.045 + i * 0.03, 0.56 + (i % 3 ? 0.01 : -0.005), 0.05]))
  g.add(mesh(new CylinderGeometry(0.02, 0.02, 0.1, 8), inlay, [0.38, 0.16, 0], [0, 0, Math.PI / 2]))
  return unit(g, -0.35)
}
function snowglobe() {
  const g = new Group()
  g.add(mesh(new SphereGeometry(0.34, 40, 30), new MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0, transmission: 1, thickness: 0.4, ior: 1.33, transparent: true, opacity: 0.25 }), [0, 0.5, 0]))
  g.add(lathe([[0, 0], [0.3, 0], [0.32, 0.04], [0.28, 0.2], [0.24, 0.22], [0, 0.22]], std('#5A3A26', 0.4)))
  g.add(mesh(new TorusGeometry(0.28, 0.015, 8, 40), gold(), [0, 0.12, 0], [Math.PI / 2, 0, 0]))
  g.add(mesh(new CylinderGeometry(0.25, 0.25, 0.04, 32), std('#F4F7FB', 0.8), [0, 0.24, 0]))
  // a little house and a fir inside, and snow floating
  g.add(mesh(new BoxGeometry(0.14, 0.1, 0.1), std('#C2694A', 0.6), [-0.06, 0.31, 0]))
  g.add(mesh(new ConeGeometry(0.11, 0.08, 4), std('#F4F7FB', 0.6), [-0.06, 0.4, 0], [0, Math.PI / 4, 0]))
  g.add(mesh(new ConeGeometry(0.07, 0.22, 10), std('#1F5A36', 0.7), [0.1, 0.37, 0.02]))
  const flakes = new InstancedMesh(new SphereGeometry(0.008, 6, 4), std('#FFFFFF', 0.5), 50), d = new Object3D()
  for (let i = 0; i < 50; i++) { const a = i * 2.4, r = ((i * 13) % 25) / 100; d.position.set(Math.cos(a) * r, 0.3 + ((i * 7) % 40) / 100, Math.sin(a) * r); d.updateMatrix(); flakes.setMatrixAt(i, d.matrix) }
  g.add(flakes)
  return unit(g)
}
function cranes() {
  // a string of folded paper cranes, and one standing at the foot
  const g = new Group(), cols = ['#F28AB2', '#8EC5F0', '#FDE37A', '#9BD49A', '#B8A2E8', '#FBBC74']
  const crane = (c: string) => {
    const m = new MeshStandardMaterial({ color: c, roughness: 0.75, flatShading: true, side: DoubleSide }), k = new Group()
    k.add(mesh(new ConeGeometry(0.06, 0.12, 4), m, [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.6]))
    for (const s of [-1, 1]) { const w = new Shape(); w.moveTo(0, 0); w.lineTo(-0.04, 0.12); w.lineTo(0.06, 0.02); k.add(flat(w, 0.001, m, 0).rotateX(s * 1.2)) }
    k.add(tube([[0.06, 0, 0], [0.11, 0.06, 0], [0.12, 0.09, 0]], 0.008, m))
    k.add(tube([[-0.06, 0, 0], [-0.12, 0.07, 0]], 0.008, m))
    return k
  }
  for (let i = 0; i < 6; i++) { const c = crane(cols[i]); c.position.set(0, 1.0 - i * 0.13, 0); c.rotation.y = i * 0.9; g.add(c) }
  g.add(tube([[0, 1.1, 0], [0, 0.3, 0]], 0.003, std('#EDE6DA')))
  const big = crane('#E8414E'); big.scale.setScalar(2); big.position.set(0.15, 0.1, 0.05); big.rotation.y = -0.6; g.add(big)
  return unit(g)
}
function bubbletea() {
  const g = new Group()
  g.add(lathe([[0, 0], [0.2, 0], [0.25, 0.7], [0.24, 0.7], [0.19, 0.02], [0, 0.02]], glass()))
  g.add(lathe([[0, 0.02], [0.19, 0.02], [0.235, 0.6], [0, 0.6]], std('#D9B48A', 0.4)))
  const pearls = new InstancedMesh(new SphereGeometry(0.03, 10, 8), new MeshPhysicalMaterial({ color: '#2A1810', roughness: 0.1, clearcoat: 1 }), 34), d = new Object3D()
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.04 + (i % 4) * 0.04; d.position.set(Math.cos(a) * r, 0.05 + (i % 3) * 0.05, Math.sin(a) * r); d.updateMatrix(); pearls.setMatrixAt(i, d.matrix) }
  g.add(pearls)
  g.add(mesh(new SphereGeometry(0.25, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass(), [0, 0.7, 0], undefined, [1, 0.35, 1]))
  g.add(mesh(new CylinderGeometry(0.025, 0.025, 0.7, 12), std('#E8414E', 0.4), [0.06, 0.8, 0], [0, 0, -0.18]))
  return unit(g)
}
function blossom() {
  // a cherry blossom branch in a slim celadon vase
  const g = new Group(), bark = std('#4A3428', 0.8)
  g.add(lathe([[0, 0], [0.12, 0], [0.15, 0.15], [0.1, 0.32], [0.06, 0.38], [0.07, 0.42], [0, 0.42]], glaze('#A9C8B4')))
  g.add(tube([[0, 0.35, 0], [0.05, 0.7, 0], [-0.08, 1.0, 0.02], [-0.02, 1.25, 0]], 0.018, bark))
  g.add(tube([[0.04, 0.65, 0], [0.22, 0.85, 0.02], [0.32, 0.95, 0]], 0.01, bark))
  g.add(tube([[-0.06, 0.95, 0], [-0.25, 1.05, 0.03], [-0.3, 1.15, 0]], 0.008, bark))
  const petal = new MeshStandardMaterial({ color: '#F8C8D8', roughness: 0.6, side: DoubleSide })
  const spots: V3[] = [[0.32, 0.95, 0], [0.22, 0.86, 0.04], [0.12, 0.76, 0.03], [-0.3, 1.15, 0], [-0.2, 1.05, 0.04], [-0.02, 1.25, 0], [-0.07, 1.12, 0.03], [0.04, 0.92, 0.04], [-0.1, 0.98, -0.03], [0.26, 0.9, -0.03]]
  spots.forEach((p, i) => {
    const f = new Group(); f.position.set(...p); f.rotation.set(i, i * 1.3, 0)
    for (let k = 0; k < 5; k++) f.add(mesh(new SphereGeometry(0.025, 8, 6), petal, [Math.cos((k / 5) * Math.PI * 2) * 0.025, 0, Math.sin((k / 5) * Math.PI * 2) * 0.025], undefined, [1, 0.3, 1]))
    f.add(mesh(new SphereGeometry(0.008, 6, 4), std('#C2305A'), [0, 0.008, 0]))
    g.add(f)
  })
  return unit(g)
}
function skylantern() {
  // a paper wish lantern, lit from inside
  const g = new Group(), paper = new MeshStandardMaterial({ color: '#FFE2B0', emissive: '#FFB45A', emissiveIntensity: 1.1, roughness: 0.8, side: DoubleSide, transparent: true, opacity: 0.92 })
  g.add(lathe([[0.2, 0.0], [0.26, 0.2], [0.3, 0.5], [0.28, 0.72], [0.2, 0.85], [0, 0.88]], paper, 6))
  g.add(mesh(new TorusGeometry(0.2, 0.008, 6, 6), std('#8A6A3A'), [0, 0, 0], [Math.PI / 2, 0, 0]))
  g.add(mesh(new SphereGeometry(0.05, 10, 8), glow('#FFC060', 3), [0, 0.06, 0]))
  return unit(g)
}
function trophy() {
  const g = new Group(), metal = new MeshStandardMaterial({ color: '#E2B64C', metalness: 0.95, roughness: 0.18, side: DoubleSide })
  g.add(lathe([[0, 0.45], [0.06, 0.45], [0.06, 0.5], [0.22, 0.62], [0.28, 0.9], [0.27, 0.9], [0.2, 0.64], [0, 0.6]], metal))
  for (const s of [-1, 1]) g.add(mesh(new TorusGeometry(0.1, 0.018, 8, 20, Math.PI), metal, [s * 0.28, 0.76, 0], [0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]))
  g.add(mesh(new CylinderGeometry(0.04, 0.06, 0.2, 16), metal, [0, 0.36, 0]))
  g.add(mesh(new BoxGeometry(0.4, 0.26, 0.3), std('#2A1E17', 0.35), [0, 0.13, 0]))
  const plate = canvasTex(128, 64, c => { c.fillStyle = '#E2B64C'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#5A4010'; c.font = 'bold 18px Georgia'; c.textAlign = 'center'; c.fillText('BEST', 64, 28); c.fillText('FRIEND', 64, 50) })
  g.add(mesh(new BoxGeometry(0.26, 0.13, 0.005), new MeshStandardMaterial({ map: plate, metalness: 0.7, roughness: 0.3 }), [0, 0.13, 0.153]))
  const p = new Group(); p.position.set(0, 0.76, 0.24)
  p.add(mesh(new SphereGeometry(0.05, 12, 10), metal, [0, 0, 0], undefined, [1.1, 0.9, 0.4]))
  for (const [x, y] of [[-0.06, 0.05], [-0.02, 0.08], [0.02, 0.08], [0.06, 0.05]]) p.add(mesh(new SphereGeometry(0.02, 8, 6), metal, [x, y, 0], undefined, [1, 1.2, 0.4]))
  g.add(p)
  return unit(g)
}

export const SPECIAL_MODELS: Record<string, () => Group> = {
  roses, sunflowers, tulips, bouquet, daisies, lotus, balloons, rainbow, star, moon, halo, crown, sparkles, dove, heart, wings, shootingstar, windchime,
  fireworks, sparklers, popper, confetti, kadomatsu, angpao,
  jasmine, elephant, collar, musicbox, snowglobe, cranes, bubbletea, blossom, skylantern, trophy,
}
void Color; void LatheGeometry; void CapsuleGeometry
