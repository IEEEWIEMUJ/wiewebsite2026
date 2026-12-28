import React, { useRef, useState, useEffect, useCallback } from "react";
import "./Blog.css";
import BlogOrbit from "../components/BlogOrbit";
import { useIsMobile } from "../hooks/useIsMobile";
import { preloaderOpening } from "../lib/preloader";
import './BlogSplash.css';

export const blogData = [
  { id: 17, title: "The Technology Behind the Search for a Theory of Everything", author: "Krishna Tripathi", excerpt: "An exploration of the technological advancements driving humanity’s pursuit of a Theory of Everything. The article examines the role of particle accelerators, gravitational-wave detectors, artificial intelligence, and quantum computing in advancing our understanding of the universe. It also highlights the contributions of influential women in science, including Meenakshi Narain, Gabriela González, and Emmy Noether, whose work has shaped our understanding of the fundamental laws of nature.", imageUrl: "/blog17.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/the-technology-behind-the-search-for-a-theory-of-everything-6859729b4385" },
  { id: 16, title: "Behind the Firewall: Understanding Cybersecurity in a World of AI", author: "Prarthana Agarwal", excerpt: "An exploration of the growing importance of cybersecurity in the age of Artificial Intelligence. The article examines emerging cyber threats, including phishing, ransomware, and social engineering, while highlighting how AI is transforming both cyberattacks and digital defence. It also recognises women leading advancements in cybersecurity and outlines pathways for aspiring individuals to begin their journey in the field.", imageUrl: "/blog16.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/behind-the-firewall-understanding-cybersecurity-in-a-world-of-ai-7f8b93ab872d" },
  { id: 15, title: "Brain-Computer Interfaces: When Thoughts Become Technology", excerpt: "What if you could control technology with your mind? Explore how BCIs translate thoughts into actions, their life-changing healthcare applications, and innovations by Neuralink, Synchron & more.", imageUrl: "/blog15.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/brain-computer-interfaces-bridging-thought-and-technology-b6053f8da5d8" },
  { id: 14, title: "The Silent War: Nations Battling in Cyberspace", excerpt: "The next global conflict may never be declared — it could already be unfolding behind your screen.", imageUrl: "/blog14.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/the-silent-war-nations-battling-in-cyberspace-09bfb57daf9a" },
  { id: 13, title: "Beyond the Event Horizon", excerpt: "A blurry orange ring that changed astronomy forever — discover the technology that made the impossible visible.", imageUrl: "/blog13.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/beyond-the-event-horizon-how-technology-helped-humanity-capture-a-black-hole-98f20b5f8cf2" },
  { id: 12, title: "The Invisible Arms Race: How Quantum Computing Could Change Global Power", excerpt: "What if the future of global power isn't decided by weapons — but by a single qubit?", imageUrl: "/blog12.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/the-invisible-arms-race-how-quantum-computing-could-change-global-power-3bc1e65b904c" },
  { id: 11, excerpt: "Master essential techniques to clean messy data and turn raw numbers into reliable, actionable insights.", imageUrl: "/blog11.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/data-cleaning-techniques-every-analyst-should-know-0a9ab0adbb50" },
  { id: 10, excerpt: "When technology hits its limits, human intuition steps in — explore the critical moments that define man vs machine.", imageUrl: "/blog10.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/what-happens-when-systems-fail-and-humans-take-over-8120ed4c2ae5" },
  { id: 9, excerpt: "Step into the metaverse — a beginner's guide to virtual worlds redefining how we live, work and connect.", imageUrl: "/blog9.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/exploring-the-metaverse-your-guide-to-the-virtual-universe-5dace13f5716" },
  { id: 8, excerpt: "In a world obsessed with data, where does gut feeling fit in? Explore the balance between intuition and logic.", imageUrl: "/blog8.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/the-inner-algorithm-balancing-intuition-and-logic-in-a-data-driven-world-f54a4a282f6c" },
  { id: 7, excerpt: "Engineering solves problems, but design thinking asks the right questions first — here's why it matters.", imageUrl: "/blog7.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/why-every-engineer-should-learn-design-thinking-971f8d897604" },
  { id: 6, excerpt: "What if learning wasn't about memorizing but discovering? A fresh take on breaking rote education.", imageUrl: "/blog6.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/disrupt-the-cycle-from-cramming-to-curiosity-8c06506a6bcc" },
  { id: 5, excerpt: "From unconscious human bias to algorithmic prejudice — how bias quietly shapes decisions in minds and machines.", imageUrl: "/blog5.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/the-hidden-biases-in-our-minds-and-machines-7bf9fa102a8c" },
  { id: 4, excerpt: "Everything you need to know about pursuing a Master's degree abroad — from choosing countries to packing your bags.", imageUrl: "/blog4.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/from-dreams-to-departure-your-complete-roadmap-to-a-masters-abroad-9a7b1f7d3eb1" },
  { id: 3, excerpt: "Why can't we stop scrolling? Dive into the psychology behind doomscrolling and how to find your way back.", imageUrl: "/blog3.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/the-endless-scroll-unraveling-the-psychology-of-doomscrolling-and-finding-our-way-back-0c5e3aacb8d9" },
  { id: 2, excerpt: "The syllabus is just the starting point — the most valuable learning happens outside the classroom.", imageUrl: "/blog2.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/control-alt-curiosity-why-every-student-should-explore-beyond-the-syllabus-4891ec6b7313" },
  { id: 1, excerpt: "The internet is evolving — from centralized giants to a decentralized future. Here's what Web 3.0 means for us.", imageUrl: "/blog1.webp", readMoreUrl: "https://medium.com/@ieee.wiemuj/the-decentralized-web-e348bf6829d2" },
];

