import { useState } from 'react';
import Lightbox, { type LightboxMedia } from '../components/Lightbox';
import GalleryGrid from '../components/GalleryGrid';
import ObjectGallery from '../components/ObjectGallery';
import Slideshow from '../components/Slideshow';
import { img } from '../data/media';
import { useDocMeta } from '../hooks/useDocMeta';

// Media galleries — each array is shared between the on-page thumbnails or
// slideshow and the Lightbox so the two stay in sync by index. Images open
// enlarged; videos open with native controls so the viewer can scrub /
// pause / fullscreen.
const CAPTURE_MEDIA: LightboxMedia[] = [
  {
    src: '/images/lunar-lab/taobotics_geoscan.webp',
    alt: 'Taobotics GeoScan S1 sensing rig',
    caption: 'Taobotics GeoScan S1 device',
  },
  {
    kind: 'video',
    src: '/videos/lunar-lab/harrison_square_reconstruction.mp4',
    alt: "Rosbag playback in Georgia Tech's Harrison Square Plaza",
    caption: "Rosbag playback in Georgia Tech's Harrison Square Plaza",
  },
];

const TRISPLAT_MEDIA: LightboxMedia[] = [
  {
    kind: 'video',
    src: '/videos/lunar-lab/trisplat_labrandom.mp4',
    alt: 'TriSplat lab scene reconstruction',
    caption: 'TriSplat lab scene reconstruction results',
  },
];

const PINGS_MEDIA: LightboxMedia[] = [
  {
    kind: 'video',
    src: '/videos/lunar-lab/mesh_street_walkthrough.mp4',
    alt: "PINGS mesh reconstruction along Georgia Tech's Cherry Street",
    caption: "PINGS mesh reconstruction along Georgia Tech's Cherry Street",
  },
  {
    src: '/images/lunar-lab/street_walkthrough_3dgs.png',
    alt: '3D Gaussian splatting render of a street walkthrough',
    caption: "PINGS 3DGS render along Georgia Tech's Cherry Street",
  },
];

const ASSET_GEN_MEDIA: LightboxMedia[] = [
  {
    kind: 'video',
    src: '/videos/lunar-lab/yolo_sam2_capture.mp4',
    alt: 'YOLO11x-seg + SAM2 running over a capture',
    caption: 'YOLO11x-seg + SAM2 running over a capture',
  },
  {
    kind: 'video',
    src: '/videos/lunar-lab/physxomni_mujoco.mp4',
    alt: 'PhysX-Omni output assets in MuJoCo',
    caption: 'PhysX-Omni output assets dropped into MuJoCo',
  },
];

// WareVerse media, copied from the public project site.
const WAREVERSE_MEDIA: LightboxMedia[] = [
  {
    kind: 'video',
    src: '/videos/wareverse/warehouse_tour.mp4',
    alt: 'Humanoid robots working inside a reconstructed warehouse',
    caption: 'Humanoids working inside our reconstructed warehouse (simulation)',
  },
  {
    kind: 'video',
    src: '/videos/wareverse/humanoid_tasks.mp4',
    alt: 'Humanoid robots pushing and carrying reconstructed objects',
    caption: 'Pushing and carrying reconstructed objects (simulation)',
  },
];

const WAREVERSE_OBJECT_MEDIA: LightboxMedia[] = [
  {
    src: '/images/wareverse/object_pipeline_results.webp',
    alt: 'Object reconstruction stages for a tilt truck, step ladder, and utility cart',
  },
];

const BU_MEDIA: LightboxMedia[] = [
  { src: img('bu_1_cgxkhr'), alt: 'Pick and place SBA',   caption: 'My pick-and-place machine grabbing a penny' },
  { src: img('bu_5_i8wab4'), alt: 'Force-testing an SBA', caption: 'Force testing the SBA' },
  { src: img('bu_4_dracbs'), alt: 'Deflated SBA',         caption: 'Deflated SBA' },
  { src: img('bu_2_thgieu'), alt: 'Inflated SBA',         caption: 'Inflated SBA' },
];

