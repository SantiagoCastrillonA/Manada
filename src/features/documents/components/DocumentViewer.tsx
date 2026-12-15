import { X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Button } from '@/components/ui/button'
import { usePetFileUrl } from '@/lib/storage'
import { docStrings as t } from '../strings'

const MAX_SCALE = 5
const clamp = (s: number) => Math.min(MAX_SCALE, Math.max(1, s))
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y)

/** Full-screen image viewer: pinch / double tap / buttons to zoom, drag to pan when zoomed. */
export function DocumentViewer({
  path,
  title,
  onClose,
}: {
  path: string
  title: string
  onClose: () => void
}) {
  const url = usePetFileUrl(path)
  const root = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [tf, setTf] = useState({ s: 1, x: 0, y: 0 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef(0)
  const lastTap = useRef({ time: 0, x: 0, y: 0 })

  // Lock background scroll and give the focus back to the opener on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      opener?.focus?.()
    }
  }, [])

  const zoomBy = (factor: number) =>
    setTf((p) => {
      const s = clamp(p.s * factor)
      return s === 1 ? { s: 1, x: 0, y: 0 } : { ...p, s }
    })
  const reset = () => setTf({ s: 1, x: 0, y: 0 })

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab') return
    const items = [...(root.current?.querySelectorAll<HTMLElement>('button:not(:disabled)') ?? [])]
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  function onPointerDown(e: PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = dist(a, b)
    }
  }

  function onPointerMove(e: PointerEvent) {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const d = dist(a, b)
      if (pinch.current) zoomBy(d / pinch.current)
      pinch.current = d
    } else if (pointers.current.size === 1) {
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      setTf((p) => (p.s > 1 ? { ...p, x: p.x + dx, y: p.y + dy } : p))
    }
  }

  function onPointerUp(e: PointerEvent) {
    const wasSingle = pointers.current.size === 1
    pointers.current.delete(e.pointerId)
    pinch.current = 0
    if (!wasSingle) return
    const now = Date.now()
    const tap = lastTap.current
    if (now - tap.time < 300 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 30) {
      setTf((p) => (p.s > 1 ? { s: 1, x: 0, y: 0 } : { ...p, s: 2.5 }))
      lastTap.current = { time: 0, x: 0, y: 0 }
    } else lastTap.current = { time: now, x: e.clientX, y: e.clientY }
  }

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-50 flex flex-col bg-black/95"
    >
      <div className="flex items-center justify-between gap-2 p-2">
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="icon"
            aria-label={t.viewer.zoomOut}
            onClick={() => zoomBy(1 / 1.5)}
          >
            <span aria-hidden="true" className="text-xl">
              −
            </span>
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label={t.viewer.zoomIn}
            onClick={() => zoomBy(1.5)}
          >
            <span aria-hidden="true" className="text-xl">
              +
            </span>
          </Button>
          <Button variant="secondary" onClick={reset}>
            {t.viewer.reset}
          </Button>
        </div>
        <Button ref={closeBtn} variant="secondary" onClick={onClose}>
          <X aria-hidden="true" />
          {t.viewer.close}
        </Button>
      </div>
      <div
        className="flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {url.isPending && (
          <p role="status" className="text-white">
            …
          </p>
        )}
        {url.data && (
          <img
            src={url.data}
            alt={t.viewer.imageAlt(title)}
            draggable={false}
            className="max-h-full max-w-full select-none"
            style={{ transform: `translate(${tf.x}px, ${tf.y}px) scale(${tf.s})` }}
          />
        )}
      </div>
    </div>
  )
}
