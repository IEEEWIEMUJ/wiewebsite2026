import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import MarqueeGallery from '../MarqueeGallery';
import '../mainButton.css';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useScrollStore } from '../../store/useScrollStore';
import { galleryPhotos, thumbSrc, thumbSet, viewSrc } from '../../pages/Gallery';

// Filter for "Fun Moments" category (cat: 'fun-moments')
const funMomentsPhotos = galleryPhotos.filter(photo => photo.cat === 'fun-moments');

const GalleryPhase = () => {
  const containerRef = useRef(null);
  const headingRef = useRef(null);
  const galleryRef = useRef(null);

  useGSAP(() => {
    if (window.innerWidth < 768) {
      gsap.set([headingRef.current, galleryRef.current], { opacity: 1, y: 0 });
      return;
    }

    gsap.set(headingRef.current, { opacity: 0, y: 40 });
    gsap.set(galleryRef.current, { opacity: 0, y: 40 });

    const tl = gsap.timeline({ paused: true });
    tl.set({}, {}, 1.0);

    tl.to(headingRef.current, { opacity: 1, y: 0, duration: 0.1 }, 0.15);
    tl.to(galleryRef.current, { opacity: 1, y: 0, duration: 0.1 }, 0.25);

    const unsubscribe = useScrollStore.subscribe((state) => {
      if (state.currentPhase === 4) {
        tl.progress(state.phaseProgress);
      } else if (state.currentPhase > 4) {
        tl.progress(1);
      } else if (state.currentPhase < 4) {
        tl.progress(0);
      }
    });

    return () => unsubscribe();
  }, { scope: containerRef });

  return (
    <div ref={containerRef} className="w-full h-full relative flex flex-col items-center justify-center md:pt-[10vh] max-md:pb-16 overflow-hidden pointer-events-none">
      <div ref={headingRef} className="text-center mb-4 md:mb-5 z-10">
        <h2 className="text-5xl md:text-6xl font-agdasima-bold text-white uppercase drop-shadow-lg tracking-wider">Moments</h2>
      </div>

      <div ref={galleryRef} className="w-full relative pointer-events-auto flex flex-col items-center">
        <MarqueeGallery photos={funMomentsPhotos} thumbSrc={thumbSrc} thumbSet={thumbSet} viewSrc={viewSrc} />
        <Link
          to="/gallery"
          className="main-button mt-5"
        >
          View Gallery
        </Link>
      </div>
    </div>
  );
};

export default GalleryPhase;