const COLLAGE = [
  { bi: 0, pos: { top: '-2%', left: '0%' }, w: '14vw', rot: -9, ex: -130, ey: -80, er: -20, dl: 0 },
  { bi: 1, pos: { top: '17%', left: '1%' }, w: '12vw', rot: 5, ex: -135, ey: 0, er: 14, dl: 70 },
  { bi: 2, pos: { top: '36%', left: '0%' }, w: '13vw', rot: -5, ex: -135, ey: 0, er: -14, dl: 140 },
  { bi: 3, pos: { top: '55%', left: '1%' }, w: '12vw', rot: 7, ex: -135, ey: 0, er: 18, dl: 100 },
  { bi: 4, pos: { top: '74%', left: '0%' }, w: '14vw', rot: -6, ex: -130, ey: 80, er: -18, dl: 190 },
  { bi: 5, pos: { top: '-2%', right: '0%' }, w: '14vw', rot: 8, ex: 130, ey: -80, er: 20, dl: 20 },
  { bi: 6, pos: { top: '17%', right: '1%' }, w: '12vw', rot: -5, ex: 135, ey: 0, er: -14, dl: 50 },
  { bi: 7, pos: { top: '36%', right: '0%' }, w: '13vw', rot: 5, ex: 135, ey: 0, er: 14, dl: 130 },
  { bi: 8, pos: { top: '55%', right: '1%' }, w: '12vw', rot: -7, ex: 135, ey: 0, er: -18, dl: 90 },
  { bi: 9, pos: { top: '74%', right: '0%' }, w: '14vw', rot: 6, ex: 130, ey: 80, er: 18, dl: 170 },
  { bi: 10, pos: { top: '-6%', left: '29%' }, w: '13vw', rot: -4, ex: -15, ey: -135, er: -10, dl: 30 },
  { bi: 11, pos: { top: '-6%', left: '54%' }, w: '12vw', rot: 5, ex: 15, ey: -135, er: 12, dl: 40 },
  { bi: 12, pos: { bottom: '-6%', left: '29%' }, w: '13vw', rot: 4, ex: -15, ey: 135, er: 10, dl: 220 },
  { bi: 13, pos: { bottom: '-6%', left: '54%' }, w: '12vw', rot: -5, ex: 15, ey: 135, er: -12, dl: 250 },
];

