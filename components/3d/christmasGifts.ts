// components/3d/christmasGifts.ts — 3D models of the Christmas gifts for the shrine (GiftModels.tsx places them).
// Each builder returns a model facing the viewer (+z), scaled by `unit` so it stands on y = 0, centred, 1 unit tall
// (or less, when it is wider than tall, so it still fits its spot).

import {
  Box3, BoxGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide,
  ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, RepeatWrapping,
  Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry, type Material,
} from 'three'

type V3 = [number, number, number]

export const std = (color: string, roughness = 0.6, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness })
export const gold = () => std('#D4A84B', 0.28, 0.9)

export function mesh(geo: BufferGeometry, mat: Material, p?: V3, r?: V3, s?: V3) {
  const m = new Mesh(geo, mat)
  if (p) m.position.set(...p)
  if (r) m.rotation.set(...r)
  if (s) m.scale.set(...s)
  m.castShadow = true; m.receiveShadow = true
  return m
}
export const tube = (pts: V3[], r: number, mat: Material) => mesh(new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p))), 32, r, 8, false), mat)

export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4
  if (repeat) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

/** Stand the model on y = 0, centred, scaled to 1 unit tall (or to fit its width), facing +z. */
export function unit(g: Group, turn = 0) {
  g.rotation.y = turn
  const holder = new Group(); holder.add(g); holder.updateMatrixWorld(true)
  const b = new Box3().setFromObject(holder), size = b.getSize(new Vector3())
  g.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2)
  holder.scale.setScalar(1 / Math.max(size.y, size.x * 0.9))
  const out = new Group(); out.add(holder)
  out.traverse(o => { o.raycast = () => {} })
  return out
}

// ── the gifts ──

function snowman() {
  const g = new Group(), snow = std('#F3F6FA', 0.85), coal = std('#16161A', 0.5)
  ;([[0.5, 0.5], [0.36, 1.2], [0.26, 1.74]] as const).forEach(([r, y]) => g.add(mesh(new SphereGeometry(r, 32, 24), snow, [0, y, 0])))
  for (const s of [-1, 1]) g.add(mesh(new SphereGeometry(0.03, 10, 8), coal, [s * 0.09, 1.8, 0.23]))
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; g.add(mesh(new SphereGeometry(0.018, 8, 6), coal, [Math.sin(a) * 0.12, 1.67 - Math.cos(a) * 0.03, 0.24])) }
  for (const y of [1.06, 1.2, 1.34]) g.add(mesh(new SphereGeometry(0.03, 10, 8), coal, [0, y, Math.sqrt(0.36 ** 2 - (y - 1.2) ** 2)]))
  g.add(mesh(new ConeGeometry(0.035, 0.22, 12), std('#E8772E', 0.5), [0, 1.74, 0.34], [Math.PI / 2, 0, 0]))
  const knit = std('#B3202A', 0.9)
  g.add(mesh(new TorusGeometry(0.24, 0.065, 12, 32), knit, [0, 1.5, 0], [Math.PI / 2, 0, 0]))
  g.add(mesh(new BoxGeometry(0.11, 0.38, 0.05), knit, [0.12, 1.34, 0.25], [0.25, 0, 0.18]))
  const hat = std('#1B1B20', 0.45)
  g.add(mesh(new CylinderGeometry(0.31, 0.31, 0.03, 32), hat, [0, 1.97, 0]))
  g.add(mesh(new CylinderGeometry(0.19, 0.2, 0.3, 32), hat, [0, 2.13, 0]))
  g.add(mesh(new CylinderGeometry(0.205, 0.205, 0.06, 32), knit, [0, 2.02, 0]))
  const wood = std('#5B3B26', 0.9)
  for (const s of [-1, 1]) {
    g.add(tube([[s * 0.3, 1.28, 0], [s * 0.55, 1.42, 0.02], [s * 0.78, 1.6, 0]], 0.018, wood))
    g.add(tube([[s * 0.66, 1.5, 0.01], [s * 0.74, 1.6, 0.03], [s * 0.76, 1.68, 0.03]], 0.011, wood))
  }
  return unit(g)
}

