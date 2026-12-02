// components/3d/everydayGifts.ts — 3D models of the free gifts (snacks, toys, keepsakes) for the shrine.
// Built from simple turned, extruded and swept shapes with real-looking materials; `unit` stands each one on y = 0,
// 1 unit tall, facing the viewer (+z). GiftModels.tsx places and sizes them.

import {
  BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, LatheGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, Shape, SphereGeometry, TorusGeometry, Vector2, type Material,
} from 'three'
import { canvasTex, gold, mesh, std, tube, unit } from './christmasGifts'

type P = [number, number]
export const lathe = (pts: P[], mat: Material, seg = 40) => mesh(new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg), mat)
const glass = () => new MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transmission: 0.9, thickness: 0.05, ior: 1.45, transparent: true, opacity: 0.35, side: DoubleSide })
const glaze = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, side: DoubleSide })
const leafShape = (l: number, w: number) => { const s = new Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w, l * 0.5, 0, l); s.quadraticCurveTo(-w, l * 0.5, 0, 0); return s }
const flat = (shape: Shape, depth: number, mat: Material, bevel = 0.01) => mesh(new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 16 }), mat)
/** A few kibble-sized lumps. */
function scatter(g: Group, n: number, r: number, y: number, size: number, mats: Material[], seed = 1) {
  let s = seed
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r; g.add(mesh(new IcosahedronGeometry(size * (0.8 + rnd() * 0.4), 1), mats[i % mats.length], [Math.cos(a) * d, y + rnd() * size, Math.sin(a) * d], [rnd() * 3, rnd() * 3, 0])) }
}

// ── snacks ──

