import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { preloaderShown } from './lib/preloader'

// After a new deploy, an open tab may ask for page files that no longer exist: reload once.
window.addEventListener('vite:preloadError', () => {
  const last = Number(sessionStorage.getItem('chunk-reload') || 0);
  if (Date.now() - last < 60000) return;
  sessionStorage.setItem('chunk-reload', String(Date.now()));
  window.location.reload();
});

preloaderShown.then(() => {
  createRoot(document.getElementById('root')).render(
    <App />
  )
})