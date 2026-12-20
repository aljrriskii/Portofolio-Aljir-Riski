import { useEffect, useRef, useState } from 'react'
import { Award } from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc

export default function PdfThumbnail({ url, title }: { url: string; title: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function render() {
      try {
        const pdf = await pdfjsLib.getDocument(url).promise
        const page = await pdf.getPage(1)
        if (cancelled || !canvasRef.current) return

        const viewport = page.getViewport({ scale: 1.5 })
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        canvas.width = viewport.width
        canvas.height = viewport.height
        await page.render({ canvasContext: ctx, viewport }).promise
      } catch {
        if (!cancelled) setFailed(true)
      }
    }
    render()
    return () => { cancelled = true }
  }, [url])

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-stone-900 text-amber-400">
        <Award className="h-8 w-8" />
        <span className="text-xs font-medium text-stone-300">Buka PDF</span>
      </div>
    )
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label={title}
      className="h-full w-full bg-white object-contain"
    />
  )
}