function reindeer() {
  const g = new Group(), fur = std('#8A5A36', 0.85), light = std('#C9A27A', 0.85), dark = std('#2A1C14', 0.6), antler = std('#D8C3A0', 0.7)
  g.add(mesh(new CapsuleGeometry(0.22, 0.5, 8, 20), fur, [0, 0.78, 0], [0, 0, Math.PI / 2]))
  g.add(mesh(new CapsuleGeometry(0.16, 0.36, 8, 16), light, [0.02, 0.68, 0], [0, 0, Math.PI / 2])) // pale belly
  for (const x of [-0.26, 0.26]) for (const z of [-0.11, 0.11]) {
    g.add(mesh(new CylinderGeometry(0.045, 0.035, 0.6, 10), fur, [x, 0.32, z]))
    g.add(mesh(new CylinderGeometry(0.04, 0.045, 0.06, 10), dark, [x, 0.03, z]))
  }
  g.add(mesh(new CylinderGeometry(0.09, 0.13, 0.4, 14), fur, [0.4, 1.02, 0], [0, 0, -0.65]))
  g.add(mesh(new CapsuleGeometry(0.1, 0.16, 8, 16), fur, [0.56, 1.2, 0], [0, 0, Math.PI / 2 + 0.35]))
  g.add(mesh(new SphereGeometry(0.075, 16, 12), light, [0.68, 1.15, 0]))
  g.add(mesh(new SphereGeometry(0.03, 10, 8), dark, [0.75, 1.17, 0]))
  for (const s of [-1, 1]) {
    g.add(mesh(new SphereGeometry(0.02, 8, 6), dark, [0.6, 1.25, s * 0.085]))
    g.add(mesh(new ConeGeometry(0.04, 0.13, 10), fur, [0.5, 1.32, s * 0.1], [s * 0.9, 0, 0.3]))
    // antlers: a main beam curving up and back, with two tines
    g.add(tube([[0.52, 1.28, s * 0.05], [0.48, 1.48, s * 0.16], [0.36, 1.68, s * 0.22]], 0.02, antler))
    g.add(tube([[0.48, 1.46, s * 0.15], [0.56, 1.58, s * 0.17], [0.6, 1.66, s * 0.17]], 0.014, antler))
    g.add(tube([[0.41, 1.6, s * 0.2], [0.46, 1.72, s * 0.24], [0.47, 1.8, s * 0.25]], 0.013, antler))
  }
  g.add(mesh(new SphereGeometry(0.07, 12, 10), std('#F4EFE6', 0.9), [-0.5, 0.88, 0]))
  g.add(mesh(new TorusGeometry(0.11, 0.022, 8, 24), std('#B3202A', 0.6), [0.36, 0.95, 0], [Math.PI / 2, 0.65, 0]))
  g.add(mesh(new SphereGeometry(0.035, 12, 10), gold(), [0.42, 0.86, 0]))
  return unit(g, -0.6)
}

function present() {
  const g = new Group()
  const paper = new MeshStandardMaterial({ roughness: 0.35, map: canvasTex(256, 256, c => {
    c.fillStyle = '#A81E27'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#E8C46A'
    for (let y = 16; y < 256; y += 42) for (let x = (y / 42) % 2 ? 37 : 16; x < 256; x += 42) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7, a = (i / 10) * Math.PI * 2 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) } c.fill() }
  }) })
  const ribbon = new MeshStandardMaterial({ color: '#E2B654', roughness: 0.28, metalness: 0.45 })
  g.add(mesh(new BoxGeometry(0.8, 0.6, 0.8), paper, [0, 0.3, 0]))
  g.add(mesh(new BoxGeometry(0.82, 0.61, 0.12), ribbon, [0, 0.3, 0]))
  g.add(mesh(new BoxGeometry(0.12, 0.61, 0.82), ribbon, [0, 0.3, 0]))
  for (const s of [-1, 1]) {
    g.add(mesh(new TorusGeometry(0.12, 0.035, 10, 24), ribbon, [s * 0.12, 0.68, 0], [0, 0, s * 0.5], [1, 0.75, 0.6]))
    g.add(mesh(new BoxGeometry(0.06, 0.2, 0.01), ribbon, [s * 0.07, 0.56, 0.42], [0, 0, s * 0.35]))
  }
  g.add(mesh(new SphereGeometry(0.055, 14, 10), ribbon, [0, 0.63, 0]))
  return unit(g, 0.35)
}

