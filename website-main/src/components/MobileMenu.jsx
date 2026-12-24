import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import instagramIcon from '../assets/instagram.webp';
import linkedinIcon from '../assets/linkedin.webp';
import './MobileMenu.css';

/** Full-screen menu for phones. The bar with the logo and the close button stays above it. */
export default function MobileMenu({ items, activeHref, open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    root.style.overflow = 'hidden'; // the page behind must not scroll
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  // On the body, because the bar moves with transforms and would trap a full-screen child
  return createPortal(
    <div id="mobile-menu" className={`m-menu${open ? ' is-open' : ''}`} inert={!open}>
      <nav aria-label="Menu">
        <ul className="m-menu__list">
          {items.map((item, i) => (
            <li key={item.href} style={{ '--i': i }}>
              <Link
                to={item.href}
                className="m-menu__link"
                aria-current={activeHref === item.href ? 'page' : undefined}
                onClick={onClose}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="m-menu__social" style={{ '--i': items.length }}>
        <a href="https://www.instagram.com/ieee.wiemuj/" target="_blank" rel="noopener noreferrer">
          <img src={instagramIcon} alt="Instagram" />
        </a>
        <a href="https://www.linkedin.com/company/ieee-wie-muj/" target="_blank" rel="noopener noreferrer">
          <img src={linkedinIcon} alt="LinkedIn" />
        </a>
      </div>
    </div>,
    document.body
  );
}
