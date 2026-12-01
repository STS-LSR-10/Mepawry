'use client'
// app/[slug]/Epitaph.tsx — The epitaph under the name: two lines at first, so the shrine fits on a phone screen
// without scrolling; tap it for the rest.

import { useState } from 'react'
import { Translatable } from '@/components/ui/Translatable'

export function Epitaph({ text, petId }: { text: string; petId: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mx-auto mt-2 max-w-[40ch] cursor-pointer" onClick={e => { if ((e.target as HTMLElement).tagName === 'P') setOpen(o => !o) }}>
      <Translatable text={text} source={{ kind: 'epitaph', id: petId }} quote light
        className={`font-serif text-base italic text-[#FAF7F2]/85 sm:text-lg ${open ? '' : 'line-clamp-2'}`} />
    </div>
  )
}