/** Jump cards under the page title; `id` is the section each one scrolls to. */
const LABS = [
  { id: 'lunar-lab', name: 'Georgia Tech Lunar Lab', dates: 'Apr 2026 - Present', location: 'Atlanta, GA' },
  { id: 'boston-university', name: 'BU Morphable Biorobotics Lab', dates: 'Jun - Aug 2022', location: 'Boston, MA' },
];

/** Smooth-scrolls to a section or heading on this page. */
const jumpTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

/**
 * Research page — lab + research-team affiliations, reverse-chronological.
 * Short list for now, so no intro/sidebar — just the heading and the
 * role sections directly. Bring back the .about-top + TOC sidebar when
 * there are enough entries to justify it.
 */
export default function Research() {
  useDocMeta({
    title: 'Research: Andrew Li',
    description:
      "Andrew Li's research affiliations: Humanoid Robotics @ Georgia Tech, Lunar Lab, BU Morphable Biorobotics.",
    path: '/research',
  });

  // Single lightbox state shared across all galleries — holds the active
  // gallery's media plus the current index (or null when closed).
  const [lightbox, setLightbox] = useState<{ media: LightboxMedia[]; index: number } | null>(null);
  const openGallery = (media: LightboxMedia[]) => (index: number) => setLightbox({ media, index });

  return (
    <div className="section">
      <div className="container">
        <h1 className="section-title">Research</h1>

        <div className="lab-cards">
          {LABS.map((lab) => (
            <button key={lab.id} type="button" className="lab-card" onClick={() => jumpTo(lab.id)}>
              <span>
                <span className="lab-card-name">{lab.name}</span>
                <span className="lab-card-meta">{lab.dates} · {lab.location}</span>
              </span>
              <span className="arrow" aria-hidden>↓</span>
            </button>
          ))}
        </div>

        {/* === Lunar Lab === */}
        {/* Structured like the Sandia section on Experience: an intro
            .subsection row, then "Current Results" (WareVerse), then "Initial
            Exploration" (each topic's text above its slideshow).
            All media opens in the shared Lightbox: images enlarge, videos
            open with native scrub controls. */}
        <section id="lunar-lab">
          <div className="subsection" style={{ gridTemplateColumns: '1fr' }}>
            <div>
              <h2>
                <a
                  className="text-link"
                  href="https://sites.gatech.edu/lunarlab/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Georgia Tech Lunar Lab
                </a>, Warehouse Real2Sim Project{' '}
                <span className="badge">Active</span>
              </h2>
              <div className="meta">Research Assistant · Georgia Tech Lunar Lab</div>
             
              <div className="jump-links">
                <button type="button" className="cta outline" onClick={() => jumpTo('current-results')}>
                  Current Results <span className="arrow">↓</span>
                </button>
                <button type="button" className="cta outline" onClick={() => jumpTo('initial-exploration')}>
                  Initial Exploration <span className="arrow">↓</span>
                </button>
              </div>
            </div>
          </div>

          <hr className="divider divider-tight" />

          <h3 id="current-results" className="detail-h2">Current Results</h3>

          <div className="stacked-topics">
            {/* --- WareVerse overview --- */}
            <div className="subsection stacked">
              <div>
                <div className="detail-h3">
                  WareVerse: From Seeing to Interacting via Digital Twin Refinement for Warehouse Humanoids{' '}
                  <span className="badge">Under review</span>
                </div>
                <p>
                  I worked on WareVerse with PhD student{' '}
                  <a
                    className="text-link"
                    href="https://junshao0104.github.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lingjun Zhao
                  </a>,{' '}
                  <a
                    className="text-link"
                    href="https://scholar.google.com/citations?user=iyo0PJ4AAAAJ&hl=en"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Yanwei Du
                  </a>, and PI{' '}
                  <a
                    className="text-link"
                    href="https://ganlumomo.github.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Lu Gan
                  </a>.
                </p>
                <p>
                  WareVerse is a <strong>real2sim2real framework</strong> that builds digital twins of real warehouses for
                  humanoid robots. It works in three stages: reconstructing the warehouse scene, reconstructing the objects
                  inside it, and refining the physics (ex. mass and friction values) of the robot and objects from a few interactions.
                </p>
                <p>
                  My main work on this project was on <strong>stage 2 (object reconstruction)</strong> and
                  the <strong>project website</strong>. The paper is currently under review.
                </p>
                <div className="jump-links">
                  <a
                    className="cta outline"
                    href="https://lunarlab-gatech.github.io/WareVerse/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Project website <span aria-hidden>↗</span>
                  </a>
                </div>
              </div>
              <Slideshow media={WAREVERSE_MEDIA} onOpen={openGallery(WAREVERSE_MEDIA)} label="WareVerse overview" />
            </div>

            {/* --- WareVerse stage 2 --- */}
            <div className="subsection stacked">
              <div>
                <div className="detail-h3">Stage 2: Object reconstruction</div>
                <p>
                  Stage 2 automatically turns scanned objects into <strong>simulation-ready assets</strong> that can be used for robotic manipulation training tasks. In addition to being photorealistic and geometrically grounded by LiDAR point clouds, this system also automatically creates articulable joints. 
                  To generate an object, we first segment it in the camera images, and <a className="text-link" href="https://github.com/devinli123/MV-SAM3D" target="_blank" rel="noopener noreferrer">MV-SAM3D</a> then generates an initial textured mesh. Then, the size of the object is scaled using LiDAR point cloud measurements. Next, a <strong>VLM agent</strong> agentically refines the mesh in Blender supervised against
                  LiDAR and RGB camera data, and adds working joints to articulated objects. Finally, <a className="text-link" href="https://research.nvidia.com/labs/sil/projects/vomp/" target="_blank" rel="noopener noreferrer">VoMP</a> and a VLM estimate
                  physical properties such as mass and friction.
                </p>
              </div>
              <Slideshow media={WAREVERSE_OBJECT_MEDIA} onOpen={openGallery(WAREVERSE_OBJECT_MEDIA)} label="WareVerse object reconstruction" />
            </div>

            {/* --- WareVerse 3D gallery --- */}
            <div className="subsection stacked">
              <div>
                <div className="detail-h3">3D object gallery</div>
                <p>
                  These are the 14 objects we reconstructed. Select one to view it in 3D, move its joints, and see its input
                  photos and a simulation clip. Mass and friction are initial estimates, before interaction refinement.
                </p>
              </div>
              <ObjectGallery />
            </div>
          </div>

          <hr className="divider divider-tight" />

          <h3 id="initial-exploration" className="detail-h2">Initial Exploration</h3>
          <p className="detail-lede">
            My initial work began with exploring suitable 3D reconstruction methods for large
            environments utilizing LiDAR point clouds and RGB camera streams as input, as well as
            creating a prototype for the object reconstruction pipeline.
          </p>

          {/* One continuous write-up: each topic's text sits directly
              above its own media. */}
          <div className="stacked-topics">
            {/* --- GeoScan data capture --- */}
            <div className="subsection stacked">
              <div>
                <p>
                  For rosbag data collection, I used a handheld scanner with a LiDAR sensor, two fisheye RGB cameras, and an IMU in various real-world environments.
                  Camera poses were calculated using FAST-LIVO2 odometry.
                </p>
              </div>
              <Slideshow media={CAPTURE_MEDIA} onOpen={openGallery(CAPTURE_MEDIA)} label="Data capture" />
            </div>

            {/* The two reconstruction methods sit side by side. */}
            <div className="topic-pair">
              {/* --- TriSplat feed-forward reconstruction --- */}
              <div className="subsection stacked">
                <div>
                  <div className="detail-h3">Feed-forward reconstruction: TriSplat</div>
                  <p>
                    To begin, I experimented with{' '}
                    <a
                      className="text-link"
                      href="https://arxiv.org/pdf/2605.26115"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      TriSplat
                    </a>,
                  a <strong>feed-forward reconstruction
                    model</strong> that can recreate a realistic triangle mesh scene in a single forward pass using only RGB images. However, results were not good enough to be used for large-scale reconstruction, especially considering no LiDAR input is used. 

                  </p>
                </div>
                <Slideshow media={TRISPLAT_MEDIA} onOpen={openGallery(TRISPLAT_MEDIA)} label="TriSplat reconstruction" />
              </div>

              {/* --- PINGS scene reconstruction --- */}
              <div className="subsection stacked">
                <div>
                  <div className="detail-h3">Neural mapping with PINGS</div>
                  <p>
                    <a
                      className="text-link"
                      href="https://www.ipb.uni-bonn.de/wp-content/papercite-data/pdf/pan2025rss.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      PINGS
                    </a>{' '}
                    is a point-based implicit neural map that uses {' '}
                    <strong>3D Gaussian splatting</strong> and {' '}
                    <strong>SDFs</strong> to supervise each other to improve performance. To test this, I built the <strong>rosbag to PINGS data pipeline</strong>, including
                      rosbag conversion into KITTI-style sequences and a custom dataloader.
                  </p>
                </div>
                <Slideshow media={PINGS_MEDIA} onOpen={openGallery(PINGS_MEDIA)} label="PINGS neural mapping" />
              </div>
            </div>

            {/* --- YOLO + SAM2 + PhysX-Omni asset generation --- */}
            <div className="subsection stacked">
              <div>
                <div className="detail-h3">Physics-aware object reconstruction with YOLO11x + SAM2 + PhysX-Omni</div>
                <p>
                  For object reconstruction, my first approach was to use <strong>YOLO11x-seg</strong> to detect and track object instances, then pick each object's
                    most confident frame from those detections. Then, <strong>SAM2</strong> segmented a clean crop of the object, which was fed into {' '}
                    <a
                      className="text-link"
                      href="https://arxiv.org/abs/2605.21572"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      PhysX-Omni
                    </a>
                    . PhysX-Omni is able to generate a
                    sim-ready asset, including URDF/MJCF, mesh, textures, and
                    physical properties (Young's modulus, density) from a single image. Results were not photorealistic nor geometrically grounded, but proved that a system following these general steps could work.
                </p>
              </div>
              <Slideshow media={ASSET_GEN_MEDIA} onOpen={openGallery(ASSET_GEN_MEDIA)} label="Physics-aware object reconstruction" />
            </div>
          </div>
        </section>

        <hr className="divider" />

        {/* === BU Morphable Biorobotics Lab === */}
        <section id="boston-university" className="subsection reverse">
          <GalleryGrid media={BU_MEDIA} onOpen={openGallery(BU_MEDIA)} />
          <div>
            <h2>BU Morphable Biorobotics Lab</h2>
            <div className="meta">Research Assistant · Jun - Aug 2022</div>
            <p>
            Through Boston University's RISE program, I completed a six-week internship as a 
            research assistant in the Morphable Biorobotics Lab. 
            Working under Dr. Tommaso Ranzani and PhD candidate Jacob Rogatinsky, 
            I investigated the applications of soft robotic actuators in minimally invasive cardiac surgery.
            </p>
            <div className="label">This work involved</div>
            <ul>
              <li>Fabricating SBAs (Stacked Balloon Actuators) using a laser cutter, heat press, and Teflon layering</li>
              <li>Designing, fabricating, and programming a pick-and-place machine featuring an SBA end effector</li>
              <li>Conducting strength testing across inflation pressures</li>
              <li>Programming SBA control via a Wii nunchuck for live demos</li>
            </ul>
          </div>
        </section>
      </div>

      <Lightbox
        media={lightbox?.media ?? []}
        index={lightbox?.index ?? null}
        onClose={() => setLightbox(null)}
        onNavigate={(index) => setLightbox((lb) => (lb ? { ...lb, index } : lb))}
      />
    </div>
  );
}