const CSS_STARS = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 % 93) + 3}%`,
  top: `${(i * 61 % 91) + 3}%`,
  size: 1 + (i % 3) * 0.45,
  dur: `${2.5 + (i % 5) * 1.2}s`,
  del: `${(i % 6) * 0.5}s`,
}));

// Card-sized copies of the posters
const thumbSrc = (src) => src.replace(/^\//, '/blog-thumbs/');

// Real poster shapes (width / height), so no artwork is cropped. Anything not listed is A4 portrait.
const POSTER_RATIOS = {
  "/blog1.webp": 1, "/blog2.webp": 1, "/blog3.webp": 1,
  "/blog6.webp": 0.8, "/blog7.webp": 0.8, "/blog8.webp": 0.8, "/blog9.webp": 0.8,
  "/blog10.webp": 0.8, "/blog11.webp": 0.8, "/blog12.webp": 0.8,
};
const posterRatio = (src) => POSTER_RATIOS[src] ?? 0.707;

// Posters dissolve at their own edges, and the whole layer fades out towards the screen edges
const softEdges = (x, y) => ({
  maskImage: `linear-gradient(to right, transparent, #000 ${x}, #000 calc(100% - ${x}), transparent), linear-gradient(to bottom, transparent, #000 ${y}, #000 calc(100% - ${y}), transparent)`,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
});

// Intro posters that settle into orbit around the title, clockwise from the upper right.
// Each is the one nearest its slot, so no poster crosses the title on the way.
const toOrbit = (tiles) => tiles.map((tile) => {
  const blog = blogData[COLLAGE[tile].bi];
  return { tile, ratio: posterRatio(blog.imageUrl), src: thumbSrc(blog.imageUrl), href: blog.readMoreUrl, label: `Read blog: ${blog.title ?? blog.excerpt}` };
});
const ORBIT_DESKTOP = toOrbit([5, 7, 9, 12, 2, 0]);
const ORBIT_MOBILE = toOrbit([5, 9, 4, 0]);

const SPLASH_HOLD = 1700; // posters on screen
const SPLASH_EXIT = 900; // posters fly out while the page fades in behind them

// Posters only. The title belongs to the page itself and sits above this layer,
// so it stays in exactly the same place while the splash clears around it.
function CollageSplash({ phase, onSkip, orbitTiles }) {
  const isVisible = phase === "visible";
  const isExiting = phase === "exiting";

  return (
    <div
      onClick={onSkip}
      style={{
        position: "fixed", inset: 0, zIndex: 20, overflow: "hidden",
        cursor: "pointer",
      }}
    >
      <div className={`blog-splash__bg${isExiting ? " is-leaving" : ""}`}>
        <div className="blog-splash__silk" />
        <div className="blog-splash__glow" />
      </div>

      <div style={{ position: "absolute", inset: 0, ...softEdges("max(5vw, 24px)", "12vh") }}>
      {COLLAGE.map((item, i) => {
        const blog = blogData[item.bi];
        const { pos, w, rot, ex, ey, er, dl } = item;

        const joinsOrbit = isExiting && orbitTiles.includes(i);

        const transform = joinsOrbit
          ? `rotate(${rot}deg) scale(1)`
          : isExiting
          ? `rotate(${rot + er}deg) translate(${ex}vw,${ey}vh) scale(0.2)`
          : isVisible
            ? `rotate(${rot}deg) scale(1)`
            : `rotate(${rot}deg) scale(0.78)`;

        const transition = joinsOrbit
          ? "opacity 0.4s ease"
          : isExiting
          ? `transform 0.65s cubic-bezier(0.55,0,1,1) ${dl}ms, opacity 0.4s ease ${dl}ms`
          : `transform 0.75s cubic-bezier(0.23,1,0.32,1) ${i * 35}ms, opacity 0.5s ease ${i * 35}ms`;

        return (
          <div key={i} data-splash-tile={i} data-rotate={rot} style={{
            position: "absolute", ...pos,
            width: w, aspectRatio: posterRatio(blog.imageUrl),
            ...softEdges("12%", "12%"),
            transform, opacity: isVisible ? 1 : 0,
            transition,
            willChange: "transform,opacity",
          }}>
            <img
              src={thumbSrc(blog.imageUrl)} alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              loading="eager"
            />
            <div style={{ position: "absolute", inset: 0, background: "rgba(157,78,221,0.05)" }} />
          </div>
        );
      })}
      </div>
    </div>
  );
}

