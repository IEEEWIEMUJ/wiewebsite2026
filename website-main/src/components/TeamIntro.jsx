import React, { useState, useEffect, useRef } from 'react';
import landingWide from '../assets/teams_landing_wide.webp';
import landingSmall from '../assets/teams_landing_small.webp';
import { useScrollStore } from '../store/useScrollStore';
import { preloaderOpening } from '../lib/preloader';
import { createWave } from './introWave';
import './TeamIntro.css';

// Start the download as soon as this file loads (other pages prefetch it in the background)
const landingImage = new Image();
landingImage.fetchPriority = 'high';
landingImage.src = window.innerWidth < 768 ? landingSmall : landingWide;

const MAX_PHOTO_WAIT = 2000; // on a slow network, don't hold the page for the photo
const WAVE_TIME = 1150; // the colour spreading over the photo and the title
const REST_TIME = 300; // everything in colour, before the page opens
const LEAVE_TIME = 650;

const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
// Resolves once the page behind has finished building, so nothing competes with the animation
const whenQuiet = () => new Promise((done) => {
  if (window.requestIdleCallback) window.requestIdleCallback(done, { timeout: 700 });
  else setTimeout(done, 200);
});
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);

const TeamIntro = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);
  const introRef = useRef(null);
  const canvasRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const setTeamIntroComplete = useScrollStore(state => state.setTeamIntroComplete);

  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    let cancelled = false;
    let frame;
    let leaving;
    const intro = introRef.current;
    const canvas = canvasRef.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // The photo and the letters read the same clock, so the wave moves through both together
    const spread = (draw) => new Promise((done) => {
      let start;
      const tick = (now) => {
        start ??= now;
        const t = calm ? 1 : Math.min((now - start) / WAVE_TIME, 1);
        const reach = ease(t) * 1.3;
        draw?.(reach);
        intro.style.setProperty('--colour-reach', `${(reach * 100).toFixed(1)}%`);
        if (t < 1) frame = requestAnimationFrame(tick);
        else done();
      };
      frame = requestAnimationFrame(tick);
    });

    const run = async () => {
      const loaded = await Promise.race([
        landingImage.decode().then(() => true, () => false),
        wait(MAX_PHOTO_WAIT).then(() => false),
      ]);
      await Promise.all([whenQuiet(), preloaderOpening]);
      if (cancelled) return;
      const draw = loaded ? createWave(canvas, landingImage) : null;
      if (draw) {
        draw(0);
        canvas.style.opacity = 1;
        await wait(220);
      }
      if (cancelled) return;
      await spread(draw);
      await wait(REST_TIME);
      if (cancelled) return;
      leaving = intro.animate(
        [{ transform: 'none' }, { transform: 'translateY(-100%)' }],
        { duration: calm ? 1 : LEAVE_TIME, easing: 'cubic-bezier(0.7, 0, 0.3, 1)', fill: 'forwards' }
      );
      leaving.finished.then(() => {
        if (cancelled) return;
        setIsVisible(false); // Unmount entirely after animation finishes
        setTeamIntroComplete(true);
        onCompleteRef.current?.();
      }, () => {});
    };
    run();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      leaving?.cancel();
    };
  }, [setTeamIntroComplete]);

  if (!isVisible) return null;

  return (
    <div ref={introRef} className="team-intro">
      <canvas ref={canvasRef} className="team-intro__photo" aria-hidden="true" />
      <div className="team-intro__text">
        <h1 className="team-intro__title">IEEE WIE MUJ</h1>
        <h2 className="team-intro__subtitle">Meet Our Team</h2>
      </div>
    </div>
  );
};

export default TeamIntro;
