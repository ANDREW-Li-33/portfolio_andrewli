import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { WAREVERSE_CARDS, massText } from '../data/wareverseCards';
import type { ObjectEntry, ObjectJoint, ObjectViewer, ViewerMode } from '../lib/objectViewer';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons';

const DEG = 180 / Math.PI;
const VIEWS_MS = 1800;
const MODES: { id: ViewerMode; label: string }[] = [
  { id: 'texture', label: 'Texture' },
  { id: 'parts', label: 'Parts' },
  { id: 'collision', label: 'Collision' },
];

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// three.js and the full object data are separate chunks: they download on
// the first open, not with the page.
const loadViewerModule = () => import('../lib/objectViewer.js');
const loadObjects = () =>
  import('../data/wareverseObjects.json').then((m) => m.default as unknown as ObjectEntry[]);

interface ObjectViewerDialogProps {
  /** Index into WAREVERSE_CARDS. */
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
}

/**
 * The 3D viewer: drag to rotate, move the joints, and switch between the
 * textured mesh, its parts, and its collision hulls. A native modal
 * <dialog>, so focus stays inside it and Esc closes it.
 */
export default function ObjectViewerDialog({ index, onNavigate, onClose }: ObjectViewerDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [viewer, setViewer] = useState<ObjectViewer | null>(null);
  const [objects, setObjects] = useState<ObjectEntry[] | null>(null);
  const [readyId, setReadyId] = useState<string | null>(null);
  const [status, setStatus] = useState('Loading model…');
  const [mode, setMode] = useState<ViewerMode>('texture');

  const count = WAREVERSE_CARDS.length;
  const card = WAREVERSE_CARDS[index];
  const object = objects?.find((o) => o.id === card.id) ?? null;
  const step = (delta: number) => onNavigate((index + delta + count) % count);

  // Open as a modal, and lock .site: it is the scroll container.
  useEffect(() => {
    const dialog = dialogRef.current!;
    const site = document.querySelector('.site') as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    if (site) site.style.overflow = 'hidden';
    return () => { if (site) site.style.overflow = ''; };
  }, []);

  // One viewer (one WebGL context) for as long as the dialog is open.
  useEffect(() => {
    let cancelled = false;
    let instance: ObjectViewer | null = null;
    Promise.all([loadViewerModule(), loadObjects()])
      .then(([module, data]) => {
        if (cancelled || !canvasRef.current) return;
        instance = new module.ObjectViewer(canvasRef.current);
        instance.start();
        setObjects(data);
        setViewer(instance);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setStatus('The 3D viewer could not start in this browser.');
      });
    return () => {
      cancelled = true;
      instance?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!viewer || !object) return;
    let cancelled = false;
    setReadyId(null);
    setStatus('Loading model…');
    viewer
      .load(object, (f) => { if (!cancelled) setStatus(`Loading model… ${Math.round(f * 100)}%`); })
      .then((ok) => { if (ok && !cancelled) setReadyId(object.id); })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setStatus('The model could not be loaded.');
      });
    return () => { cancelled = true; };
  }, [viewer, object]);

  useEffect(() => { viewer?.setMode(mode); }, [viewer, mode]);

  const ready = readyId === card.id;

  return (
    <dialog
      ref={dialogRef}
      className="object-viewer"
      aria-label={`${card.name}, 3D viewer`}
      onClose={onClose}
      onClick={(e) => { if (e.target === dialogRef.current) dialogRef.current.close(); }}
      onKeyDown={(e) => {
        // A focused slider or video uses the arrow keys itself.
        if (['INPUT', 'VIDEO'].includes((e.target as HTMLElement).tagName)) return;
        if (e.key === 'ArrowLeft') step(-1);
        else if (e.key === 'ArrowRight') step(1);
      }}
    >
      <div className="object-viewer-grid">
        <div className="object-viewer-stage">
          <div className="object-viewer-canvas" ref={canvasRef} />
          {!ready && <p className="object-viewer-status" role="status">{status}</p>}
          <div className="object-filters object-viewer-modes" role="group" aria-label="Display mode">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={m.id === mode}
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="object-viewer-hint" aria-hidden>Drag to rotate, scroll to zoom. Grid squares are 10 cm.</p>
          <div className="object-viewer-nav">
            <button type="button" className="slideshow-nav" onClick={() => step(-1)} aria-label="Previous object">
              <ChevronLeftIcon />
            </button>
            <span>{index + 1} / {count}</span>
            <button type="button" className="slideshow-nav" onClick={() => step(1)} aria-label="Next object">
              <ChevronRightIcon />
            </button>
            <button type="button" className="object-btn" onClick={() => viewer?.resetView()}>Reset view</button>
          </div>
        </div>

        <aside className="object-viewer-panel" key={card.id}>
          <div className="object-viewer-head">
            <h2>{card.name}</h2>
            <button type="button" className="slideshow-nav" onClick={() => dialogRef.current?.close()} aria-label="Close the viewer">
              <CloseIcon />
            </button>
          </div>
          {object && <Specs object={object} />}
          {ready && viewer && object && object.joints.length > 0 && <Joints object={object} viewer={viewer} />}
          {object && <InputPhotos object={object} />}
          {object?.clip && <SimClip object={object} />}
        </aside>
      </div>
    </dialog>
  );
}