function BlogCard({ blog, index }) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);
  const cardRef = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (my - 0.5) * 13, y: -(mx - 0.5) * 13 });
    cardRef.current.style.setProperty("--mx", `${mx * 100}%`);
    cardRef.current.style.setProperty("--my", `${my * 100}%`);
  };

  const stagger = (index % 4) * 80;

  return (
    <div ref={wrapRef} style={{ perspective: "1000px" }}>
      <a
        href={blog.readMoreUrl} ref={cardRef}
        target="_blank" rel="noopener noreferrer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
        onMouseMove={handleMouseMove}
        style={{
          display: "block", width: "100%", aspectRatio: "3/4",
          borderRadius: "14px", overflow: "hidden", cursor: "pointer",
          textDecoration: "none", position: "relative",
          background: hovered
            ? "radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(157,78,221,0.13) 0%, rgba(18,0,35,0.55) 58%)"
            : "rgba(18,0,35,0.55)",
          opacity: visible ? 1 : 0,
          transform: visible
            ? (hovered
              ? `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.055) translateY(-8px)`
              : "rotateX(0) rotateY(0) scale(1) translateY(0)")
            : "translateY(38px) scale(0.95)",
          transition: visible
            ? (hovered
              ? "transform 0.14s ease, box-shadow 0.14s ease"
              : `opacity 0.55s ease ${stagger}ms, transform 0.65s cubic-bezier(0.23,1,0.32,1) ${stagger}ms, box-shadow 0.4s ease`)
            : "none",
          transformStyle: "preserve-3d",
          boxShadow: hovered
            ? "0 0 0 1.5px #9d4edd, 0 0 32px rgba(157,78,221,0.45), 0 18px 36px rgba(0,0,0,0.5)"
            : "0 0 0 1px rgba(157,78,221,0.12), 0 6px 22px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${thumbSrc(blog.imageUrl)})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(14px) brightness(0.32)", transform: "scale(1.12)", zIndex: 0 }} />
        <img
          src={thumbSrc(blog.imageUrl)} alt={`Blog ${blog.id}`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", objectPosition: "center", display: "block", pointerEvents: "none", transition: "transform 0.45s ease", transform: hovered ? "scale(1.04)" : "scale(1)", zIndex: 1 }}
          loading="lazy"
          decoding="async"
        />
        {hovered && <div style={{ position: "absolute", inset: -1, borderRadius: "15px", zIndex: 10, pointerEvents: "none", border: "1.5px solid rgba(157,78,221,0.85)", boxShadow: "0 0 16px rgba(157,78,221,0.45)", animation: "neonPulse 1.4s ease-in-out infinite" }} />}
        {hovered && (
          <div style={{ position: "absolute", inset: 0, zIndex: 6, pointerEvents: "none", borderRadius: "14px", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: "-100%", width: "55%", height: "100%", background: "linear-gradient(105deg,transparent,rgba(255,255,255,0.06),transparent)", animation: "shimmerSweep 1.3s ease-in-out infinite" }} />
          </div>
        )}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "2rem 0.9rem 0.95rem", background: "linear-gradient(to top,rgba(6,0,15,0.97) 0%,rgba(6,0,15,0.7) 55%,transparent 100%)", opacity: hovered ? 1 : 0, transform: hovered ? "translateY(0)" : "translateY(10px)", transition: "opacity 0.3s ease,transform 0.3s ease", zIndex: 7 }}>
          <p style={{ fontSize: "0.7rem", color: "rgba(255,210,240,0.88)", margin: "0 0 0.5rem", lineHeight: "1.6", fontFamily: "'Montserrat',sans-serif", fontWeight: "400" }}>{blog.excerpt}</p>
          <span style={{ fontSize: "0.68rem", color: "#e0aaff", fontFamily: "'Montserrat',sans-serif", fontWeight: "600", letterSpacing: "0.04em" }}>Read on Medium &rarr;</span>
        </div>
      </a>
    </div>
  );
}

