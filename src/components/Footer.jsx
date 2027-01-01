import React from 'react';
import { Globe, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { SERVICES_DATA } from '../data/autoverseData';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function Footer() {
  const reducedMotion = useReducedMotion();

  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <footer
      id="contact"
      className="relative border-t border-[#F5F1EA]/10 bg-[#121110] pt-16 pb-10 scroll-mt-20 sm:scroll-mt-24 z-10"
    >
      <div className="container-studio">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#F5F1EA]/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border border-[#F5F1EA]/15 bg-[#1E1B19]">
                <div className="flex items-center gap-[3px] -skew-x-12">
                  <span className="w-[3px] h-4 rounded-full bg-[#D7192F]" />
                  <span className="w-[3px] h-4 rounded-full bg-[#F5F1EA]" />
                  <span className="w-[3px] h-4 rounded-full bg-[#B8B0A7]" />
                </div>
              </div>
              <div>
                <div className="font-display text-base font-bold tracking-[0.2em] text-[#F5F1EA]">
                  BMW AUTOVERSE
                </div>
                <div className="text-[10px] tracking-[0.2em] text-[#B8B0A7] uppercase">
                  Engineered to Perfection. Designed to Inspire.
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#B8B0A7] leading-relaxed max-w-sm">
              Independent luxury 3D automotive showroom, precision detailing atelier, and
              high-performance diagnostics studio.
            </p>

            <div className="flex items-center gap-3 pt-2">
              {[
                { icon: Instagram, label: 'Instagram', href: '#contact' },
                { icon: Youtube, label: 'YouTube', href: '#contact' },
                { icon: Globe, label: 'Website', href: '#home' },
                { icon: Mail, label: 'Email', href: 'mailto:concierge@bmwautoverse.demo' },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="w-9 h-9 rounded-full bg-[#1E1B19] border border-[#F5F1EA]/10 flex items-center justify-center text-[#B8B0A7] hover:text-[#D7192F] hover:border-[#D7192F]/50 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F5F1EA] mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#B8B0A7]">
              {[
                { label: 'Home', target: '#home' },
                { label: 'Services', target: '#services' },
                { label: 'Book Service', target: '#booking' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.target}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.target);
                    }}
                    className="hover:text-[#D7192F] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Links */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F5F1EA] mb-4">
              Studio Services
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#B8B0A7]">
              {SERVICES_DATA.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo('#services');
                    }}
                    className="hover:text-[#D7192F] transition-colors"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3 space-y-3 text-xs sm:text-sm text-[#B8B0A7]">
            <h4 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F5F1EA] mb-4">
              Studio Contact
            </h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#D7192F] shrink-0 mt-0.5" />
              <span>Bay 04, Motorsport Innovation District, Global Demo Hub</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#D7192F] shrink-0" />
              <span>+91 98765 43210</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#D7192F] shrink-0" />
              <span>concierge@bmwautoverse.demo</span>
            </div>
            <div className="pt-2 text-[11px] text-[#B8B0A7]">
              Mon – Sat: 08:30 AM – 07:30 PM
            </div>
          </div>
        </div>

        {/* Disclaimer & CC-BY Attribution */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[11px] text-[#B8B0A7] leading-relaxed">
          <div className="space-y-1">
            <p className="text-[#F5F1EA]">
              &copy; {new Date().getFullYear()} BMW AUTOVERSE. Independent BMW-inspired automotive
              service showcase — not affiliated with, endorsed by, or an official website of BMW AG.
            </p>
            <p>
              3D Model Attribution: &ldquo;BMW M4 Competition M Package&rdquo; by SRT Performance&trade;
              (via Cooper Codes / Sketchfab), licensed under{' '}
              <a
                href="https://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#D7192F]"
              >
                CC BY 4.0
              </a>
              .
            </p>
          </div>
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#B8B0A7] shrink-0">
            WebGL • Three.js • React
          </span>
        </div>
      </div>
    </footer>
  );
}
