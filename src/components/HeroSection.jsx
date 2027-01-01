import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDownRight,
  ChevronDown,
  Compass,
  Crosshair,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CAMERA_PRESETS, CAR_COLORS } from '../data/autoverseData';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const ShowroomScene = lazy(() => import('./three/ShowroomScene'));

export default function HeroSection({
  selectedColor,
  onSelectColor,
  autoRotate,
  onToggleAutoRotate,
  onSetAutoRotate,
  activePreset,
  onSelectPreset,
  zoomDeltaSignal,
  onZoom,
  resetSignal,
  onResetCamera,
  scrollProgressRef,
  onQuickBookService,
  onInspectService,
  sceneActive = true,
  onHeroModelReady,
}) {
  const heroRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [modelReady, setModelReady] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setHeroInView(entries[0].isIntersecting),
      { rootMargin: '200px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !heroRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 18,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, heroRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleSelectHotspot = (spot) => {
    setActiveHotspot(spot);
    onSelectPreset(spot.presetId);
    if (onSetAutoRotate) onSetAutoRotate(false);
    if (onInspectService && spot.serviceId) onInspectService(spot.serviceId);
  };

  const handlePresetClick = (presetId) => {
    setActiveHotspot(null);
    onSelectPreset(presetId);
  };

  const handleReset = () => {
    setActiveHotspot(null);
    onResetCamera();
  };

  return (
    <section id="home" ref={heroRef} className="relative w-full overflow-hidden bg-[#121110] text-[#F5F1EA]">
      {/* Full-width 3D Night Garage Hero */}
      <div
        id="explore"
        className="relative w-full h-[88svh] min-h-[560px] max-h-[820px] flex items-center justify-center bg-[#121110]"
      >
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center gap-3 text-[#B8B0A4] w-full h-full bg-[#121110]">
              <div className="w-10 h-10 rounded-full border-2 border-[#D7192F]/35 border-t-[#D7192F] animate-spin" />
              <span className="text-xs tracking-[0.22em] uppercase text-[#F5F1EA]/80">
                Loading 3D Night Garage
              </span>
            </div>
          }
        >
          <ShowroomScene
            mode="garage"
            selectedColor={selectedColor}
            autoRotate={autoRotate}
            activePreset={activePreset}
            zoomDeltaSignal={zoomDeltaSignal}
            resetSignal={resetSignal}
            reducedMotion={reducedMotion}
            active={sceneActive && heroInView}
            showHotspots={showHotspots}
            activeHotspotId={activeHotspot?.id || null}
            onSelectHotspot={handleSelectHotspot}
            scrollProgressRef={scrollProgressRef}
            onModelReady={() => {
              setModelReady(true);
              if (onHeroModelReady) onHeroModelReady();
            }}
          />
        </Suspense>

        {!modelReady && (
          <div className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 z-20 bg-[#1E1B19]/90 backdrop-blur-md border border-[#F5F1EA]/12 px-4 py-1.5 rounded-full flex items-center gap-2.5 text-[11px] tracking-[0.2em] text-[#F5F1EA] uppercase font-medium shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#FF8A3D] animate-ping" />
            <span>Loading BMW M4 Competition 3D</span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[72px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 text-[9px] font-medium tracking-[0.18em] text-[#B8B0A4]/80 uppercase motion-safe:animate-bounce"
        >
          <span>Scroll to explore</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#FF8A3D]" />
        </div>

        {/* Smaller, Semi-Transparent Dark Headline Card */}
        <div className="pointer-events-none absolute top-[68px] sm:top-24 left-3 sm:left-8 lg:left-10 z-20 max-w-[235px] sm:max-w-[330px]">
          <div className="hero-reveal pointer-events-auto rounded-2xl p-3 sm:p-5 bg-[#1E1B19]/80 backdrop-blur-md border border-[#F5F1EA]/12 shadow-[0_16px_38px_rgba(0,0,0,0.45)]">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF8A3D]/12 border border-[#FF8A3D]/35 text-[10px] font-semibold tracking-[0.2em] text-[#FF8A3D] uppercase mb-2.5">
              <Sparkles className="w-3 h-3 text-[#FF8A3D]" />
              <span>BMW AUTOVERSE</span>
            </div>

            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-[1.1] text-[#F5F1EA]">
              <span className="block text-[#B8B0A4] text-xs sm:text-sm font-semibold tracking-[0.16em] mb-1">
                THE ART OF
              </span>
              <span>AUTOMOTIVE PERFECTION.</span>
            </h1>

            <p className="mt-2 text-xs text-[#B8B0A4] leading-relaxed">
              View your car, pick a service, and book your bay in seconds.
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="btn-luxury inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D7192F] hover:bg-[#B81427] text-[#F5F1EA] text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase shadow-[0_8px_22px_rgba(215,25,47,0.35)] cursor-pointer"
              >
                <span>EXPLORE VEHICLE</span>
                <ArrowDownRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="btn-luxury inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#121110]/80 hover:bg-[#2A2522] border border-[#F5F1EA]/18 hover:border-[#FF8A3D]/45 text-[#F5F1EA] text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
              >
                <span>SERVICES</span>
              </button>
            </div>
          </div>
        </div>

        {/* Top-Right Drag Hint & Floating Pin Card */}
        <div className="hidden md:flex flex-col items-end gap-2 absolute top-24 right-8 lg:right-10 z-20 max-w-xs">
          <div className="pointer-events-none bg-[#1E1B19]/84 backdrop-blur-md border border-[#F5F1EA]/12 px-3.5 py-1.5 rounded-full flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] text-[#F5F1EA] uppercase shadow-md">
            <Move3d className="w-3.5 h-3.5 text-[#FF8A3D]" />
            <span>Drag to Orbit • Click 3D Pins</span>
          </div>

          {activeHotspot && (
            <div className="mt-1 w-72 sm:w-80 bg-[#1E1B19]/92 backdrop-blur-md rounded-2xl p-4 border border-[#FF8A3D]/35 shadow-[0_18px_40px_rgba(0,0,0,0.5)] text-left">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#FF8A3D]">
                    {activeHotspot.category}
                  </span>
                  <h3 className="font-display text-sm font-bold text-[#F5F1EA] mt-0.5">
                    {activeHotspot.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  aria-label="Close inspection panel"
                  className="p-1 rounded-full bg-[#121110] hover:bg-[#2A2522] text-[#F5F1EA] border border-[#F5F1EA]/12 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="mt-2 text-xs text-[#B8B0A4] leading-relaxed">
                {activeHotspot.description}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                {activeHotspot.metrics.map((m) => (
                  <div
                    key={m.key}
                    className="rounded-xl bg-[#121110] border border-[#F5F1EA]/10 px-2.5 py-1.5"
                  >
                    <span className="block text-[9px] uppercase tracking-[0.16em] text-[#B8B0A4]">
                      {m.key}
                    </span>
                    <span className="block text-[11px] font-semibold text-[#F5F1EA]">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>

              {onQuickBookService && (
                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onInspectService && activeHotspot.serviceId) {
                        onInspectService(activeHotspot.serviceId);
                      }
                      scrollToSection('services');
                    }}
                    className="w-full py-2 rounded-full bg-[#121110] hover:bg-[#2A2522] border border-[#F5F1EA]/15 hover:border-[#FF8A3D]/40 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F5F1EA] transition-all cursor-pointer"
                  >
                    View Service Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickBookService(activeHotspot.recommendedService);
                      scrollToSection('booking');
                    }}
                    className="w-full py-2 rounded-full bg-[#D7192F] hover:bg-[#B81427] text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F5F1EA] transition-all cursor-pointer shadow-[0_6px_18px_rgba(215,25,47,0.3)]"
                  >
                    Book this service ({activeHotspot.startingPrice})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Single-Row Bottom Night Garage Control Dock */}
        <div className="absolute bottom-4 sm:bottom-6 inset-x-3 sm:inset-x-8 z-20 flex justify-center pointer-events-none">
          <div className="pointer-events-auto flex items-center flex-nowrap gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-[#1E1B19]/88 backdrop-blur-md border border-[#F5F1EA]/14 shadow-[0_14px_36px_rgba(0,0,0,0.48)] overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* Camera Presets */}
            <div className="flex items-center flex-nowrap gap-1 pr-2 border-r border-[#F5F1EA]/12 shrink-0">
              {CAMERA_PRESETS.map((preset) => {
                const active = activePreset === preset.id;
                const shortLabel =
                  preset.id === 'hero'
                    ? '360°'
                    : preset.id === 'front'
                      ? 'Front'
                      : preset.id === 'side'
                        ? 'Side'
                        : preset.id === 'rear'
                          ? 'Rear'
                          : 'Top';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset.id)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-[#D7192F] text-[#F5F1EA] shadow-sm'
                        : 'text-[#B8B0A4] hover:text-[#F5F1EA] hover:bg-[#121110]/70'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Color Swatches + Active Color Name */}
            <div className="flex items-center flex-nowrap gap-1.5 pr-2 border-r border-[#F5F1EA]/12 shrink-0">
              {CAR_COLORS.map((color) => {
                const isSelected = selectedColor.id === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => onSelectColor(color)}
                    title={color.name}
                    aria-label={`Select ${color.name} finish`}
                    data-color-id={color.id}
                    className={`w-5 h-5 rounded-full border border-[#F5F1EA]/30 transition-transform shrink-0 cursor-pointer ${
                      isSelected
                        ? 'scale-115 ring-2 ring-[#D7192F] ring-offset-2 ring-offset-[#1E1B19]'
                        : 'opacity-85 hover:opacity-100 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
              <span
                data-testid="active-color-label"
                className="hidden sm:inline ml-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#F5F1EA] whitespace-nowrap"
              >
                {selectedColor.name}
              </span>
            </div>

            {/* Pins / Play-Pause / Zoom / Reset */}
            <div className="flex items-center flex-nowrap gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowHotspots((prev) => !prev)}
                title={showHotspots ? 'Hide 3D Inspection Pins' : 'Show 3D Inspection Pins'}
                aria-label="Toggle 3D inspection pins"
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  showHotspots
                    ? 'text-[#FF8A3D] bg-[#FF8A3D]/15'
                    : 'text-[#B8B0A4] hover:text-[#F5F1EA] hover:bg-[#121110]/70'
                }`}
              >
                <Crosshair className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleAutoRotate}
                title={autoRotate ? 'Pause 360° Rotation' : 'Resume 360° Rotation'}
                aria-label={autoRotate ? 'Pause 360 degree rotation' : 'Resume 360 degree rotation'}
                className="p-1.5 rounded-full text-[#F5F1EA] hover:bg-[#121110]/70 transition-colors cursor-pointer"
              >
                {autoRotate ? <Pause className="w-4 h-4 text-[#FF8A3D]" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => onZoom(1)}
                title="Zoom In"
                aria-label="Zoom in"
                className="p-1.5 rounded-full text-[#F5F1EA] hover:bg-[#121110]/70 transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onZoom(-1)}
                title="Zoom Out"
                aria-label="Zoom out"
                className="p-1.5 rounded-full text-[#F5F1EA] hover:bg-[#121110]/70 transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="Reset Camera Position"
                aria-label="Reset camera position"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase text-[#F5F1EA] hover:bg-[#121110]/70 hover:text-[#FF8A3D] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Floating Inspection Card */}
      {activeHotspot && (
        <div className="md:hidden container-studio pt-4">
          <div className="bg-[#1E1B19] rounded-2xl p-4 border border-[#FF8A3D]/35 shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#FF8A3D]">
                  {activeHotspot.category}
                </span>
                <h3 className="font-display text-sm font-bold text-[#F5F1EA]">
                  {activeHotspot.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveHotspot(null)}
                aria-label="Close inspection panel"
                className="p-1 rounded-full bg-[#121110] text-[#F5F1EA] border border-[#F5F1EA]/12"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-[#B8B0A4]">{activeHotspot.description}</p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-tech text-sm font-bold text-[#F5F1EA]">
                {activeHotspot.startingPrice} • {activeHotspot.duration}
              </span>
              {onQuickBookService && (
                <button
                  type="button"
                  onClick={() => {
                    onQuickBookService(activeHotspot.recommendedService);
                    scrollToSection('booking');
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#D7192F] text-[10px] font-semibold tracking-wider uppercase text-[#F5F1EA]"
                >
                  Book this service
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compact Spec Strip */}
      <div className="container-studio py-6">
        <div className="hero-spec-grid grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Architecture', value: 'S58 TwinPower 3.0L I6' },
            { label: 'Peak Output', value: '503 HP • 650 Nm' },
            { label: '0 – 100 km/h', value: '3.5 Seconds' },
            { label: 'Studio Standard', value: '9H Ceramic & Laser Care' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="hero-spec-card bg-[#1E1B19] rounded-2xl px-4 py-4 flex flex-col justify-between border border-[#F5F1EA]/10 shadow-sm hover:border-[#FF8A3D]/45 transition-colors"
            >
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B8B0A4]">
                {stat.label}
              </span>
              <span className="font-tech text-sm sm:text-base font-semibold text-[#F5F1EA] mt-1">
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center md:hidden text-[11px] tracking-[0.18em] text-[#B8B0A4] uppercase gap-2">
          <Compass className="w-3.5 h-3.5 text-[#FF8A3D]" />
          <span>Swipe to Rotate 360° • Pinch to Zoom</span>
        </div>
      </div>
    </section>
  );
}
