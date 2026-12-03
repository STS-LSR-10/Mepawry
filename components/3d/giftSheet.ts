// components/3d/giftSheet.ts — Gifts cut out of "sheet" models: one .glb (public/gifts/sheets) holding a 3×3 grid of
// sculpted, textured gifts, made from a reference picture by an image-to-3D tool and compressed with gltf-transform
// (meshopt, webp). Each grid cell becomes its own gift, scaled like the other models (`unit`), sharing the sheet's
// material and textures. A sheet loads only when a shrine shows one of its gifts.

import { ACESFilmicToneMapping, AmbientLight, BufferGeometry, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, Mesh, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Material } from 'three'
import { unit } from './christmasGifts'

export interface GiftSheet { url: string; cells: readonly (readonly string[])[] }
/** Which gift sits in each cell, in the order the cut finds them (lowest band of y first; check a new sheet on /preview/gifts-v3). */
export const SHEETS: GiftSheet[] = [
  { url: '/gifts/sheets/food-1.glb', cells: [['chicken', 'egg', 'sushi'], ['honey', 'cake', 'sausage'], ['pancakes', 'banana', 'watermelon']] },
]
export const sheetOf = (id: string) => SHEETS.find(s => s.cells.some(r => r.includes(id)))

const cut = new Map<string, Record<string, () => Group>>()
/** The builders of one loaded sheet, cut once and kept. */
export function sheetModels(sheet: GiftSheet, root: Group) {
  let m = cut.get(sheet.url)
  if (!m) { m = cutSheet(root, sheet.cells); cut.set(sheet.url, m) }
  return m
}

/**
 * Splits the sheet's one mesh into its cells: every triangle goes to the cell its centre falls in. Returns a builder per
 * gift id (each call gives a fresh group sharing the geometry and material).
 */
export function cutSheet(root: Group, cells: readonly (readonly string[])[]) {
  let mesh: Mesh | null = null
  root.updateMatrixWorld(true)
  root.traverse(o => { if (!mesh && (o as Mesh).isMesh) mesh = o as Mesh })
  if (!mesh) return {}
  const m = mesh as Mesh, geo = (m.geometry as BufferGeometry).clone().applyMatrix4(m.matrixWorld)
  geo.computeBoundingBox()
  const box = geo.boundingBox!, rows = cells.length, cols = cells[0].length
  const pos = geo.attributes.position, idx = geo.index
  const tri = (i: number) => (idx ? idx.getX(i) : i)
  const buckets: number[][] = Array.from({ length: rows * cols }, () => [])
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  for (let t = 0; t < (idx ? idx.count : pos.count) / 3; t++) {
    const i0 = tri(t * 3), i1 = tri(t * 3 + 1), i2 = tri(t * 3 + 2)
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2)
    const cx = (a.x + b.x + c.x) / 3, cy = (a.y + b.y + c.y) / 3
    const col = Math.min(cols - 1, Math.floor(((cx - box.min.x) / (box.max.x - box.min.x)) * cols))
    const row = Math.min(rows - 1, Math.floor(((cy - box.min.y) / (box.max.y - box.min.y)) * rows)) // the sheet's first row sits at its low y
    buckets[row * cols + col].push(i0, i1, i2)
  }
  const out: Record<string, () => Group> = {}
  cells.flat().forEach((id, k) => {
    const piece = compact(geo, buckets[k])
    out[id] = () => { const g = new Group(); const pm = new Mesh(piece, m.material as Material); pm.castShadow = pm.receiveShadow = true; g.add(pm); return unit(g) }
  })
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
