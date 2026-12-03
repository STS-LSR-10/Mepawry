// components/3d/giftSheet.ts — Gifts cut out of "sheet" models (public/gifts/sheets, compressed with gltf-transform:
// meshopt, webp). A sheet lays out a grid of sculpted gifts, the same grid as the reference picture it was made from,
// and comes in one of three kinds:
//   cut    one textured mesh standing upright (from an image-to-3D tool): each triangle goes to its gift
//   parts  a Blender scene of many named parts lying on a floor (rows run back to front): each part goes to its gift
//   single one gift on its own
// Gifts are found by the gaps between them, not by equal cells, so uneven spacing is fine. Each becomes its own model,
// scaled like the others (`unit`), sharing the sheet's materials. A sheet loads only when a shrine shows one of its gifts.

import { ACESFilmicToneMapping, AmbientLight, BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Material } from 'three'
import { unit } from './christmasGifts'

export interface GiftSheet {
  url: string
  kind?: 'cut' | 'parts' | 'single'
  /** the gifts as laid out in the reference picture, rows top to bottom, left to right ('' for an empty spot) */
  cells: readonly (readonly string[])[]
  /** parts whose colour was lost on export: a part-name pattern → the colour it should be */
  paint?: [RegExp, string][]
  /** turn each gift about its upright (radians), to show its best side */
  turn?: Record<string, number>
}
export const SHEETS: GiftSheet[] = [
  { url: '/gifts/sheets/food-1.glb', cells: [['chicken', 'egg', 'sushi'], ['pancakes', 'banana', 'watermelon'], ['honey', 'cake', 'sausage']] },
  { url: '/gifts/sheets/food-2.glb', kind: 'parts', cells: [['treat', 'bowl', 'fish', 'sweetfish'], ['cheese', 'cookie', 'carrot', 'milk'], ['cupcake', 'icecream', 'apple', 'strawberry']],
    paint: [[/bone.biscuit/i, '#B98552'], [/swiss.wedge/i, '#F2C34E']] }, // names come through with _ for spaces
  { url: '/gifts/sheets/keepsakes-1.glb', kind: 'parts', cells: [['stone', 'butterfly', 'ribbon', 'bed'], ['lantern', 'plant', 'books', 'nightlight'], ['tea', 'clover', 'shell', 'mushroom']] },
  { url: '/gifts/sheets/toys-1.glb', cells: [['ball', 'teddy', 'yarn', 'mouse'], ['duck', 'frisbee', 'feather', ''], ['box', 'sock', 'stick', 'yoyo']] }, // '' = an empty spot: its kite came out on its own
  { url: '/gifts/sheets/kite.glb', kind: 'single', cells: [['kite']] },
]
export const sheetOf = (id: string) => (id ? SHEETS.find(s => s.cells.some(r => r.includes(id))) : undefined)

const cut = new Map<string, Record<string, () => Group>>()
/** The builders of one loaded sheet, cut once and kept. */
export function sheetModels(sheet: GiftSheet, root: Group) {
  let m = cut.get(sheet.url)
  if (!m) { m = cutSheet(root, sheet); cut.set(sheet.url, m) }
  return m
}

/**
 * Which cell each point belongs to: k-means over (x, r), started from the grid's cell centres, so each cluster settles on
 * one gift even when gifts overlap a neighbouring row or column (a tall banana, candles on a cake). `r` grows downwards.
 */
