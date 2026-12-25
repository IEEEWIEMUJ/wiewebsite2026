import { Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Home from "../pages/Home";
import { Events, About, Team, Gallery, Blog } from "./pages";
import { pageReady } from "../lib/preloader";


// Inside Suspense, so it runs once the page itself is there and not while it still loads
function PageReady() {
  useEffect(pageReady, []);
  return null;
}

export default function AppRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<div className="min-h-screen" />}>
    <Routes location={location}>
      <Route path="/" element={<Home />} />
      <Route path="/events" element={<Events />} />
      <Route path="/team" element={<Team />} />
      <Route path="/about" element={<About />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/blog" element={<Blog />} />
    </Routes>
    <PageReady />
    </Suspense>
  );
}