function HeroTitle() {
  return (
    <div style={{ textAlign: "center", position: "relative", zIndex: 10 }}>
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: "520px", height: "130px",
        background: "rgba(157,78,221,0.22)",
        filter: "blur(44px)",
        borderRadius: "50%",
        animation: "pinkGlow 4s ease-in-out infinite",
        zIndex: -1, pointerEvents: "none",
      }} />

      <h1 style={{
        fontSize: "clamp(min(2.8rem, 12.4vw),6.5vw,6rem)", fontWeight: "800", margin: 0,
        color: "#f5f0ff",
        textShadow: "0 0 12px #c77dff, 0 0 24px #7b2cbf, 0 0 40px #7b2cbf",
        fontFamily: "'Montserrat',sans-serif",
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
      }}>
        OUR BLOGS
      </h1>
    </div>
  );
}

function ArticleStrip() {
  const ref = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      if (!ref.current) return;
      const show = window.scrollY > 80;
      ref.current.style.opacity = show ? "1" : "0";
      ref.current.style.transform = show ? "translateY(0)" : "translateY(18px)";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div ref={ref} style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2.5rem", opacity: "0", transform: "translateY(18px)", transition: "opacity 0.6s ease, transform 0.6s ease" }}>
      <div style={{ flex: 1, height: "1px", background: "linear-gradient(to right,transparent,rgba(157,78,221,0.4))" }} />
      <span style={{ fontSize: "0.65rem", color: "rgba(157,78,221,0.6)", letterSpacing: "0.25em", textTransform: "uppercase", fontWeight: "600" }}>{blogData.length} Articles</span>
      <div style={{ flex: 1, height: "1px", background: "linear-gradient(to left,transparent,rgba(157,78,221,0.4))" }} />
    </div>
  );
}