function grid(points: { x: number; r: number }[], cells: readonly (readonly string[])[]) {
  let x0 = Infinity, x1 = -Infinity, r0 = Infinity, r1 = -Infinity
  for (const p of points) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); r0 = Math.min(r0, p.r); r1 = Math.max(r1, p.r) }
  const cols = Math.max(...cells.map(r => r.length))
  const seeds = cells.flatMap((row, r) => row.map((_, c) => ({ r, c, x: x0 + ((c + 0.5) / cols) * (x1 - x0), y: r0 + ((r + 0.5) / cells.length) * (r1 - r0) })))
  const near = (p: { x: number; r: number }) => { let best = 0, d = Infinity; seeds.forEach((s, i) => { const e = (p.x - s.x) ** 2 + (p.r - s.y) ** 2; if (e < d) { d = e; best = i } }); return best }
  const step = Math.max(1, Math.floor(points.length / 30000)), sample = points.filter((_, i) => i % step === 0)
  for (let it = 0; it < 12; it++) {
    const sum = seeds.map(() => ({ x: 0, y: 0, n: 0 }))
    for (const p of sample) { const k = near(p); sum[k].x += p.x; sum[k].y += p.r; sum[k].n++ }
    seeds.forEach((s, i) => { if (sum[i].n) { s.x = sum[i].x / sum[i].n; s.y = sum[i].y / sum[i].n } })
  }
  // name the clusters by where they ended up: rows by height (top first), then left to right within each row
  const order = seeds.map((_, i) => i).sort((a, b) => seeds[a].y - seeds[b].y)
  let k = 0
  cells.forEach((row, r) => {
    const mine = order.slice(k, k + row.length).sort((a, b) => seeds[a].x - seeds[b].x); k += row.length
    mine.forEach((i, c) => { seeds[i].r = r; seeds[i].c = c })
  })
  return points.map(p => { const s = seeds[near(p)]; return [s.r, s.c] as [number, number] })
}

/** A builder for each gift id of a sheet (each call gives a fresh group sharing the sheet's geometry and materials). */
export function cutSheet(root: Group, sheet: GiftSheet) {
  const { cells, kind = 'cut' } = sheet
  root.updateMatrixWorld(true)
  const meshes: Mesh[] = []
  root.traverse(o => { if ((o as Mesh).isMesh) meshes.push(o as Mesh) })
  const out: Record<string, () => Group> = {}
  const finish = (id: string, g: Group) => unit(g, sheet.turn?.[id] ?? 0)
  const placed = (m: Mesh, material: Material) => { const c = new Mesh(m.geometry, material); m.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.castShadow = c.receiveShadow = true; return c }

  if (kind === 'single') {
    const id = cells[0][0]
    out[id] = () => { const g = new Group(); for (const m of meshes) g.add(placed(m, m.material as Material)); return finish(id, g) }
    return out
  }

  if (kind === 'parts') {
    // repaint parts whose colour didn't survive export
    const paints = new Map<string, Material>()
    const materialOf = (m: Mesh) => {
      const hit = sheet.paint?.find(([re]) => re.test(m.name) || re.test(m.parent?.name ?? ''))
      if (!hit) return m.material as Material
      let mat = paints.get(hit[1])
      if (!mat) { const base = m.material as MeshStandardMaterial; mat = base.clone(); (mat as MeshStandardMaterial).color = new Color(hit[1]); (mat as MeshStandardMaterial).roughness = 0.75; paints.set(hit[1], mat) }
      return mat
    }
    const centre = (m: Mesh) => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox!.getCenter(new Vector3()).applyMatrix4(m.matrixWorld) }
    const cs = meshes.map(centre)
    const at = grid(cs.map(c => ({ x: c.x, r: c.z })), cells) // lying on a floor: the back row (smallest z) is the picture's top row
    cells.forEach((row, r) => row.forEach((id, c) => {
      if (!id) return
      const mine = meshes.filter((_, i) => at[i][0] === r && at[i][1] === c)
      out[id] = () => { const g = new Group(); for (const m of mine) g.add(placed(m, materialOf(m))); return finish(id, g) }
    }))
    return out
  }

  // cut: one upright mesh; every triangle goes to the gift its centre belongs to
  const m = meshes[0]
  if (!m) return out
  // the sheet stores positions as 16-bit integers (quantised): move them to floats before placing them in the world,
  // or the transform would clip them
  const geo = new BufferGeometry()
  for (const [name, attr] of Object.entries(m.geometry.attributes)) {
    const arr = new Float32Array(attr.count * attr.itemSize)
    for (let i = 0; i < attr.count; i++) for (let k = 0; k < attr.itemSize; k++) arr[i * attr.itemSize + k] = attr.getComponent(i, k) // undoes the quantisation
    geo.setAttribute(name, new Float32BufferAttribute(arr, attr.itemSize))
  }
  if (m.geometry.index) geo.setIndex(m.geometry.index.clone())
  geo.applyMatrix4(m.matrixWorld)
  const pos = geo.attributes.position, idx = geo.index, n = (idx ? idx.count : pos.count) / 3
  const v = (i: number) => (idx ? idx.getX(i) : i)
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), pts: { x: number; r: number }[] = []
  for (let t = 0; t < n; t++) {
    a.fromBufferAttribute(pos, v(t * 3)); b.fromBufferAttribute(pos, v(t * 3 + 1)); c.fromBufferAttribute(pos, v(t * 3 + 2))
    pts.push({ x: (a.x + b.x + c.x) / 3, r: -(a.y + b.y + c.y) / 3 }) // standing up: the top row has the largest y
  }
  const at = grid(pts, cells)
  const buckets = cells.map(row => row.map(() => [] as number[]))
  for (let t = 0; t < n; t++) buckets[at[t][0]][at[t][1]].push(v(t * 3), v(t * 3 + 1), v(t * 3 + 2))
  cells.forEach((row, r) => row.forEach((id, k) => {
    if (!id) return
    const piece = compact(geo, buckets[r][k])
    out[id] = () => { const g = new Group(); const pm = new Mesh(piece, m.material as Material); pm.castShadow = pm.receiveShadow = true; g.add(pm); return finish(id, g) }
  }))
  return out
}

