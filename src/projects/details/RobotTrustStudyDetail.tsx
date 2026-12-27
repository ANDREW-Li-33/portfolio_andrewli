import { useState } from 'react';
import Lightbox, { type LightboxMedia } from '../../components/Lightbox';
import GalleryGrid from '../../components/GalleryGrid';

const ROBOT_MEDIA: LightboxMedia[] = [
  {
    kind: 'video',
    src: '/videos/robot-trust-study/robot_orbit.mp4',
    alt: 'Camera circling the simulated delivery robot',
    caption: 'The delivery robot modeled in MuJoCo',
    aspectRatio: '16 / 9',
  },
  {
    src: '/images/robot-trust-study/robot_detour.jpg',
    alt: 'Delivery robot driving around a traffic cone on a simulated sidewalk',
    caption: 'Detouring around a cone in the street scene',
    aspectRatio: '16 / 9',
  },
];

const STIMULI_MEDIA: LightboxMedia[] = [
  {
    kind: 'video',
    src: '/videos/robot-trust-study/correct_detailed.mp4',
    alt: 'Study video: the robot re-routes around real obstacles',
    caption: 'Correct: the robot re-routes around real obstacles',
    aspectRatio: '16 / 9',
  },
  {
    kind: 'video',
    src: '/videos/robot-trust-study/incorrect_detailed.mp4',
    alt: 'Study video: the robot re-routes on an empty sidewalk',
    caption: 'Incorrect: same route and same words with nothing actually in the path',
    aspectRatio: '16 / 9',
  },
];

const TRUST_MEDIA: LightboxMedia[] = [
  {
    src: '/images/robot-trust-study/trust_scores.webp',
    alt: 'Trust scores at baseline, after correct decisions, and after incorrect decisions for each reasoning depth',
    caption: 'Trust before and after each video. Gray lines are participants; markers are group means with 95% confidence intervals',
    aspectRatio: '2140 / 770',
  },
];

const RATINGS_MEDIA: LightboxMedia[] = [
  {
    src: '/images/robot-trust-study/robot_ratings.webp',
    alt: 'Ratings of robot competence, confidence, and usefulness for each reasoning depth',
    caption: 'Ratings of the robot by reasoning depth. Markers are means with 95% confidence intervals',
    aspectRatio: '2140 / 705',
  },
];

export default function RobotTrustStudyDetail() {
  const [lightbox, setLightbox] = useState<{ media: LightboxMedia[]; index: number } | null>(null);
  const openGallery = (media: LightboxMedia[]) => (index: number) => setLightbox({ media, index });

  return (
    <>
      <section className="subsection">
        <div>
          <div className="label">Motivation</div>
          <p>
            For CS 7633 (Human-Robot Interaction) at Georgia Tech, my teammates and I ran a 30-person
            user study on how the depth of a delivery robot's reasoning affects trust after correct and incorrect
            navigation decisions. As robots begin to integrate large language models to explain actions, answers to these types of questions will provide valuable insight into what robotic developers should prioritize in terms of robot explainability.
          </p>


          <div className="label">Main findings</div>
          <ul>
            <li><strong>Correct/incorrect decision results impacted trust the most.</strong> Trust was 25.5 points lower (out of 100) after incorrect decisions than after correct ones (p &lt; .001).</li>
            <li><strong>More explanation detail did not significantly reduce the loss of trust.</strong> The drop in trust was similar at every reasoning depth (p = .84).</li>
            <li><strong>Detail made the robot sound confident even when it was wrong.</strong></li>
          </ul>
        </div>
        <GalleryGrid media={ROBOT_MEDIA} onOpen={openGallery(ROBOT_MEDIA)} variant="cols-1" />
      </section>

      <hr className="divider" />

      <section>
        <h2 className="detail-h2">Simulation + Study Videos</h2>
        <p className="detail-lede">
          We built a 4-wheeled delivery robot and a city street in <strong>MuJoCo</strong> and rendered six videos in the simulation. There were two levels of correctness (correct vs. incorrect) for each of three reasoning depths. In each video, the robot
          makes one delivery and re-routes three times. Between videos, only the
          obstacles and the robot's words change.
        </p>

        <GalleryGrid media={STIMULI_MEDIA} onOpen={openGallery(STIMULI_MEDIA)} />

        <div className="label">Three levels of reasoning</div>
        <ul>
          <li><strong>No reasoning:</strong> “Re-routing.”</li>
          <li><strong>Short reasoning:</strong> “Re-routing because the path ahead of me is blocked.”</li>
          <li><strong>Detailed reasoning:</strong> “Re-routing: LiDAR detected a cone 2 meters ahead. Alternate path adds 10 seconds of travel time.”</li>
        </ul>
      </section>

      <hr className="divider" />

      <section>
        <h2 className="detail-h2">Study Design</h2>
        <p className="detail-lede">
          The study used a <strong>3 × 2 mixed design</strong>. Each participant was randomly assigned one reasoning depth and
          watched both a correct and an incorrect video, in random order, while acting as the robot's remote supervisor.
        </p>
        <ul>
          <li><strong>Trust:</strong> the 14-item Trust Perception Scale for HRI, measured at baseline and after each video</li>
          <li><strong>Ratings:</strong> how competent, confident, and useful the robot seemed after each video</li>
          <li><strong>Manipulation checks:</strong> how detailed the explanations felt, and whether anything was blocking the path</li>
          <li><strong>Analysis:</strong> mixed ANOVA on the change in trust from baseline, plus an exploratory ANCOVA controlling for baseline trust</li>
        </ul>
      </section>

      <hr className="divider" />

      <section>
        <h2 className="detail-h2">Results</h2>

        <p className="detail-lede">
          Compared to baseline levels of trust (recorded by the participant before watching the videos), trust rose 8.3 points after correct decisions and fell 17.1 points after incorrect decisions.
          26 of the 30 participants trusted the robot less after it was wrong. The gap between correct and incorrect was 28.6 points
          with no reasoning, 23.7 with short reasoning, and 24.1 with detailed reasoning.
        </p>
        <GalleryGrid media={TRUST_MEDIA} onOpen={openGallery(TRUST_MEDIA)} variant="cols-1" />

        <p className="detail-lede">
          With detailed reasoning, the robot's mean confidence rating was 4.2 out of 5 whether it was right or wrong.
          The exploratory analysis also suggested that detailed reasoning may raise trust overall (p = .037), but this result did
          not hold across every subset of the data.
        </p>
        <GalleryGrid media={RATINGS_MEDIA} onOpen={openGallery(RATINGS_MEDIA)} variant="cols-1" />
      </section>

      <hr className="divider" />

      <section>
        <h2 className="detail-h2">Main Takeaways</h2>
        <ul>
          <li>
            <strong>Prioritize correct decisions.</strong> None of the reasoning depths tested significantly reduced the loss of
            trust associated with incorrect decisions.
          </li>
          <li>
            <strong>Provide useful and verifiable information.</strong> Naming an object or a distance gives users something to
            check. While both short and detailed reasoning were perceived as more useful than no reasoning, additional detail
            didn't significantly improve perceived usefulness.
          </li>
          <li>
            <strong>Show uncertainty.</strong> Detailed reasoning can make a robot appear confident even when it is wrong. Robots
            could communicate uncertainty alongside their reasoning to avoid appearing more confident than their performance
            warrants.
          </li>
        </ul>

      </section>

      <Lightbox
        media={lightbox?.media ?? []}
        index={lightbox?.index ?? null}
        onClose={() => setLightbox(null)}
        onNavigate={(index) => setLightbox((lb) => (lb ? { ...lb, index } : lb))}
      />
    </>
  );
}