function Specs({ object }: { object: ObjectEntry }) {
  const s = object.stats;
  const rows = [
    ['Size', `${s.size_m.map((n) => n.toFixed(2)).join(' × ')} m`],
    ['Mass prior', massText(s.mass_kg)],
    ['Friction prior', s.friction.toFixed(2)],
    ['Parts', s.parts],
    ['Joints', s.joints],
    ['Collision hulls', s.collision_hulls],
    ['Triangles', s.triangles.toLocaleString('en-US')],
  ];
  return (
    <dl className="object-specs">
      {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}

// One control per joint group (e.g. all caster wheels), or one per joint.
// Loop followers get no control: the joint that drives the loop moves them.
function controlsFor(object: ObjectEntry, viewer: ObjectViewer, each: boolean) {
  const groups = new Map<string, ObjectJoint[]>();
  for (const j of object.joints) {
    if (viewer.isFollower(j.name)) continue;
    const key = each ? j.name : j.group;
    groups.set(key, [...(groups.get(key) ?? []), j]);
  }
  return [...groups].map(([key, joints]) => {
    const ranges = joints.map((j) => j.range).filter((r): r is [number, number] => r !== null);
    const free = ranges.length < joints.length;
    const loop = object.loops.find((l) => joints.some((j) => j.name === l.driver));
    return {
      key,
      joints,
      label: joints.length > 1 ? `${key} (×${joints.length})` : joints[0].label,
      slide: joints[0].type === 'slide',
      min: free ? -Math.PI : Math.min(...ranges.map((r) => r[0])),
      max: free ? Math.PI : Math.max(...ranges.map((r) => r[1])),
      note: loop ? `Moves ${loop.followers.length} linked parts.` : null,
    };
  });
}

function Joints({ object, viewer }: { object: ObjectEntry; viewer: ObjectViewer }) {
  const [each, setEach] = useState(false);
  const [animating, setAnimating] = useState(false);
  // The viewer owns the joint values. This redraws the sliders from them.
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const controls = useMemo(() => controlsFor(object, viewer, each), [object, viewer, each]);

  useEffect(() => {
    viewer.onTick = redraw;
    return () => { viewer.onTick = null; };
  }, [viewer]);

  const animate = (on: boolean) => { viewer.setAnimating(on); setAnimating(on); };

  return (
    <section>
      <h3>Joints</h3>
      <div className="object-joint-tools">
        <button type="button" className="object-btn" aria-pressed={animating} onClick={() => animate(!animating)}>
          {animating ? 'Stop' : 'Animate'}
        </button>
        <button type="button" className="object-btn" onClick={() => { animate(false); viewer.resetJoints(); redraw(); }}>
          Reset
        </button>
        <label><input type="checkbox" checked={each} onChange={(e) => setEach(e.target.checked)} /> Each joint</label>
      </div>
      {controls.map((c) => {
        const value = viewer.getJoint(c.joints[0].name);
        const scale = c.slide ? 1 : DEG;
        const light = (on: boolean) => viewer.highlight(c.joints.map((j) => j.body), on);
        return (
          <div className="object-joint" key={c.key} onPointerEnter={() => light(true)} onPointerLeave={() => light(false)}>
            <div>
              <span>{c.label}</span>
              <output>{c.slide ? `${(value * 100).toFixed(1)} cm` : `${Math.round(value * DEG)}°`}</output>
            </div>
            <input
              type="range"
              aria-label={c.label}
              min={c.min * scale}
              max={c.max * scale}
              step={c.slide ? 0.001 : 0.5}
              value={value * scale}
              onFocus={() => light(true)}
              onBlur={() => light(false)}
              onChange={(e) => {
                if (animating) animate(false);
                for (const j of c.joints) viewer.setJoint(j.name, Number(e.target.value) / scale);
                redraw();
              }}
            />
            {c.note && <p>{c.note}</p>}
          </div>
        );
      })}
    </section>
  );
}

// The photos the object was reconstructed from. They advance on their own,
// unless the visitor asks for reduced motion.
function InputPhotos({ object }: { object: ObjectEntry }) {
  const [i, setI] = useState(0);
  const count = object.views.length;

  useEffect(() => {
    if (count < 2) return;
    new Image().src = object.views[(i + 1) % count]; // so the change has no delay
    if (reducedMotion()) return;
    const timer = setTimeout(() => setI((i + 1) % count), VIEWS_MS);
    return () => clearTimeout(timer);
  }, [i, count, object]);

  return (
    <section>
      <h3>Input photos</h3>
      {count === 0 ? <p>Input photos unavailable</p> : (
        <div className="object-photos">
          <img src={object.views[i]} alt={`${object.name}: input view ${i + 1}`} />
          <button type="button" onClick={() => setI((i - 1 + count) % count)} aria-label="Previous input photo"><ChevronLeftIcon /></button>
          <button type="button" onClick={() => setI((i + 1) % count)} aria-label="Next input photo"><ChevronRightIcon /></button>
          <span>{i + 1} / {count}</span>
        </div>
      )}
    </section>
  );
}

function SimClip({ object }: { object: ObjectEntry }) {
  const still = reducedMotion();
  return (
    <section>
      <h3>MuJoCo simulation</h3>
      <video
        src={object.clip!.src}
        poster={object.clip!.poster}
        aria-label={`${object.name} in MuJoCo`}
        autoPlay={!still}
        controls={still}
        muted
        loop
        playsInline
      />
    </section>
  );
}