export default function Blog() {
  // hidden -> visible -> exiting -> done
  const [phase, setPhase] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? "done" : "hidden"
  );
  const splashDone = phase === "done";
  const orbitItems = useIsMobile() ? ORBIT_MOBILE : ORBIT_DESKTOP;
  const pageShown = splashDone || phase === "exiting";
  const skipSplash = useCallback(() => setPhase((p) => (p === "visible" ? "exiting" : p)), []);

  useEffect(() => {
    const next = {
      hidden: ["visible", 60],
      visible: ["exiting", SPLASH_HOLD],
      exiting: ["done", SPLASH_EXIT],
    }[phase];
    if (!next) return;
    let t;
    let cancelled = false;
    preloaderOpening.then(() => {
      if (!cancelled) t = setTimeout(() => setPhase(next[0]), next[1]);
    });
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [phase]);

  // No scrolling under the splash, so the title can't drift away from it
  useEffect(() => {
    if (splashDone) return;
    window.scrollTo(0, 0);
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [splashDone]);

  const revealStyle = {
    opacity: pageShown ? 1 : 0,
    transform: pageShown ? "scale(1)" : "scale(0.8)",
    transition: `opacity ${SPLASH_EXIT}ms ease, transform ${SPLASH_EXIT}ms cubic-bezier(0.23,1,0.32,1)`,
  };

  return (
    <div style={{
      position: "relative", minHeight: "100vh",
      background: "transparent",
      color: "white", padding: "5rem 2rem 5rem",
      fontFamily: "'Montserrat', sans-serif",
      overflowX: "clip", // not "hidden": that would also crop covers at the top
    }}>
      <style>{`
        @keyframes titleShimmer {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes pinkGlow {
          0%,100% { opacity:.35; transform:scale(1); }
          50%      { opacity:.7;  transform:scale(1.06); }
        }
        @keyframes starTwinkle {
          0%,100% { opacity:.15; }
          50%      { opacity:.85; }
        }
        @keyframes neonPulse {
          0%,100% { box-shadow:0 0 14px rgba(157,78,221,.45); }
          50%      { box-shadow:0 0 32px rgba(157,78,221,.85); }
        }
        @keyframes shimmerSweep {
          0%   { left:-100%; }
          100% { left:200%; }
        }
        @keyframes orbitRing {
          from { transform:rotate(0deg); }
          to   { transform:rotate(360deg); }
        }

        ::-webkit-scrollbar       { width:0; background:transparent; }
        * { scrollbar-width: none; }

        @media (max-width:1100px) { .blog-grid { grid-template-columns:repeat(3,1fr)!important; } }
        @media (max-width:760px)  { .blog-grid { grid-template-columns:repeat(2,1fr)!important; } }
        @media (max-width:480px)  { .blog-grid { grid-template-columns:1fr!important; } }
      `}</style>

        {/* Above the navbar during the splash, back to normal afterwards */}
        <div style={{ position: "relative", zIndex: splashDone ? 10 : 9999 }}>
          {!splashDone && <CollageSplash phase={phase} onSkip={skipSplash} orbitTiles={orbitItems.map((o) => o.tile)} />}

          {/* Background Ambient Layers */}
          <div style={{ position: "fixed", top: "-5%", left: "4%", width: "440px", height: "440px", background: "rgba(157,78,221,0.07)", borderRadius: "50%", filter: "blur(90px)", pointerEvents: "none", animation: "pinkGlow 5s ease-in-out infinite", zIndex: 1 }} />
          <div style={{ position: "fixed", top: "35%", right: "2%", width: "340px", height: "340px", background: "rgba(14,165,233,0.08)", borderRadius: "50%", filter: "blur(80px)", pointerEvents: "none", animation: "pinkGlow 6s ease-in-out 2s infinite", zIndex: 1 }} />

          {/* Twinkling Stars */}
          <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
            {CSS_STARS.map((s, i) => (
              <div key={i} style={{
                position: "absolute", left: s.left, top: s.top,
                width: `${s.size}px`, height: `${s.size}px`,
                borderRadius: "50%", background: "rgba(103,232,249,0.9)",
                animation: `starTwinkle ${s.dur} ease-in-out ${s.del} infinite`,
              }} />
            ))}
          </div>



          {/* ── Hero Centerpiece with Orbiting Rings ── */}
          <div style={{
            position: "relative", zIndex: splashDone ? 10 : 30,
            pointerEvents: splashDone ? "auto" : "none",
            // Cancels the page's top spacing (6rem + 5rem) so the title is centred on the screen
            marginTop: "-11rem",
            height: "100dvh",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
          }}>
            <BlogOrbit items={orbitItems} active={pageShown} interactive={splashDone} />
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...revealStyle }}>
              {/* Inner fast ring */}
              <div style={{
                position: "absolute",
                width: "clamp(260px,34vw,520px)", height: "clamp(260px,34vw,520px)",
                border: "1px solid rgba(14,165,233,0.18)",
                borderRadius: "50%",
                animation: "orbitRing 14s linear infinite reverse",
                pointerEvents: "none",
              }}>
                <div style={{ position: "absolute", bottom: "-4px", left: "50%", transform: "translateX(-50%)", width: "7px", height: "7px", borderRadius: "50%", background: "#c77dff", boxShadow: "0 0 10px #c77dff" }} />
              </div>

              </div>

              <div style={{ opacity: phase === "hidden" ? 0 : 1, transition: "opacity 0.5s ease" }}>
                <HeroTitle />
              </div>
            </div>

          </div>

          {/* ── Main Blog Articles Grid ── */}
          <div style={{ position: "relative", zIndex: 10, maxWidth: "1280px", margin: "2rem auto 6rem", padding: "0 2rem" }}>
            <ArticleStrip />
            <div
              className="blog-grid"
              style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "1.4rem" }}
            >
              {blogData.map((blog, index) => (
                <BlogCard key={blog.id} blog={blog} index={index} />
              ))}
            </div>
          </div>

        </div>
    </div>
  );
}