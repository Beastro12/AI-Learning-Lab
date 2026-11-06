'use client'

import { useEffect } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // The server-side message is redacted in production; the terminal running
    // the dev server has the full one.
    console.error(error)
  }, [error])

  return (
    <div className="max-w-3xl">
      <h1 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-chalk">
        <AlertTriangle size={18} aria-hidden style={{ color: 'var(--rust)' }} />
        Something went wrong
      </h1>

      <p className="prose-lab mt-3 text-chalk-dim">
        The full error is in the terminal running <code className="verbatim">npm run dev</code> —
        a production build redacts it here.
        {error.digest ? ` Reference: ${error.digest}.` : ''}
      </p>

      <button type="button" className="btn btn-primary mt-4" onClick={reset}>
        <RotateCcw size={13} aria-hidden />
        Try this page again
      </button>
    </div>
  )
}
