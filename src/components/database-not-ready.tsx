import { Database } from 'lucide-react'

/** Shown on every route until `npm run db:setup` has been run. */
export function DatabaseNotReady() {
  return (
    <div className="max-w-3xl">
      <h1 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-chalk">
        <Database size={18} aria-hidden style={{ color: 'var(--ochre)' }} />
        The database is not set up yet
      </h1>

      <p className="prose-lab mt-3 text-chalk-dim">
        Lab keeps everything in one SQLite file, and it has not been created. Run this once in the
        project folder, then reload this page:
      </p>

      <pre className="verbatim mt-3 rounded border p-3" style={{ background: 'var(--ink)' }}>
        npm run db:setup
      </pre>

      <p className="prose-lab mt-3 text-chalk-dim">
        It creates <code className="verbatim">data/lab.db</code>, applies the schema and seeds the
        course, the concept register and the source library. It is safe to run again at any time:
        it never duplicates a row or overwrites one you have edited.
      </p>
    </div>
  )
}
