// Temporary design preview of every cat pose. Deleted after review.
import { createRoot } from 'react-dom/client'
import './index.css'
import CatSvg from './components/ui/BottomScreenCat/CatSvg'
import type { CatState } from './components/ui/BottomScreenCat/catConfig'

if (location.search.includes('dark')) document.documentElement.classList.add('dark')

const cells: { label: string; state: CatState; petted?: boolean }[] = [
  { label: 'walking', state: 'walking' },
  { label: 'idle', state: 'idle' },
  { label: 'sitting', state: 'sitting' },
  { label: 'sitting (petted)', state: 'sitting', petted: true },
  { label: 'grooming', state: 'grooming' },
  { label: 'loafing', state: 'loafing' },
  { label: 'sleeping', state: 'sleeping' },
  { label: 'stretching', state: 'stretching' },
]

createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 330px)', gap: 14, padding: 14, background: 'var(--bg)', minHeight: '100vh' }}>
    <style>{`.big svg { width: 300px !important; height: 225px !important; }`}</style>
    {cells.map((c) => (
      <div key={c.label} className="big" style={{ background: 'var(--surface)', borderRadius: 18, padding: 12 }}>
        <div style={{ font: '600 13px system-ui', color: 'var(--text-muted)' }}>{c.label}</div>
        <div style={{ borderBottom: '1px solid var(--hairline)' }}>
          <CatSvg state={c.state} petted={c.petted} />
        </div>
      </div>
    ))}
  </div>
)