function snowflake() {
  const g = new Group()
  const ice = new MeshPhysicalMaterial({ color: '#7FB2E8', roughness: 0.1, metalness: 0.35, clearcoat: 1, iridescence: 0.6, emissive: '#3E7CC9', emissiveIntensity: 0.12 })
  const flake = new Group(); flake.position.y = 0.72
  for (let k = 0; k < 6; k++) {
    const arm = new Group(); arm.rotation.z = (k / 6) * Math.PI * 2; flake.add(arm)
    arm.add(mesh(new BoxGeometry(0.045, 0.5, 0.025), ice, [0, 0.25, 0]))
    for (const [d, l] of [[0.18, 0.13], [0.31, 0.1], [0.42, 0.06]]) for (const s of [-1, 1]) arm.add(mesh(new BoxGeometry(0.03, l, 0.022), ice, [s * Math.sin(0.8) * l / 2, d + Math.cos(0.8) * l / 2, 0], [0, 0, -s * 0.8]))
  }
  flake.add(mesh(new CylinderGeometry(0.08, 0.08, 0.035, 6), ice, [0, 0, 0], [Math.PI / 2, 0, 0]))
  g.add(flake)
  const silver = std('#C9CED6', 0.25, 0.9)
  g.add(mesh(new CylinderGeometry(0.012, 0.012, 0.22, 8), silver, [0, 0.12, 0]))
  g.add(mesh(new CylinderGeometry(0.12, 0.14, 0.03, 32), silver, [0, 0.015, 0]))
  return unit(g)
}

function candycane() {
  const pts: V3[] = []
  for (let i = 0; i <= 20; i++) pts.push([0, (i / 20) * 1.0, 0])
  for (let i = 1; i <= 24; i++) { const a = Math.PI - (i / 24) * Math.PI; pts.push([0.2 + Math.cos(a) * 0.2, 1.0 + Math.sin(a) * 0.2, 0]) }
  pts.push([0.4, 0.92, 0], [0.4, 0.86, 0])
  const stripes = canvasTex(512, 64, c => {
    c.fillStyle = '#FBF7F0'; c.fillRect(0, 0, 512, 64); c.fillStyle = '#C3202C'
    for (let x = -64; x < 576; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 18, 0); c.lineTo(x + 18 + 40, 64); c.lineTo(x + 40, 64); c.fill() }
  }, [5, 1])
  const g = new Group()
  g.add(mesh(new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p))), 160, 0.055, 16, false), new MeshPhysicalMaterial({ map: stripes, roughness: 0.2, clearcoat: 1 })))
  g.add(mesh(new SphereGeometry(0.055, 16, 12), new MeshPhysicalMaterial({ color: '#FBF7F0', roughness: 0.2, clearcoat: 1 }), [0, 0, 0]))
  g.rotation.z = 0.12
  return unit(g)
}

