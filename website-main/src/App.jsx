import { BrowserRouter as Router, useLocation } from 'react-router-dom';
import { useState, useEffect, lazy, Suspense } from 'react';
import PillNav from './components/PillNav';
import SiteFooter from './components/SiteFooter';
import AppRoutes from './routes/AppRoutes';
import ScrollToTop from './routes/ScrollToTop';
import { prefetchPages } from './routes/pages';
import { useIsMobile } from './hooks/useIsMobile';
import wieLogo from './assets/wie_logo.webp';

import './index.css';

// Only decoration, so it loads after the page content
const Silk = lazy(() => import('./components/Silk'));

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Events', href: '/events' },
  { label: 'Our Team', href: '/team' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Blogs', href: '/blog' },
  { label: 'About Us', href: '/about' }
];

function AppLayout() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  const isMobile = useIsMobile();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(prefetchPages, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-[100dvh] overflow-x-clip text-white font-tektur relative">
      <div className="fixed inset-0 w-full h-full pointer-events-none -z-10">
        <div
          className="absolute inset-0"
          style={{
            background: isMobile && !prefersReducedMotion
              ? 'radial-gradient(circle at center, #240046, #10002b)'
              : 'linear-gradient(to bottom right, #10002b, #3c096c)'
          }}
        />
        {!prefersReducedMotion && !isMobile && (
          <Suspense fallback={null}>
            <div className="silk-fade-in absolute inset-0">
              <Silk
                speed={2.4}
                scale={0.6}
                color="#3c096c"
                noiseIntensity={0.3}
                rotation={0.4}
              />
            </div>
          </Suspense>
        )}
      </div>

      <PillNav
        logo={wieLogo}
        items={navItems}
        activeHref={location.pathname}
        baseColor="#10002b"
        pillColor="#3c096c"
        pillTextColor="#e0aaff"
        hoveredPillTextColor="#e0aaff"
      />
      <main className={`flex-grow ${!isHome ? 'pt-24' : ''}`}>
        <AppRoutes />
      </main>
      <SiteFooter />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppLayout />
    </Router>
  );
}