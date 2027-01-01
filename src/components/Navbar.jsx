import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck, Menu, X } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const NAV_LINKS = [
  { label: 'HOME', href: '#home' },
  { label: 'SERVICES', href: '#services' },
  { label: 'ESTIMATE', href: '#estimate' },
  { label: 'BOOK', href: '#booking' },
  { label: 'STATUS', href: '#status' },
  { label: 'CONTACT', href: '#contact' },
];

export default function Navbar({ activeSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const menuBtnRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[110] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#D7192F] focus:text-[#F5F1EA] focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#121110]/95 backdrop-blur-xl border-b border-[#F5F1EA]/12 py-3 shadow-[0_10px_32px_rgba(0,0,0,0.45)]'
            : 'bg-[#121110]/75 backdrop-blur-md border-b border-[#F5F1EA]/8 py-4'
        }`}
      >
        <div className="container-studio flex items-center justify-between gap-2 sm:gap-4">
          <a
            href="#home"
            onClick={(e) => handleLinkClick(e, '#home')}
            className="group flex items-center gap-2 sm:gap-3 rounded-lg py-1 min-w-0 flex-1 lg:flex-initial"
            aria-label="BMW AUTOVERSE Home"
          >
            <div className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full border border-[#F5F1EA]/15 bg-[#1E1B19] shadow-sm group-hover:border-[#FF8A3D] transition-colors">
              <div className="flex items-center gap-[3px] -skew-x-12">
                <span className="w-[3px] h-3.5 sm:h-4 rounded-full bg-[#D7192F]" />
                <span className="w-[3px] h-3.5 sm:h-4 rounded-full bg-[#FF8A3D]" />
                <span className="w-[3px] h-3.5 sm:h-4 rounded-full bg-[#F5F1EA]" />
              </div>
            </div>
            <div className="flex flex-col leading-none min-w-0">
              <span className="font-display text-[11px] sm:text-base font-bold tracking-[0.1em] sm:tracking-[0.2em] text-[#F5F1EA] truncate">
                BMW AUTOVERSE
              </span>
              <span className="text-[8px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.22em] text-[#FF8A3D] uppercase mt-1 truncate">
                Night Garage Studio
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const id = item.href.replace('#', '');
              const isActive = activeSection === id || (id === 'home' && activeSection === 'explore');
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-3 py-2 rounded-lg text-[11px] font-semibold tracking-[0.16em] transition-colors ${
                    isActive ? 'text-[#F5F1EA]' : 'text-[#B8B0A4] hover:text-[#F5F1EA]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-3 right-3 bottom-1 h-[2px] rounded-full bg-[#D7192F] transition-transform duration-300 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Primary CTA & Mobile Trigger */}
          <div className="flex items-center gap-2">
            <a
              href="#booking"
              onClick={(e) => handleLinkClick(e, '#booking')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.16em] uppercase bg-[#D7192F] hover:bg-[#B81427] text-[#F5F1EA] transition-colors shadow-[0_6px_22px_rgba(215,25,47,0.3)]"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book Now</span>
            </a>

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-[#F5F1EA]/15 bg-[#1E1B19] text-[#F5F1EA] hover:border-[#FF8A3D]/50 transition-colors cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            className="lg:hidden mt-2 mx-4 rounded-2xl bg-[#1E1B19] p-4 flex flex-col gap-1 border border-[#F5F1EA]/12 shadow-2xl"
          >
            {NAV_LINKS.map((item) => {
              const id = item.href.replace('#', '');
              const isActive = activeSection === id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`px-4 py-3 rounded-xl text-xs font-semibold tracking-[0.18em] transition-colors ${
                    isActive
                      ? 'bg-[#D7192F]/15 text-[#F5F1EA] border border-[#D7192F]/45'
                      : 'text-[#B8B0A4] hover:text-[#F5F1EA] hover:bg-[#121110]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        )}
      </header>
    </>
  );
}