function wreath() {
  const g = new Group()
  g.add(mesh(new TorusGeometry(0.42, 0.1, 16, 48), std('#173B24', 0.9)))
  // needle clumps all round the ring, every shade of fir green
  const n = 260, clumps = new InstancedMesh(new ConeGeometry(0.045, 0.2, 5), std('#ffffff', 0.85), n), d = new Object3D()
  const greens = ['#1E5034', '#2A6342', '#174A2D', '#356E45', '#24583A']
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 * 3 + i * 0.37, b = (i * 2.39996) % (Math.PI * 2)
    const c = new Vector3(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0)
    const out = new Vector3(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b))
    d.position.copy(c).addScaledVector(out, 0.1)
    d.lookAt(d.position.clone().add(out).add(new Vector3(-Math.sin(a), Math.cos(a), 0).multiplyScalar(0.8)))
    d.rotateX(Math.PI / 2); d.updateMatrix(); clumps.setMatrixAt(i, d.matrix); clumps.setColorAt(i, new Color(greens[i % greens.length]))
  }
  clumps.castShadow = true; g.add(clumps)
  const berry = std('#C0161F', 0.3)
  for (const a of [0.5, 1.2, 2.1, 2.7, 3.6, 4.4, 5.6]) for (let j = 0; j < 3; j++) g.add(mesh(new SphereGeometry(0.028, 10, 8), berry, [Math.cos(a) * 0.42 + (j - 1) * 0.035, Math.sin(a) * 0.42 + (j % 2) * 0.03, 0.12]))
  for (const a of [0.9, 2.4, 4.0, 5.2]) g.add(mesh(new SphereGeometry(0.045, 12, 10), std('#6B4528', 0.9), [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.1], [0, 0, a], [1, 1.5, 1]))
  const velvet = std('#B3202A', 0.75)
  for (const s of [-1, 1]) {
    g.add(mesh(new TorusGeometry(0.1, 0.035, 10, 24), velvet, [s * 0.1, -0.42, 0.14], [0, 0, s * 0.4], [1, 0.7, 0.6]))
    g.add(mesh(new BoxGeometry(0.06, 0.24, 0.015), velvet, [s * 0.07, -0.56, 0.14], [0, 0, s * 0.3]))
  }
  g.add(mesh(new SphereGeometry(0.05, 12, 10), velvet, [0, -0.42, 0.15]))
  return unit(g)
}

function stocking() {
  const s = new Shape()
  s.moveTo(0, 1); s.lineTo(0, 0.38); s.quadraticCurveTo(0, 0.02, 0.28, 0.02); s.lineTo(0.5, 0.02)
  s.quadraticCurveTo(0.66, 0.02, 0.66, 0.15); s.quadraticCurveTo(0.66, 0.28, 0.46, 0.32); s.lineTo(0.36, 0.4); s.lineTo(0.36, 1)
  const g = new Group()
  const body = mesh(new ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 20 }), std('#A61C26', 0.8), [-0.18, 0, -0.05])
  g.add(body)
  const fluff = std('#F7F3EC', 1)
  const cuff = new Shape(); cuff.moveTo(-0.05, 0); cuff.lineTo(0.41, 0); cuff.lineTo(0.41, 0.22); cuff.lineTo(-0.05, 0.22)
  g.add(mesh(new ExtrudeGeometry(cuff, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4 }), fluff, [-0.18, 0.86, -0.08]))
  // white heel and toe, and a hanging loop
  const toe = new Shape(); toe.moveTo(0.48, 0.02); toe.quadraticCurveTo(0.66, 0.02, 0.66, 0.15); toe.quadraticCurveTo(0.66, 0.26, 0.5, 0.3); toe.quadraticCurveTo(0.42, 0.15, 0.48, 0.02)
  g.add(mesh(new ExtrudeGeometry(toe, { depth: 0.1, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.055, bevelSegments: 4 }), fluff, [-0.18, 0, -0.051]))
  g.add(mesh(new TorusGeometry(0.06, 0.012, 8, 20), std('#C9A15A', 0.3, 0.8), [-0.12, 1.16, 0]))
  g.add(mesh(new SphereGeometry(0.035, 12, 10), std('#1F5A36', 0.6), [0.02, 0.97, 0.13]))
  return unit(g)
}

