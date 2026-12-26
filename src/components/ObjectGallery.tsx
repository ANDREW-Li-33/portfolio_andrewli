import { useState } from 'react';
import { WAREVERSE_CARDS, massText, type WareverseCard } from '../data/wareverseCards';
import ObjectViewerDialog from './ObjectViewerDialog';

const FILTERS: { id: string; label: string; test: (c: WareverseCard) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'joints', label: 'With joints', test: (c) => c.joints > 0 },
  { id: 'wheeled', label: 'Wheeled', test: (c) => c.wheels > 0 },
  { id: 'rigid', label: 'Rigid', test: (c) => c.joints === 0 },
];

function kindText(c: WareverseCard) {
  if (!c.joints) return 'Rigid';
  const parts = [`${c.joints} joint${c.joints > 1 ? 's' : ''}`];
  if (c.closedLoop) parts.push('closed loop');
  if (c.wheels) parts.push(`${c.wheels} wheels`);
  return parts.join(', ');
}

/**
 * The 3D object gallery from the WareVerse project website. Cards are
 * plain images; three.js and the models load only when a visitor opens
 * an object (see ObjectViewerDialog).
 */
export default function ObjectGallery() {
  const [filterId, setFilterId] = useState('all');
  const [open, setOpen] = useState<number | null>(null);
  const filter = FILTERS.find((f) => f.id === filterId)!;

  return (
    <div className="object-gallery">
      <div className="object-filters" role="group" aria-label="Filter objects">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={f.id === filterId} onClick={() => setFilterId(f.id)}>
            {f.label} <span>{WAREVERSE_CARDS.filter(f.test).length}</span>
          </button>
        ))}
      </div>

      <div className="object-grid">
        {WAREVERSE_CARDS.map((c, i) => filter.test(c) && (
          <button key={c.id} type="button" className="object-card" onClick={() => setOpen(i)} aria-label={`View ${c.name} in 3D`}>
            <span className="object-card-thumb">
              <img src={`/images/wareverse/thumbs/${c.id}.webp`} alt="" loading="lazy" decoding="async" width={800} height={600} />
            </span>
            <span className="object-card-head">
              <span className="object-card-name">{c.name}</span>
              <span className="object-card-mass">{massText(c.massKg)}</span>
            </span>
            <span className="object-card-meta">{kindText(c)}</span>
            <span className="object-card-open" aria-hidden>View in 3D</span>
          </button>
        ))}
      </div>

      {open !== null && (
        <ObjectViewerDialog index={open} onNavigate={setOpen} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
