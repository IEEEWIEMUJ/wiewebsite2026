import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useScrollStore } from '../store/useScrollStore';
import { useGSAP } from '@gsap/react';
import { useIsMobile } from '../hooks/useIsMobile';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import MobileMenu from './MobileMenu';
import './PillNav.css';

const PillNav = ({
  logo,
  logoAlt = 'Logo',
  items,
  activeHref,
  className = '',
  ease = 'power3.easeOut',
  baseColor = '#fff',
  pillColor = '#120F17',
  hoveredPillTextColor = '#120F17',
  pillTextColor,
  onMobileMenuClick,
  initialLoadAnimation = true
}) => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isMobile = useIsMobile();
  const currentPhase = useScrollStore(state => state.currentPhase);
  const pillNavWrapperRef = useRef(null);
  const tlRef = useRef(null);

  useGSAP(() => {
    if (isMobile) {
      // Full-width bar on phones: logo on the left, menu button on the right
      gsap.set(pillNavWrapperRef.current, { left: 0, xPercent: 0, scale: 1 });
      return;
    }

    if (!isHome || !pillNavWrapperRef.current) {
      gsap.set(pillNavWrapperRef.current, { left: '50%', xPercent: -50, scale: 1 });
      return;
    }

    if (tlRef.current) tlRef.current.kill();
    const tl = gsap.timeline({ paused: true });

    if (currentPhase === 0) {
      gsap.set(pillNavWrapperRef.current, { left: '2rem', xPercent: 0, scale: 1 });
    } else if (currentPhase === 1) {
      tl.fromTo(pillNavWrapperRef.current,
        { left: '2rem', xPercent: 0 },
        { left: '50%', xPercent: -50, duration: 0.20, ease: 'power2.out' },
        0.15
      );
      tl.fromTo(pillNavWrapperRef.current,
        { scale: 0.9 },
        { scale: 1, duration: 0.20, ease: 'back.out(1.5)' },
        0.15
      );
    } else {
      gsap.set(pillNavWrapperRef.current, { left: '50%', xPercent: -50 });
      gsap.fromTo(pillNavWrapperRef.current,
        { scale: 0.9 },
        { scale: 1, duration: 0.4, ease: 'back.out(1.5)' }
      );
    }

    tlRef.current = tl;
    tl.progress(useScrollStore.getState().phaseProgress);

    const unsubscribe = useScrollStore.subscribe((state) => {
      if (tlRef.current) {
        tlRef.current.progress(state.phaseProgress);
      }
    });
    return () => unsubscribe();
  }, [currentPhase, isHome, isMobile]);

  const lastScrollYRef = useRef(0);
  const scrollTweenRef = useRef(null);

  useEffect(() => {
    if ((isHome && !isMobile) || !pillNavWrapperRef.current) return;
    lastScrollYRef.current = window.scrollY;
    let shown = true;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const moved = currentScrollY - lastScrollYRef.current;
      if (isMobile && currentScrollY > 100 && Math.abs(moved) < 8) return; // ignore tiny shakes
      lastScrollYRef.current = currentScrollY;

      // On phones the bar also comes back as soon as you scroll up
      const show = currentScrollY <= 100 || (isMobile && moved < 0);
      if (show === shown) return; // already there: nothing to animate
      shown = show;
      if (scrollTweenRef.current) scrollTweenRef.current.kill();
      scrollTweenRef.current = gsap.to(pillNavWrapperRef.current, {
        yPercent: show ? 0 : -150, opacity: show ? 1 : 0, duration: 0.3, ease: 'power2.out'
      });
    };

    gsap.set(pillNavWrapperRef.current, { yPercent: 0, opacity: 1 });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTweenRef.current) scrollTweenRef.current.kill();
      if (pillNavWrapperRef.current) gsap.set(pillNavWrapperRef.current, { yPercent: 0, opacity: 1 });
    };
  }, [isHome, isMobile]);

  const resolvedPillTextColor = pillTextColor ?? baseColor;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  // Close it when the page changes (also with the back button) or the screen gets wide
  useEffect(() => { setIsMobileMenuOpen(false); }, [location.pathname, isMobile]);

  const circleRefs = useRef([]);
  const tlRefs = useRef([]);
  const activeTweenRefs = useRef([]);
  const logoImgRef = useRef(null);
  const logoTweenRef = useRef(null);
  const navItemsRef = useRef(null);
  const logoRef = useRef(null);

  // Layout effect: the start state is applied before the first paint, so the nav doesn't flash
  useLayoutEffect(() => {
    const layout = () => {
      circleRefs.current.forEach(circle => {
        if (!circle?.parentElement) return;

        const pill = circle.parentElement;
        const rect = pill.getBoundingClientRect();
        const { width: w, height: h } = rect;
        const R = ((w * w) / 4 + h * h) / (2 * h);
        const D = Math.ceil(2 * R) + 2;
        const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
        const originY = D - delta;

        circle.style.width = `${D}px`;
        circle.style.height = `${D}px`;
        circle.style.bottom = `-${delta}px`;

        gsap.set(circle, {
          xPercent: -50,
          scale: 0,
          transformOrigin: `50% ${originY}px`
        });

        const label = pill.querySelector('.pill-label');
        const white = pill.querySelector('.pill-label-hover');

        if (label) gsap.set(label, { y: 0 });
        if (white) gsap.set(white, { y: h + 12, opacity: 0 });

        const index = circleRefs.current.indexOf(circle);
        if (index === -1) return;

        tlRefs.current[index]?.kill();
        const tl = gsap.timeline({ paused: true });

        tl.to(circle, { scale: 1.2, xPercent: -50, duration: 2, ease, overwrite: 'auto' }, 0);

        if (label) {
          tl.to(label, { y: -(h + 8), duration: 2, ease, overwrite: 'auto' }, 0);
        }

        if (white) {
          gsap.set(white, { y: Math.ceil(h + 100), opacity: 0 });
          tl.to(white, { y: 0, opacity: 1, duration: 2, ease, overwrite: 'auto' }, 0);
        }

        tlRefs.current[index] = tl;
      });
    };

    layout();

    const onResize = () => layout();
    window.addEventListener('resize', onResize);

    if (document.fonts?.ready) {
      document.fonts.ready.then(layout).catch(() => { });
    }

    if (initialLoadAnimation) {
      const logo = logoRef.current;
      const navItems = navItemsRef.current;

      gsap.fromTo([logo, navItems].filter(Boolean), { opacity: 0 }, { opacity: 1, duration: 0.3, ease });
    }

    return () => window.removeEventListener('resize', onResize);
  }, [items, ease, initialLoadAnimation]);

  const handleEnter = i => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(tl.duration(), {
      duration: 0.3,
      ease,
      overwrite: 'auto'
    });
  };

  const handleLeave = i => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(0, {
      duration: 0.2,
      ease,
      overwrite: 'auto'
    });
  };

  const handleLogoEnter = () => {
    const img = logoImgRef.current;
    if (!img) return;
    logoTweenRef.current?.kill();
    gsap.set(img, { rotate: 0 });
    logoTweenRef.current = gsap.to(img, {
      rotate: 360,
      duration: 0.2,
      ease,
      overwrite: 'auto'
    });
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((open) => !open);
    onMobileMenuClick?.();
  };

  const isExternalLink = href =>
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('//') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('#');

  const isRouterLink = href => href && !isExternalLink(href);

  const cssVars = {
    ['--base']: baseColor,
    ['--pill-bg']: pillColor,
    ['--hover-text']: hoveredPillTextColor,
    ['--pill-text']: resolvedPillTextColor
  };

  return (
    <div ref={pillNavWrapperRef} className="fixed z-[60] pointer-events-none max-md:w-full" style={{ top: '2rem' }}>
      <div className="pill-nav-container">
        <nav className={`pill-nav ${className}`} aria-label="Primary" style={cssVars}>
          {isRouterLink(items?.[0]?.href) ? (
            <Link
              className="pill-logo"
              to={items[0].href}
              aria-label="Home"
              onMouseEnter={handleLogoEnter}
              role="menuitem"
              ref={el => {
                logoRef.current = el;
              }}
            >
              <img src={logo} alt={logoAlt} ref={logoImgRef} />
            </Link>
          ) : (
            <a
              className="pill-logo"
              href={items?.[0]?.href || '#'}
              aria-label="Home"
              onMouseEnter={handleLogoEnter}
              ref={el => {
                logoRef.current = el;
              }}
            >
              <img src={logo} alt={logoAlt} ref={logoImgRef} />
            </a>
          )}

          <div className="pill-nav-items desktop-only" ref={navItemsRef}>
            <ul className="pill-list" role="menubar">
              {items.map((item, i) => (
                <li key={item.href || `item-${i}`} role="none">
                  {isRouterLink(item.href) ? (
                    <Link
                      role="menuitem"
                      to={item.href}
                      className={`pill${activeHref === item.href ? ' is-active' : ''}`}
                      aria-label={item.ariaLabel || item.label}
                      onMouseEnter={() => handleEnter(i)}
                      onMouseLeave={() => handleLeave(i)}
                    >
                      <span
                        className="hover-circle"
                        aria-hidden="true"
                        ref={el => {
                          circleRefs.current[i] = el;
                        }}
                      />
                      <span className="label-stack">
                        <span className="pill-label">{item.label}</span>
                        <span className="pill-label-hover" aria-hidden="true">
                          {item.label}
                        </span>
                      </span>
                    </Link>
                  ) : (
                    <a
                      role="menuitem"
                      href={item.href}
                      className={`pill${activeHref === item.href ? ' is-active' : ''}`}
                      aria-label={item.ariaLabel || item.label}
                      onMouseEnter={() => handleEnter(i)}
                      onMouseLeave={() => handleLeave(i)}
                    >
                      <span
                        className="hover-circle"
                        aria-hidden="true"
                        ref={el => {
                          circleRefs.current[i] = el;
                        }}
                      />
                      <span className="label-stack">
                        <span className="pill-label">{item.label}</span>
                        <span className="pill-label-hover" aria-hidden="true">
                          {item.label}
                        </span>
                      </span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            className={`mobile-menu-button mobile-only${isMobileMenuOpen ? ' is-open' : ''}`}
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </nav>

        {isMobile && (
          <MobileMenu items={items} activeHref={activeHref} open={isMobileMenuOpen} onClose={closeMobileMenu} />
        )}
      </div>
    </div>
  );
};

export default PillNav;