function bells() {
  const prof = [[0.02, 0.62], [0.06, 0.61], [0.12, 0.57], [0.16, 0.48], [0.18, 0.32], [0.22, 0.14], [0.28, 0.05], [0.3, 0.0], [0.27, 0.0], [0.2, 0.1], [0.15, 0.3], [0.13, 0.47], [0.02, 0.56]].map(([x, y]) => new Vector2(x, y))
  const g = new Group(), metal = new MeshStandardMaterial({ color: '#D9AE4E', roughness: 0.22, metalness: 0.95, side: DoubleSide })
  for (const s of [-1, 1]) {
    const bell = new Group(); bell.position.set(s * 0.2, 0.04, 0); bell.rotation.z = s * 0.28; g.add(bell) // tops lean together under the bow
    bell.add(mesh(new LatheGeometry(prof, 40), metal))
    bell.add(mesh(new SphereGeometry(0.05, 12, 10), metal, [0, 0.04, 0]))
    bell.add(mesh(new TorusGeometry(0.035, 0.012, 8, 16), metal, [0, 0.66, 0]))
  }
  const velvet = std('#B3202A', 0.7)
  for (const s of [-1, 1]) {
    g.add(mesh(new TorusGeometry(0.09, 0.03, 10, 24), velvet, [s * 0.09, 0.82, 0.04], [0, 0, s * 0.45], [1, 0.7, 0.6]))
    g.add(mesh(new BoxGeometry(0.05, 0.22, 0.012), velvet, [s * 0.1, 0.66, 0.08], [0, 0, s * 0.35]))
  }
  g.add(mesh(new SphereGeometry(0.045, 12, 10), velvet, [0, 0.79, 0.05]))
  const leaf = new Shape(); leaf.moveTo(0, 0)
  for (let i = 0; i <= 6; i++) { const t = i / 6; leaf.lineTo(t * 0.22, (i % 2 ? 0.05 : 0.035) * Math.sin(Math.PI * t) + 0.002) }
  for (let i = 6; i >= 0; i--) { const t = i / 6; leaf.lineTo(t * 0.22, -(i % 2 ? 0.05 : 0.035) * Math.sin(Math.PI * t)) }
  const holly = std('#1E5A34', 0.35)
  for (const s of [-1, 1]) g.add(mesh(new ExtrudeGeometry(leaf, { depth: 0.01, bevelEnabled: false }), holly, [s * 0.02, 0.86, 0.02], [0, s > 0 ? 0 : Math.PI, 0.5]))
  for (let j = 0; j < 3; j++) g.add(mesh(new SphereGeometry(0.025, 10, 8), std('#C0161F', 0.3), [(j - 1) * 0.04, 0.88 + (j % 2) * 0.03, 0.06]))
  return unit(g)
}

function scarf() {
  const knit = canvasTex(128, 128, c => {
    c.fillStyle = '#B3202A'; c.fillRect(0, 0, 128, 128)
    c.fillStyle = '#F4EFE6'; for (const y of [20, 34, 88, 102]) c.fillRect(0, y, 128, 8)
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.5
    for (let y = 0; y < 128; y += 6) for (let x = 0; x < 128; x += 8) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y + 5); c.lineTo(x + 8, y); c.stroke() } // the little Vs of knitting
  }, [3, 1])
  const wool = new MeshStandardMaterial({ map: knit, roughness: 1 })
  const g = new Group()
  // rolled up, with one end hanging over the front and lying on the floor, fringed
  g.add(mesh(new CylinderGeometry(0.26, 0.26, 0.62, 32, 1, false), wool, [0, 0.26, 0], [0, 0, Math.PI / 2]))
  const end = new Mesh(new BoxGeometry(0.3, 0.03, 0.5), wool); end.position.set(0.05, 0.015, 0.45); g.add(end)
  g.add(mesh(new BoxGeometry(0.3, 0.3, 0.03), wool, [0.05, 0.16, 0.26], [-0.25, 0, 0]))
  const fringe = std('#F4EFE6', 1)
  for (let i = 0; i < 9; i++) g.add(mesh(new CylinderGeometry(0.008, 0.008, 0.1, 5), fringe, [-0.09 + i * 0.035, 0.012, 0.74], [Math.PI / 2, 0, 0]))
  return unit(g, -0.35)
}