/** A geometry of just these triangles, keeping only the vertices they use (so its bounds are the piece's own). */
function compact(geo: BufferGeometry, tris: number[]) {
  const remap = new Map<number, number>(), order: number[] = []
  const index = tris.map(i => { let j = remap.get(i); if (j === undefined) { j = order.length; remap.set(i, j); order.push(i) } return j })
  const out = new BufferGeometry()
  for (const name of ['position', 'normal', 'uv'] as const) {
    const src = geo.attributes[name]; if (!src) continue
    const n = src.itemSize, arr = new Float32Array(order.length * n)
    order.forEach((i, k) => { arr[k * n] = src.getX(i); if (n > 1) arr[k * n + 1] = src.getY(i); if (n > 2) arr[k * n + 2] = src.getZ(i) })
    out.setAttribute(name, new Float32BufferAttribute(arr, n))
  }
  out.setIndex(index); out.computeBoundingBox(); out.computeBoundingSphere()
  return out
}

// ── menu pictures from the same models (scripts render them once into public/gifts/3d) ──

let thumbRenderer: WebGLRenderer | null = null
const thumbs = new Map<string, string>()
/** A transparent PNG of the gift's model in the shrine's warm light, for the gift menu. Cached. */
export function giftThumb(id: string, build: () => Group, size = 256) {
  const hit = thumbs.get(id); if (hit) return hit
  thumbRenderer ??= new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  const r = thumbRenderer
  r.setSize(size, size, false); r.setPixelRatio(1); r.toneMapping = ACESFilmicToneMapping; r.outputColorSpace = SRGBColorSpace; r.setClearColor(0x000000, 0)
  const scene = new Scene()
  scene.add(new AmbientLight('#FFE8D0', 0.5), new HemisphereLight('#FFF4E4', '#4A3424', 0.7))
  const key = new DirectionalLight('#FFF0DC', 2.4); key.position.set(-1.5, 2.5, 3); scene.add(key)
  const rim = new DirectionalLight('#FFD9B0', 1.2); rim.position.set(2, 1, -2); scene.add(rim)
  const m = build(); m.position.y = -0.5; scene.add(m)
  const cam = new PerspectiveCamera(28, 1, 0.1, 10); cam.position.set(0, 0.15, 2.3); cam.lookAt(0, 0, 0)
  r.render(scene, cam)
  const url = r.domElement.toDataURL('image/webp', 0.9) // transparent, and small
  thumbs.set(id, url)
  scene.remove(m) // the model's geometry may be shared with the shrine's copy: leave it be
  return url
}