function treat() {
  const g = new Group(), m = std('#E8D3AC', 0.75)
  g.add(mesh(new CylinderGeometry(0.11, 0.11, 0.9, 20), m, [0, 0.16, 0], [0, 0, Math.PI / 2]))
  for (const x of [-0.45, 0.45]) for (const z of [-0.1, 0.1]) g.add(mesh(new SphereGeometry(0.15, 20, 14), m, [x, 0.16, z]))
  return unit(g, -0.3)
}
function bowl() {
  const g = new Group()
  g.add(lathe([[0, 0], [0.3, 0], [0.42, 0.04], [0.5, 0.28], [0.47, 0.3], [0.38, 0.08], [0, 0.07]], new MeshStandardMaterial({ color: '#E2E6EC', roughness: 0.32, metalness: 0.55, side: DoubleSide }), 48))
  scatter(g, 70, 0.36, 0.14, 0.05, [std('#9A5E32', 0.8), std('#B8783E', 0.8), std('#7E4A26', 0.8)])
  const c = new Group(); c.add(g); c.rotation.x = 0.45 // tipped a little so you see the kibble
  return unit(c)
}
function fishBody(color: string, belly: string, glossy = false) {
  const g = new Group(), m = glossy ? new MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1 }) : std(color, 0.35, 0.4)
  g.add(mesh(new SphereGeometry(0.25, 24, 16), m, [0, 0.2, 0], undefined, [2, 0.8, 0.45]))
  g.add(mesh(new SphereGeometry(0.22, 20, 12), std(belly, 0.4), [0.02, 0.16, 0], undefined, [1.8, 0.5, 0.42]))
  const tail = new Shape(); tail.moveTo(0, 0); tail.lineTo(-0.22, 0.16); tail.quadraticCurveTo(-0.17, 0, -0.22, -0.16); tail.lineTo(0, 0)
  g.add(flat(tail, 0.02, m, 0.005).translateX(-0.46).translateY(0.2))
  g.add(mesh(new SphereGeometry(0.03, 10, 8), std('#111', 0.2), [0.36, 0.25, 0.1]))
  return g
}
const fish = () => unit(fishBody('#AEB8C2', '#E9EEF2'))
const sweetfish = () => unit(fishBody('#A8571F', '#C77A35', true)) // ปลาหวาน: glazed, caramel brown
function cheese() {
  const s = new Shape(); s.moveTo(0, 0); s.lineTo(0.7, 0); s.lineTo(0, 0.42); s.lineTo(0, 0)
  const g = new Group(), m = std('#F2C14E', 0.55)
  const w = flat(s, 0.4, m, 0.015); w.rotation.x = -Math.PI / 2; g.add(w)
  const hole = std('#D9A12E', 0.6)
  for (const [x, y, z, r] of [[0.15, 0.2, 0.41, 0.05], [0.3, 0.1, 0.41, 0.035], [0.08, 0.32, 0.2, 0.04]] as const) g.add(mesh(new SphereGeometry(r, 12, 10), hole, [x, y, z], undefined, [1, 1, 0.3]))
  return unit(g, -0.5)
}
function cookie() {
  const g = new Group()
  const top = canvasTex(128, 128, c => { c.fillStyle = '#C98B4A'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${120 + Math.random() * 60},${70 + Math.random() * 40},30,.4)`; c.fillRect(Math.random() * 128, Math.random() * 128, 2, 2) } })
  g.add(mesh(new CylinderGeometry(0.45, 0.43, 0.09, 40), new MeshStandardMaterial({ map: top, roughness: 0.9 }), [0, 0.045, 0]))
  scatter(g, 12, 0.36, 0.08, 0.045, [std('#3B2214', 0.5)], 3)
  const c = new Group(); c.add(g); c.rotation.x = 0.9 // tipped up towards you
  return unit(c)
}
function carrot() {
  const g = new Group()
  const body = lathe([[0, 0], [0.04, 0.06], [0.09, 0.4], [0.12, 0.75], [0.11, 0.82], [0, 0.84]], std('#EE7A26', 0.6), 24)
  g.add(body)
  for (let i = 0; i < 5; i++) g.add(mesh(new ConeGeometry(0.03, 0.4, 6), std('#4F8F3A', 0.6), [Math.sin(i) * 0.04, 1.0, Math.cos(i) * 0.04], [Math.sin(i * 1.7) * 0.4, 0, Math.cos(i * 1.3) * 0.4]))
  const c = new Group(); c.add(g); c.rotation.z = -1.1
  return unit(c)
}
function milk() {
  const g = new Group()
  g.add(lathe([[0, 0], [0.22, 0], [0.24, 0.02], [0.26, 0.7], [0.25, 0.7], [0.23, 0.04], [0, 0.04]], glass()))
  g.add(lathe([[0, 0.04], [0.225, 0.04], [0.24, 0.55], [0, 0.55]], std('#FBFAF5', 0.35)))
  return unit(g)
}
function cupcake() {
  const g = new Group()
  const wrap = canvasTex(256, 64, c => { for (let x = 0; x < 256; x += 16) { c.fillStyle = x % 32 ? '#F28AB2' : '#F7B5CF'; c.fillRect(x, 0, 16, 64) } }, [1, 1])
  g.add(lathe([[0, 0], [0.24, 0], [0.32, 0.36], [0, 0.36]], new MeshStandardMaterial({ map: wrap, roughness: 0.7 }), 32))
  g.add(mesh(new SphereGeometry(0.33, 24, 16), std('#C98B4A', 0.8), [0, 0.38, 0], undefined, [1, 0.45, 1]))
  const icing = std('#FFF1F5', 0.5)
  ;[[0.3, 0.48], [0.23, 0.58], [0.15, 0.67], [0.07, 0.74]].forEach(([r, y]) => g.add(mesh(new TorusGeometry(r, 0.07, 12, 32), icing, [0, y, 0], [Math.PI / 2, 0, 0])))
  g.add(mesh(new SphereGeometry(0.07, 16, 12), new MeshPhysicalMaterial({ color: '#C0161F', roughness: 0.2, clearcoat: 1 }), [0, 0.84, 0]))
  scatter(g, 18, 0.25, 0.55, 0.018, [std('#7FC6F0'), std('#F7DE7A'), std('#9EE58C')], 5)
  return unit(g)
}
function icecream() {
  const g = new Group()
  const waffle = canvasTex(64, 64, c => { c.fillStyle = '#D9A15E'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#B07A3A'; c.lineWidth = 3; for (let i = -64; i < 128; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 64); c.stroke(); c.beginPath(); c.moveTo(i + 64, 0); c.lineTo(i, 64); c.stroke() } }, [4, 2])
  g.add(lathe([[0, 0], [0.2, 0.62], [0, 0.62]], new MeshStandardMaterial({ map: waffle, roughness: 0.8 }), 24))
  g.add(mesh(new SphereGeometry(0.22, 24, 16), std('#FBE7C6', 0.6), [0, 0.7, 0]))
  g.add(mesh(new SphereGeometry(0.19, 24, 16), std('#F4B6C8', 0.6), [0.02, 0.9, 0]))
  return unit(g)
}
function apple() {
  const g = new Group()
  const pts: P[] = Array.from({ length: 17 }, (_, i) => { const t = i / 16, a = -Math.PI / 2 + t * Math.PI; return [Math.cos(a) * 0.35 * (1 - 0.15 * Math.sin(t * Math.PI * 2) ** 2) + 0.0001, 0.28 + Math.sin(a) * 0.28 - (t > 0.9 ? (t - 0.9) * 0.6 : 0)] })
  pts[0] = [0, 0.04]; pts[16] = [0, 0.5]
  g.add(lathe(pts, new MeshPhysicalMaterial({ color: '#C21F2A', roughness: 0.3, clearcoat: 0.6 }), 48))
  g.add(mesh(new CylinderGeometry(0.015, 0.02, 0.16, 6), std('#5B3B26'), [0.02, 0.58, 0], [0, 0, -0.2]))
  const lf = flat(leafShape(0.18, 0.07), 0.01, std('#4F8F3A', 0.5)); lf.position.set(0.04, 0.6, 0); lf.rotation.z = -1.0; g.add(lf)
  return unit(g)
}
function strawberry() {
  const g = new Group(), red = new MeshPhysicalMaterial({ color: '#D1202E', roughness: 0.3, clearcoat: 0.8 })
  g.add(lathe([[0, 0], [0.12, 0.08], [0.24, 0.3], [0.26, 0.45], [0.18, 0.55], [0, 0.56]], red, 28))
  const seed = std('#F2D16B', 0.4)
  const prof: P[] = [[0, 0], [0.12, 0.08], [0.24, 0.3], [0.26, 0.45], [0.18, 0.55]]
  const radiusAt = (y: number) => { for (let k = 1; k < prof.length; k++) if (y <= prof[k][1]) { const [r0, y0] = prof[k - 1], [r1, y1] = prof[k]; return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0) } return 0.18 }
  for (let i = 0; i < 46; i++) { const t = 0.06 + (i / 46) * 0.44, a = i * 2.4, r = radiusAt(t) - 0.004; g.add(mesh(new SphereGeometry(0.011, 6, 4), seed, [Math.cos(a) * r, t, Math.sin(a) * r], undefined, [1, 1.4, 1])) }
  for (let i = 0; i < 6; i++) { const sep = new Group(); sep.position.y = 0.55; sep.rotation.y = (i / 6) * Math.PI * 2; const l = flat(leafShape(0.14, 0.05), 0.008, std('#3F8A3A', 0.6)); l.rotation.z = -1.35; sep.add(l); g.add(sep) }
  g.add(mesh(new CylinderGeometry(0.012, 0.015, 0.1, 6), std('#3F8A3A', 0.6), [0, 0.6, 0]))
  return unit(g)
}
function chicken() {
  const g = new Group()
  g.add(mesh(new SphereGeometry(0.28, 24, 18), new MeshPhysicalMaterial({ color: '#B9682C', roughness: 0.45, clearcoat: 0.5 }), [0, 0.28, 0], undefined, [1, 1.2, 1]))
  g.add(mesh(new CylinderGeometry(0.05, 0.06, 0.4, 12), std('#F4EFE6', 0.5), [0, 0.75, 0]))
  for (const x of [-0.05, 0.05]) g.add(mesh(new SphereGeometry(0.06, 12, 10), std('#F4EFE6', 0.5), [x, 0.97, 0]))
  const c = new Group(); c.add(g); c.rotation.z = -0.9
  return unit(c)
}
function egg() {
  const g = new Group()
  // a boiled egg standing in a little egg cup
  g.add(mesh(new SphereGeometry(0.2, 32, 24), std('#FBF3E6', 0.45), [0, 0.42, 0], undefined, [1, 1.32, 1]))
  g.add(lathe([[0, 0], [0.16, 0], [0.17, 0.03], [0.07, 0.08], [0.08, 0.16], [0.2, 0.3], [0.19, 0.31], [0, 0.2]], glaze('#9BC7E8'), 40))
  return unit(g)
}
function sushi() {
  const g = new Group()
  for (const x of [-0.28, 0.28]) {
    g.add(mesh(new CapsuleGeometry(0.11, 0.26, 6, 12), std('#FBFAF5', 0.9), [x, 0.12, 0], [0, 0, Math.PI / 2], [1, 1, 1.3]))
    g.add(mesh(new BoxGeometry(0.5, 0.06, 0.3), new MeshPhysicalMaterial({ color: x < 0 ? '#F08A5C' : '#D23A3A', roughness: 0.3, clearcoat: 0.8 }), [x, 0.26, 0], [0, 0, 0.05]))
  }
  g.add(mesh(new BoxGeometry(1.2, 0.04, 0.5), std('#2A1E17', 0.5), [0, -0.02, 0]))
  return unit(g, -0.3)
}
function pancakes() {
  const g = new Group(), cake = std('#D9984E', 0.7)
  for (let i = 0; i < 4; i++) g.add(mesh(new CylinderGeometry(0.42, 0.4, 0.08, 40), cake, [0, 0.06 + i * 0.085, 0]))
  g.add(mesh(new CylinderGeometry(0.4, 0.42, 0.03, 40), new MeshPhysicalMaterial({ color: '#8A4A16', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), [0, 0.42, 0]))
  g.add(mesh(new BoxGeometry(0.14, 0.06, 0.14), std('#FBE6A0', 0.4), [0, 0.46, 0], [0, 0.4, 0]))
  g.add(mesh(new CylinderGeometry(0.52, 0.48, 0.03, 40), std('#F4EFE6', 0.3), [0, 0.01, 0]))
  return unit(g)
}
function banana() {
  const g = new Group(), peel = std('#F5D33A', 0.5)
  const pts: [number, number, number][] = Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = -0.9 + t * 1.8; return [Math.sin(a) * 0.5, 0.5 - Math.cos(a) * 0.5 + 0.1, 0] })
  g.add(tube(pts, 0.09, peel))
  g.add(mesh(new CylinderGeometry(0.03, 0.035, 0.1, 8), std('#5A4020', 0.7), [pts[8][0] + 0.03, pts[8][1] + 0.03, 0], [0, 0, -0.9]))
  return unit(g)
}
function watermelon() {
  const s = new Shape(); s.moveTo(-0.5, 0); s.absarc(0, 0, 0.5, Math.PI, 0, true); s.lineTo(-0.5, 0)
  const g = new Group()
  const flesh = canvasTex(128, 64, c => { c.fillStyle = '#E8414E'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#2A1A14'; for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(10 + Math.random() * 108, 10 + Math.random() * 30, 2, 4, 0, 0, 7); c.fill() } })
  const slice = flat(s, 0.12, new MeshStandardMaterial({ map: flesh, roughness: 0.6 }), 0.01); slice.rotation.x = Math.PI; slice.position.set(0, 0.5, 0.06)
  g.add(slice)
  const rind = new Shape(); rind.absarc(0, 0, 0.52, Math.PI, 0, true); rind.absarc(0, 0, 0.47, 0, Math.PI, false)
  const r = flat(rind, 0.13, std('#3E8A3A', 0.5), 0.008); r.rotation.x = Math.PI; r.position.set(0, 0.5, 0.065); g.add(r)
  return unit(g, -0.2)
}
function honey() {
  const g = new Group(), pot = glaze('#E8A93A')
  g.add(lathe([[0, 0], [0.22, 0], [0.3, 0.12], [0.3, 0.35], [0.22, 0.48], [0.2, 0.52], [0.2, 0.55], [0, 0.55]], pot))
  g.add(mesh(new CylinderGeometry(0.24, 0.24, 0.03, 32), std('#B07A3A', 0.8), [0, 0.56, 0]))
  g.add(mesh(new CylinderGeometry(0.02, 0.02, 0.5, 8), std('#C08A50', 0.7), [0.1, 0.72, 0], [0, 0, -0.35]))
  for (let i = 0; i < 4; i++) g.add(mesh(new TorusGeometry(0.035, 0.012, 6, 16), std('#C08A50', 0.7), [0.18 + i * 0.012, 0.95 + i * 0.025, 0], [Math.PI / 2, 0, -0.35]))
  g.add(mesh(new TorusGeometry(0.2, 0.025, 8, 32), new MeshPhysicalMaterial({ color: '#F3B12C', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }), [0, 0.5, 0], [Math.PI / 2, 0, 0]))
  return unit(g)
}
function cake() {
  const g = new Group(), sponge = std('#FBF1E4', 0.6), berry = new MeshPhysicalMaterial({ color: '#D1202E', roughness: 0.25, clearcoat: 1 })
  g.add(mesh(new CylinderGeometry(0.42, 0.42, 0.32, 48), sponge, [0, 0.16, 0]))
  g.add(mesh(new CylinderGeometry(0.43, 0.43, 0.05, 48), std('#F4B6C8', 0.5), [0, 0.32, 0]))
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.add(mesh(new SphereGeometry(0.045, 10, 8), std('#FFF6F8', 0.5), [Math.cos(a) * 0.38, 0.36, Math.sin(a) * 0.38])) }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; g.add(mesh(new SphereGeometry(0.05, 12, 10), berry, [Math.cos(a) * 0.22, 0.38, Math.sin(a) * 0.22])) }
  for (const [x, c] of [[-0.08, '#7FB8F0'], [0.08, '#F7DE7A']] as const) {
    g.add(mesh(new CylinderGeometry(0.018, 0.018, 0.2, 10), std(c, 0.4), [x, 0.47, 0.05]))
    g.add(mesh(new SphereGeometry(0.025, 10, 8), new MeshStandardMaterial({ color: '#FFD36B', emissive: '#FFB040', emissiveIntensity: 2 }), [x, 0.6, 0.05], undefined, [0.7, 1.3, 0.7]))
  }
  g.add(mesh(new CylinderGeometry(0.5, 0.5, 0.025, 48), std('#E8E2D6', 0.3, 0.3), [0, 0.01, 0]))
  return unit(g)
}
function sausage() {
  const g = new Group()
  g.add(mesh(new CapsuleGeometry(0.15, 0.6, 8, 16), std('#E9B873', 0.8), [0, 0.15, 0], [0, 0, Math.PI / 2], [1, 1, 1.2]))
  g.add(mesh(new CapsuleGeometry(0.09, 0.7, 8, 16), new MeshPhysicalMaterial({ color: '#A8412A', roughness: 0.35, clearcoat: 0.6 }), [0, 0.27, 0], [0, 0, Math.PI / 2]))
  g.add(tube([[-0.3, 0.37, 0], [-0.15, 0.39, 0.02], [0, 0.36, -0.01], [0.15, 0.39, 0.02], [0.3, 0.37, 0]], 0.02, std('#E8B82E', 0.4)))
  return unit(g, -0.3)
}

// ── toys ──

function ball() {
  const g = new Group()
  g.add(mesh(new SphereGeometry(0.4, 32, 24), std('#D7E84A', 0.95), [0, 0.4, 0]))
  const pts: [number, number, number][] = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [Math.cos(a) * 0.402, 0.4 + Math.sin(2 * a) * 0.16, Math.sin(a) * 0.402 * Math.cos(Math.sin(2 * a) * 0.42)] })
  g.add(tube(pts, 0.018, std('#F7F7F0', 0.8)))
  return unit(g)
}
function teddy() {
  const g = new Group(), fur = std('#B07A4A', 0.95), light = std('#E2C49A', 0.95), dark = std('#2A1A12', 0.3)
  g.add(mesh(new SphereGeometry(0.32, 24, 18), fur, [0, 0.36, 0], undefined, [1, 1.1, 0.9]))
  g.add(mesh(new SphereGeometry(0.2, 20, 14), light, [0, 0.33, 0.18], undefined, [1, 1.1, 0.6]))
  g.add(mesh(new SphereGeometry(0.26, 24, 18), fur, [0, 0.86, 0]))
  g.add(mesh(new SphereGeometry(0.1, 16, 12), light, [0, 0.82, 0.22], undefined, [1.2, 0.9, 0.8]))
  g.add(mesh(new SphereGeometry(0.035, 10, 8), dark, [0, 0.86, 0.31]))
  for (const s of [-1, 1]) {
    g.add(mesh(new SphereGeometry(0.09, 16, 12), fur, [s * 0.2, 1.06, 0]))
    g.add(mesh(new SphereGeometry(0.05, 12, 10), light, [s * 0.2, 1.06, 0.05]))
    g.add(mesh(new SphereGeometry(0.03, 10, 8), dark, [s * 0.09, 0.93, 0.22]))
    g.add(mesh(new CapsuleGeometry(0.08, 0.2, 6, 12), fur, [s * 0.33, 0.5, 0.05], [0.4, 0, s * 0.7]))
    g.add(mesh(new CapsuleGeometry(0.1, 0.16, 6, 12), fur, [s * 0.17, 0.1, 0.2], [Math.PI / 2 - 0.2, 0, 0]))
    g.add(mesh(CircleGeometryHack(0.07), light, [s * 0.17, 0.1, 0.36]))
  }
  g.add(mesh(new TorusGeometry(0.17, 0.03, 8, 24), std('#C0392F', 0.6), [0, 0.64, 0.04], [Math.PI / 2 - 0.2, 0, 0]))
  return unit(g)
}
// a flat round pad (paw soles): a squashed sphere reads better than a disc in the light
function CircleGeometryHack(r: number) { return new SphereGeometry(r, 14, 10).scale(1, 1, 0.25) }
function yarn() {
  const g = new Group(), wool = std('#E57A9A', 0.95)
  g.add(mesh(new SphereGeometry(0.36, 24, 18), wool, [0, 0.36, 0]))
  for (let i = 0; i < 14; i++) g.add(mesh(new TorusGeometry(0.365, 0.012, 6, 48), std('#D9688A', 0.95), [0, 0.36, 0], [i * 0.45, i * 0.9, 0]))
  g.add(tube([[0.3, 0.2, 0.2], [0.5, 0.05, 0.3], [0.7, 0.02, 0.1]], 0.012, wool))
  return unit(g)
}
function mouse() {
  const g = new Group(), felt = std('#9EA3AA', 0.95)
  g.add(mesh(new SphereGeometry(0.25, 24, 16), felt, [0, 0.2, 0], undefined, [1.5, 0.85, 1]))
  for (const s of [-1, 1]) { g.add(mesh(new SphereGeometry(0.09, 14, 10), std('#F2B6C4', 0.8), [0.25, 0.37, s * 0.1], undefined, [0.4, 1, 1])); g.add(mesh(new SphereGeometry(0.02, 8, 6), std('#111', 0.2), [0.33, 0.27, s * 0.07])) }
  g.add(mesh(new SphereGeometry(0.03, 8, 6), std('#F2B6C4'), [0.38, 0.2, 0]))
  g.add(tube([[-0.36, 0.18, 0], [-0.55, 0.12, 0.08], [-0.7, 0.2, 0.1], [-0.8, 0.3, 0]], 0.015, std('#C0C4CA', 0.8)))
  return unit(g, -0.4)
}
function duck() {
  const g = new Group(), rubber = new MeshPhysicalMaterial({ color: '#F7CE2E', roughness: 0.25, clearcoat: 1 })
  g.add(mesh(new SphereGeometry(0.34, 24, 18), rubber, [0, 0.28, 0], undefined, [1.25, 0.85, 1]))
  g.add(mesh(new SphereGeometry(0.22, 24, 18), rubber, [0.22, 0.66, 0]))
  g.add(mesh(new SphereGeometry(0.1, 16, 12), new MeshPhysicalMaterial({ color: '#F0782C', roughness: 0.3, clearcoat: 1 }), [0.44, 0.62, 0], undefined, [1.3, 0.5, 1]))
  for (const s of [-1, 1]) g.add(mesh(new SphereGeometry(0.035, 10, 8), std('#111', 0.1), [0.34, 0.74, s * 0.12]))
  g.add(mesh(new ConeGeometry(0.1, 0.2, 12), rubber, [-0.42, 0.42, 0], [0, 0, 0.9]))
  return unit(g, -0.5)
}
function frisbee() {
  const g = new Group()
  g.add(lathe([[0, 0.08], [0.4, 0.07], [0.48, 0.04], [0.5, 0], [0.46, 0.0], [0.42, 0.05], [0, 0.06]], new MeshPhysicalMaterial({ color: '#2D8CE0', roughness: 0.3, clearcoat: 1, side: DoubleSide }), 48))
  g.add(mesh(new TorusGeometry(0.3, 0.008, 6, 48), std('#FFFFFF', 0.4), [0, 0.085, 0], [Math.PI / 2, 0, 0]))
  const c = new Group(); c.add(g); c.rotation.x = 1.0
  return unit(c)
}
function feather() {
  const g = new Group()
  g.add(mesh(new CylinderGeometry(0.015, 0.015, 0.8, 8), std('#C9A15A', 0.5), [0, 0.4, 0]))
  g.add(tube([[0, 0.8, 0], [0.1, 0.95, 0], [0.2, 1.0, 0]], 0.006, std('#888')))
  const cols = ['#E8414E', '#2D8CE0', '#F7C531']
  for (let i = 0; i < 3; i++) { const f = flat(leafShape(0.32, 0.06), 0.005, std(cols[i], 0.8), 0); f.position.set(0.2, 0.98, 0); f.rotation.z = -1.4 + i * 0.5; g.add(f) }
  return unit(g)
}
function kite() {
  const s = new Shape(); s.moveTo(0, 0.6); s.lineTo(0.32, 0.15); s.lineTo(0, -0.5); s.lineTo(-0.32, 0.15); s.lineTo(0, 0.6)
  const g = new Group()
  const sail = canvasTex(128, 128, c => { c.fillStyle = '#E8414E'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#F7C531'; c.fillRect(64, 0, 64, 64); c.fillStyle = '#2D8CE0'; c.fillRect(0, 64, 64, 64); c.fillStyle = '#59A35E'; c.fillRect(64, 64, 64, 64) })
  const k = mesh(new ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }), new MeshStandardMaterial({ map: sail, roughness: 0.7, side: DoubleSide })); k.position.y = 0.6; g.add(k)
  sail.repeat.set(1.6, 0.9); sail.offset.set(0.5, 0.45)
  g.add(tube([[0, 0.1, 0.01], [0.15, -0.15, 0.02], [-0.05, -0.4, 0.02], [0.1, -0.6, 0.02]], 0.006, std('#F4EFE6')))
  for (const [x, y] of [[0.14, -0.13], [-0.02, -0.36], [0.08, -0.55]]) g.add(mesh(new SphereGeometry(0.04, 8, 6), std('#E8414E'), [x, y, 0.02], undefined, [1.4, 0.6, 0.6]))
  return unit(g)
}
function cardboard() {
  const g = new Group(), card = std('#C69C6D', 0.85), inside = std('#A87E52', 0.9)
  g.add(mesh(new BoxGeometry(0.8, 0.5, 0.6), card, [0, 0.25, 0]))
  g.add(mesh(new BoxGeometry(0.76, 0.02, 0.56), inside, [0, 0.49, 0]))
  for (const [x, z, rx, rz, w, d] of [[0, 0.38, -1.1, 0, 0.8, 0.02], [0, -0.38, 1.1, 0, 0.8, 0.02], [0.48, 0, 0, 0.9, 0.02, 0.6], [-0.48, 0, 0, -0.9, 0.02, 0.6]] as const) {
    const flap = mesh(new BoxGeometry(w || 0.3, 0.3, d || 0.3), card, [x, 0.6, z], [rx, 0, rz]); g.add(flap)
  }
  g.add(mesh(new BoxGeometry(0.5, 0.01, 0.08), std('#D9C9A8', 0.5), [0, 0.505, 0.22]))
  return unit(g, -0.4)
}
function sock() {
  const s = new Shape()
  s.moveTo(0, 1); s.lineTo(0, 0.38); s.quadraticCurveTo(0, 0.02, 0.28, 0.02); s.lineTo(0.5, 0.02); s.quadraticCurveTo(0.66, 0.02, 0.66, 0.15); s.quadraticCurveTo(0.66, 0.28, 0.46, 0.32); s.lineTo(0.36, 0.4); s.lineTo(0.36, 1)
  const stripes = canvasTex(64, 64, c => { c.fillStyle = '#9EA3AA'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#E8414E'; c.fillRect(0, 10, 64, 8); c.fillStyle = '#F4EFE6'; c.fillRect(0, 40, 64, 6) }, [2, 2])
  const g = new Group(); g.add(flat(s, 0.08, new MeshStandardMaterial({ map: stripes, roughness: 1 }), 0.03))
  const c = new Group(); c.add(g); c.rotation.z = -1.35
  return unit(c)
}
function stick() {
  const g = new Group(), bark = std('#7A5232', 0.95)
  g.add(tube([[-0.6, 0.06, 0], [-0.2, 0.08, 0.03], [0.2, 0.06, -0.02], [0.6, 0.1, 0]], 0.05, bark))
  g.add(tube([[0.05, 0.07, 0], [0.2, 0.18, 0.05], [0.32, 0.24, 0.06]], 0.025, bark))
  return unit(g, -0.3)
}
function yoyo() {
  const g = new Group(), m = new MeshPhysicalMaterial({ color: '#E8414E', roughness: 0.25, clearcoat: 1 })
  for (const z of [-0.09, 0.09]) g.add(lathe([[0, 0], [0.3, 0], [0.32, 0.03], [0.3, 0.07], [0.08, 0.08], [0, 0.08]], m).rotateX(z < 0 ? Math.PI / 2 : -Math.PI / 2).translateY(-0.33 * 0).translateZ(0))
  g.children.forEach((c, i) => c.position.set(0, 0.33, i ? 0.02 : -0.02))
  g.add(mesh(new CylinderGeometry(0.05, 0.05, 0.04, 16), std('#F4EFE6', 0.5), [0, 0.33, 0], [Math.PI / 2, 0, 0]))
  g.add(tube([[0, 0.33, 0], [0.05, 0.6, 0], [0.04, 0.9, 0]], 0.007, std('#F4EFE6', 0.9)))
  g.add(mesh(new TorusGeometry(0.04, 0.008, 6, 16), std('#F4EFE6', 0.9), [0.04, 0.93, 0]))
  return unit(g)
}

// ── keepsakes ──

function stone() {
  const g = new Group(), geo = new SphereGeometry(0.4, 32, 24)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.05 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k) }
  geo.computeVertexNormals()
  g.add(mesh(geo, new MeshPhysicalMaterial({ color: '#8E918F', roughness: 0.35, clearcoat: 0.6 }), [0, 0.18, 0], undefined, [1.3, 0.45, 1]))
  return unit(g)
}
function butterflyGroup(a: string, b: string) {
  const g = new Group()
  const wingTex = (c1: string, c2: string) => canvasTex(128, 128, c => { const gr = c.createRadialGradient(20, 64, 5, 40, 64, 100); gr.addColorStop(0, c2); gr.addColorStop(1, c1); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(20,10,10,.8)'; c.lineWidth = 6; c.strokeRect(2, 2, 124, 124); c.fillStyle = '#FFFFFF'; for (const [x, y] of [[100, 30], [108, 60], [96, 96]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill() } })
  const wing = new Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(0.2, 0.45, 0.55, 0.4, 0.5, 0.12); wing.bezierCurveTo(0.55, -0.1, 0.35, -0.35, 0, 0)
  const mat = new MeshStandardMaterial({ map: wingTex(a, b), roughness: 0.6, side: DoubleSide })
  mat.map!.repeat.set(2, 1.4); mat.map!.offset.set(0, 0.5)
  for (const s of [-1, 1]) { const w = mesh(new ExtrudeGeometry(wing, { depth: 0.005, bevelEnabled: false }), mat); w.scale.set(s, 1, 1); w.rotation.y = s * 0.5; g.add(w) }
  g.add(mesh(new CapsuleGeometry(0.025, 0.3, 4, 8), std('#2A1A12', 0.6), [0, 0, 0]))
  for (const s of [-1, 1]) g.add(tube([[0, 0.16, 0], [s * 0.05, 0.28, 0.02], [s * 0.1, 0.34, 0.02]], 0.004, std('#2A1A12')))
  return g
}
function butterfly() {
  const g = new Group(), b = butterflyGroup('#2D6FB8', '#7FD0F7'); b.position.y = 0.6; b.rotation.x = -0.4; g.add(b)
  g.add(mesh(new CylinderGeometry(0.008, 0.008, 0.45, 6), std('#5B8A3A'), [0, 0.22, 0])) // perched on a grass stem
  return unit(g)
}
function ribbonBow(color: string) {
  const g = new Group(), satin = new MeshPhysicalMaterial({ color, roughness: 0.35, sheen: 1, sheenColor: '#FFFFFF' })
  for (const s of [-1, 1]) {
    g.add(mesh(new TorusGeometry(0.2, 0.06, 12, 32), satin, [s * 0.2, 0.55, 0], [0, 0, s * 0.35], [1, 0.65, 0.45]))
    g.add(mesh(new BoxGeometry(0.12, 0.45, 0.02), satin, [s * 0.12, 0.25, 0.02], [0, 0, s * 0.3]))
  }
  g.add(mesh(new SphereGeometry(0.08, 14, 10), satin, [0, 0.55, 0.01], undefined, [1, 1, 0.7]))
  return g
}
const ribbon = () => unit(ribbonBow('#E8577A'))
function bed() {
  const g = new Group(), plush = std('#C9B6EE', 1), cushion = std('#F4EFE6', 1)
  g.add(mesh(new TorusGeometry(0.42, 0.14, 16, 48), plush, [0, 0.14, 0], [Math.PI / 2, 0, 0]))
  g.add(mesh(new CylinderGeometry(0.44, 0.44, 0.12, 40), plush, [0, 0.06, 0]))
  g.add(mesh(new SphereGeometry(0.38, 32, 16), cushion, [0, 0.13, 0], undefined, [1, 0.18, 1]))
  return unit(g)
}
function paperLantern() {
  const g = new Group(), paper = new MeshStandardMaterial({ color: '#D9362E', roughness: 0.7, emissive: '#FF6A3A', emissiveIntensity: 0.35 })
  g.add(lathe([[0.12, 0], [0.3, 0.08], [0.38, 0.3], [0.3, 0.52], [0.12, 0.6]], paper))
  for (let i = 1; i < 6; i++) { const y = i * 0.1, r = 0.12 + Math.sin(Math.PI * y / 0.6) * 0.26; g.add(mesh(new TorusGeometry(r, 0.006, 4, 40), std('#8A1A14'), [0, y, 0], [Math.PI / 2, 0, 0])) }
  for (const y of [-0.02, 0.6]) g.add(mesh(new CylinderGeometry(0.14, 0.14, 0.06, 24), gold(), [0, y, 0]))
  g.add(mesh(new CylinderGeometry(0.006, 0.006, 0.3, 6), std('#C9A15A'), [0, 0.8, 0]))
  for (let i = 0; i < 8; i++) g.add(mesh(new CylinderGeometry(0.006, 0.006, 0.2, 4), std('#E8B82E'), [Math.cos(i) * 0.04, -0.15, Math.sin(i) * 0.04]))
  return unit(g)
}
function plant() {
  const g = new Group()
  g.add(lathe([[0, 0], [0.2, 0], [0.26, 0.32], [0.28, 0.34], [0, 0.34]], std('#C2694A', 0.8)))
  g.add(mesh(new CylinderGeometry(0.25, 0.25, 0.02, 24), std('#3A2618', 1), [0, 0.32, 0]))
  for (let i = 0; i < 9; i++) { const l = flat(leafShape(0.4 + (i % 3) * 0.08, 0.12), 0.01, std(i % 2 ? '#3F8A4A' : '#4F9A52', 0.5), 0.004); l.position.y = 0.32; l.rotation.set(0, i * 0.7, 0.5 + (i % 3) * 0.2); g.add(l) }
  return unit(g)
}
function books() {
  const g = new Group(), cols = ['#2B4170', '#8A2D31', '#2E7D5B', '#C9A15A']
  cols.forEach((c, i) => { const w = 0.62 - i * 0.04, h = 0.11; g.add(mesh(new BoxGeometry(w, h, 0.44), std(c, 0.6), [0, 0.06 + i * 0.115, 0], [0, (i - 1.5) * 0.12, 0])); g.add(mesh(new BoxGeometry(w - 0.04, h - 0.02, 0.42), std('#F6F1E4', 0.9), [0.03, 0.06 + i * 0.115, 0], [0, (i - 1.5) * 0.12, 0])) })
  return unit(g, -0.3)
}
function nightlight() {
  const g = new Group()
  g.add(mesh(new SphereGeometry(0.32, 32, 24), new MeshStandardMaterial({ color: '#FFF1C4', emissive: '#FFD88A', emissiveIntensity: 1.2, roughness: 0.8 }), [0, 0.46, 0]))
  g.add(mesh(new CylinderGeometry(0.2, 0.26, 0.12, 32), std('#C9A97A', 0.6), [0, 0.06, 0]))
  return unit(g)
}
function tea() {
  const g = new Group(), china = glaze('#F4F1EA')
  g.add(mesh(new CylinderGeometry(0.42, 0.36, 0.03, 40), china, [0, 0.015, 0]))
  g.add(lathe([[0, 0.03], [0.14, 0.03], [0.26, 0.12], [0.3, 0.3], [0.28, 0.3], [0.24, 0.13], [0, 0.06]], china))
  g.add(mesh(new CylinderGeometry(0.27, 0.27, 0.005, 32), std('#8A6A2A', 0.2), [0, 0.26, 0]))
  g.add(mesh(new TorusGeometry(0.08, 0.02, 8, 16, Math.PI), china, [0.3, 0.2, 0], [0, 0, -Math.PI / 2]))
  g.add(mesh(new TorusGeometry(0.3, 0.01, 6, 40), gold(), [0, 0.3, 0], [Math.PI / 2, 0, 0]))
  return unit(g, -0.3)
}
function clover() {
  const g = new Group(), leaf = std('#3F9A4A', 0.5)
  const heart = new Shape(); heart.moveTo(0, 0); heart.bezierCurveTo(-0.25, 0.15, -0.2, 0.38, 0, 0.3); heart.bezierCurveTo(0.2, 0.38, 0.25, 0.15, 0, 0)
  for (let i = 0; i < 4; i++) { const l = flat(heart, 0.01, leaf, 0.004); l.position.set(0, 0.75, 0); l.rotation.z = (i / 4) * Math.PI * 2; g.add(l) }
  g.add(tube([[0, 0, 0], [0.04, 0.4, 0], [0, 0.75, 0]], 0.012, std('#4F8A3A')))
  return unit(g)
}
function shell() {
  const g = new Group(), m = new MeshPhysicalMaterial({ color: '#F6D6C4', roughness: 0.35, clearcoat: 0.8, sheen: 0.5, side: DoubleSide })
  const s = new Shape(); s.moveTo(0, 0); for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.1 + 0.8 * i / 24), r = 0.5 + 0.03 * Math.cos(i * Math.PI); s.lineTo(Math.cos(a) * r, Math.sin(a) * r) } s.lineTo(0, 0)
  const fan = mesh(new ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.06, bevelSegments: 6 }), m); g.add(fan)
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + 0.7 * i / 8); g.add(tube([[0, 0.02, 0.13], [Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.15], [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.12]], 0.012, std('#E8B6A0', 0.4))) }
  return unit(g)
}
function mushroom() {
  const g = new Group()
  g.add(lathe([[0, 0], [0.12, 0], [0.1, 0.3], [0.08, 0.42], [0, 0.42]], std('#F4EFE6', 0.8)))
  g.add(lathe([[0, 0.38], [0.36, 0.36], [0.4, 0.42], [0.32, 0.58], [0.15, 0.68], [0, 0.7]], new MeshPhysicalMaterial({ color: '#D1202E', roughness: 0.3, clearcoat: 0.8 })))
  for (let i = 0; i < 11; i++) { const a = i * 2.4, [y, r] = ([[0.47, 0.385], [0.56, 0.31], [0.64, 0.2]] as const)[i % 3]; g.add(mesh(new SphereGeometry(0.04, 10, 6), std('#FFFFFF', 0.6), [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0.9], [1, 0.35, 1])) } // white spots on the cap
  return unit(g)
}

export const EVERYDAY_MODELS: Record<string, () => Group> = {
  treat, bowl, fish, sweetfish, cheese, cookie, carrot, milk, cupcake, icecream, apple, strawberry, chicken, egg, sushi, pancakes,
  banana, watermelon, honey, cake, sausage,
  ball, teddy, yarn, mouse, duck, frisbee, feather, kite, box: cardboard, sock, stick, yoyo,
  stone, butterfly, ribbon, bed, lantern: paperLantern, plant, books, nightlight, tea, clover, shell, mushroom,
}
export { butterflyGroup, ribbonBow, leafShape, flat, glass, glaze }