function cocoa() {
  const g = new Group(), glaze = new MeshPhysicalMaterial({ color: '#B3202A', roughness: 0.25, clearcoat: 1, side: DoubleSide })
  const cream = new MeshPhysicalMaterial({ color: '#F3EEE6', roughness: 0.25, clearcoat: 1 })
  g.add(mesh(new CylinderGeometry(0.46, 0.4, 0.04, 48), cream, [0, 0.02, 0]))
  g.add(mesh(new LatheGeometry([[0, 0.04], [0.22, 0.04], [0.25, 0.09], [0.27, 0.62], [0.245, 0.62], [0.23, 0.14], [0, 0.14]].map(([x, y]) => new Vector2(x, y)), 48), glaze))
  g.add(mesh(new TorusGeometry(0.13, 0.032, 12, 24, Math.PI), glaze, [0.26, 0.34, 0], [0, 0, -Math.PI / 2]))
  g.add(mesh(new CircleGeometry(0.24, 32), std('#5A3320', 0.35), [0, 0.57, 0], [-Math.PI / 2, 0, 0]))
  const mallow = std('#FBF6F1', 0.95)
  ;([[-0.08, 0.04, 0.3], [0.07, -0.06, 1.1], [0.02, 0.09, 2.2], [-0.05, -0.09, 0.7]] as const).forEach(([x, z, r]) => g.add(mesh(new BoxGeometry(0.075, 0.06, 0.075), mallow, [x, 0.59, z], [0.2, r, 0.15])))
  return unit(g, -0.4)
}

function sleigh() {
  const s = new Shape()
  s.moveTo(-0.45, 0.25); s.lineTo(0.3, 0.25); s.quadraticCurveTo(0.56, 0.25, 0.56, 0.55); s.quadraticCurveTo(0.56, 0.76, 0.42, 0.72)
  s.lineTo(0.3, 0.5); s.lineTo(-0.28, 0.5); s.lineTo(-0.42, 0.86); s.quadraticCurveTo(-0.56, 0.92, -0.56, 0.76); s.lineTo(-0.5, 0.3); s.lineTo(-0.45, 0.25)
  const g = new Group(), lacquer = new MeshPhysicalMaterial({ color: '#A3162A', roughness: 0.3, clearcoat: 1 })
  g.add(mesh(new ExtrudeGeometry(s, { depth: 0.46, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 16 }), lacquer, [0, 0, -0.23]))
  const trim = gold()
  for (const z of [-0.25, 0.25]) {
    g.add(tube([[-0.58, 0.03, z], [0.45, 0.03, z], [0.68, 0.1, z], [0.72, 0.28, z], [0.62, 0.36, z]], 0.022, trim))
    for (const x of [-0.32, 0.18]) g.add(mesh(new CylinderGeometry(0.014, 0.014, 0.22, 8), trim, [x, 0.14, z]))
    g.add(tube([[-0.44, 0.27, z * 1.08], [0.3, 0.27, z * 1.08], [0.52, 0.4, z * 1.08]], 0.012, trim))
  }
  g.add(mesh(new BoxGeometry(0.32, 0.08, 0.42), std('#1F4E35', 0.85), [-0.25, 0.54, 0]))
  g.add(mesh(new SphereGeometry(0.2, 20, 16), std('#7A5A3A', 0.95), [-0.2, 0.66, 0], undefined, [1, 0.9, 1]))
  ;([['#2D4E8A', -0.12, 0.8, 0.07, 0.4], ['#E2B654', -0.28, 0.82, -0.05, -0.3], ['#B3202A', -0.08, 0.84, -0.08, 0.9]] as const).forEach(([c, x, y, z, r]) => g.add(mesh(new BoxGeometry(0.12, 0.12, 0.12), std(c, 0.45), [x, y, z], [0, r, 0.2])))
  return unit(g, -0.55)
}

export const CHRISTMAS_MODELS: Record<string, () => Group> = {
  snowman, reindeer, present, snowflake, candycane, wreath, stocking, bells, scarf, cocoa, sleigh,
}
