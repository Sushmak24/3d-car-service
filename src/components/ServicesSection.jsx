import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BatteryCharging,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Disc,
  Gauge,
  Paintbrush,
  Plus,
  RotateCcw,
  Sparkles,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import {
  CAR_COLORS,
  INSPECTION_HOTSPOTS,
  SERVICE_CATEGORIES,
  SERVICES_DATA,
  formatINR,
} from '../data/autoverseData';
import { useReducedMotion } from '../hooks/useReducedMotion';

const ShowroomScene = lazy(() => import('./three/ShowroomScene'));

const SERVICE_ICONS = {
  'general-service': Wrench,
  'brake-repair': Disc,
  'wheel-alignment': Gauge,
  'ceramic-coating': Sparkles,
  'ac-service': Wind,
  'battery-check': BatteryCharging,
  'engine-diagnostics': Activity,
  'denting-painting': Paintbrush,
};
const SERVICES_CAR_COLOR = {
  ...CAR_COLORS.find((color) => color.id === 'metallic-silver'),
  hex: '#F5F5F2',
  name: 'White',
};

function getFramedCameraPosition(service) {
  const { cameraPosition, cameraTarget } = service.hotspot;
  return cameraPosition.map(
    (coordinate, index) => cameraTarget[index] + (coordinate - cameraTarget[index]) * 1.3
  );
}

function ServiceCard({
  service,
  isActive,
  isInEstimate,
  reducedMotion,
  onSelectService,
  onToggleEstimate,
  onOpenDetails,
}) {
  const Icon = SERVICE_ICONS[service.id] || Wrench;
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 6).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <article
      onClick={() => onSelectService(service)}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={{
        transform:
          tilt.rx !== 0 || tilt.ry !== 0
            ? `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px)`
            : undefined,
      }}
      className={`group relative rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer border bg-[#1E1B19] opacity-100 hover:-translate-y-1.5 hover:border-[#D7192F] hover:shadow-[0_14px_34px_rgba(215,25,47,0.14)] ${
        isActive
          ? 'border-[#D7192F] shadow-[0_14px_34px_rgba(215,25,47,0.16)]'
          : 'border-[#F5F1EA]/10 shadow-sm'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-[#D7192F]/20 bg-[#D7192F]/10 group-hover:bg-[#D7192F]/15 transition-colors">
            <Icon className="w-5 h-5 text-[#D7192F]" />
          </div>

          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase bg-[#121110] border border-[#F5F1EA]/10 text-[#B8B0A7]">
            {service.visualTag}
          </span>
        </div>

        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D7192F]">
          {service.category}
        </span>

        <h3 className="font-display text-base font-semibold text-[#F5F1EA] tracking-wide mt-1">
          {service.title}
        </h3>

        <p className="mt-2 text-xs text-[#B8B0A7] leading-relaxed">
          {service.shortDesc}
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-[#F5F1EA]/10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-tech text-lg font-bold text-[#F5F1EA]">{service.startingPrice}</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#B8B0A7]">
            <Clock className="w-3.5 h-3.5 text-[#D7192F]" />
            <span>{service.duration}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleEstimate(service.id);
            }}
            aria-pressed={isInEstimate}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer ${
              isInEstimate
                ? 'bg-[#D7192F] text-[#F5F1EA]'
                : 'bg-[#121110] hover:bg-[#2A2522] border border-[#F5F1EA]/15 text-[#F5F1EA]'
            }`}
          >
            {isInEstimate ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{isInEstimate ? 'Added' : 'Add to estimate'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectService(service);
              onOpenDetails(service);
            }}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full bg-[#1E1B19] hover:bg-[#D7192F] hover:text-[#F5F1EA] hover:border-[#D7192F] border border-[#F5F1EA]/15 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#F5F1EA] transition-colors cursor-pointer"
          >
            <span>Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ServicesSection({
  lightingMode,
  activeServiceId,
  onSelectActiveService,
  selectedEstimateIds = [],
  onToggleEstimateService,
  onBookService,
  sceneActive = false,
}) {
  const sectionRef = useRef(null);
  const stageContainerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState('All');
  const [modalService, setModalService] = useState(null);
  const [stageMounted, setStageMounted] = useState(false);
  const [stageInView, setStageInView] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraFocus, setCameraFocus] = useState({
    position: [5.6, 1.9, 6.1],
    target: [0, 0.42, 0],
    nonce: 0,
  });
  const lastFocusedServiceRef = useRef(activeServiceId);

  const activeService =
    SERVICES_DATA.find((s) => s.id === activeServiceId) || SERVICES_DATA[0];

  const activeHotspot =
    INSPECTION_HOTSPOTS.find((h) => h.serviceId === activeService.id) ||
    INSPECTION_HOTSPOTS[0];

  const filteredServices =
    activeCategory === 'All'
      ? SERVICES_DATA
      : SERVICES_DATA.filter((s) => s.category === activeCategory);

  const selectedServices = SERVICES_DATA.filter((s) => selectedEstimateIds.includes(s.id));
  const estimateTotal = selectedServices.reduce((sum, s) => sum + s.priceValue, 0);

  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries[0].isIntersecting;
        setStageInView(visible);
        if (visible) setStageMounted(true);
      },
      { rootMargin: '220px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!activeServiceId || lastFocusedServiceRef.current === activeServiceId) return;
    const matched = SERVICES_DATA.find((s) => s.id === activeServiceId);
    if (!matched) return;
    lastFocusedServiceRef.current = activeServiceId;
    setAutoRotate(false);
    setCameraFocus({
      position: getFramedCameraPosition(matched),
      target: matched.hotspot.cameraTarget,
      nonce: Date.now() + Math.random(),
    });
  }, [activeServiceId]);

  useEffect(() => {
    if (!modalService) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalService]);

  const focusServiceOnCar = (service) => {
    lastFocusedServiceRef.current = service.id;
    onSelectActiveService?.(service.id);
    setAutoRotate(false);
    setCameraFocus({
      position: getFramedCameraPosition(service),
      target: service.hotspot.cameraTarget,
      nonce: Date.now() + Math.random(),
    });
  };

  const handlePinClick = (spot) => {
    const matched = SERVICES_DATA.find((s) => s.id === spot.serviceId);
    if (matched) {
      focusServiceOnCar(matched);
    }
  };

  const handleReset3DView = () => {
    setAutoRotate(true);
    setCameraFocus({
      position: [5.6, 1.9, 6.1],
      target: [0, 0.42, 0],
      nonce: Date.now() + Math.random(),
    });
  };

  const handleBookNow = (serviceTitle) => {
    setModalService(null);
    onBookService?.(serviceTitle);
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const isActiveInEstimate = selectedEstimateIds.includes(activeService.id);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative py-16 scroll-mt-20 sm:scroll-mt-24 container-studio z-10"
    >
      <div
        className="pointer-events-none absolute -inset-x-8 -top-8 bottom-0 showroom-floor-grid opacity-80 -z-10"
        aria-hidden="true"
      />

      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.24em] text-[#D7192F] uppercase mb-2">
            <span className="w-8 h-[1px] bg-[#D7192F]" />
            <span>Interactive Service Inspection</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F1EA] tracking-tight">
            CAR SERVICES
          </h2>
        </div>
        <p className="text-sm sm:text-base text-[#B8B0A7] max-w-lg leading-relaxed">
          Click any service card or 3D pin on the car to inspect that part, add services to your
          estimate, or book directly.
        </p>
      </div>

      {/* ONE Large Interactive 3D Car Above the Grid */}
      <div id="services-stage" className="relative w-full rounded-3xl overflow-hidden bg-[#1E1B19] border border-[#F5F1EA]/10 shadow-[0_20px_50px_rgba(0,0,0,0.28)] mb-8 flex flex-col sm:block sm:h-[460px] lg:h-[500px]">
        <div ref={stageContainerRef} className="relative w-full h-[300px] sm:h-full">
          {stageMounted ? (
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center text-xs tracking-[0.22em] uppercase text-[#B8B0A7] bg-[#1E1B19]">
                  Loading 3D Inspection Car...
                </div>
              }
            >
              <ShowroomScene
                selectedColor={SERVICES_CAR_COLOR}
                mode="workshop"
                autoRotate={autoRotate}
                activePreset="hero"
                cameraFocus={cameraFocus}
                reducedMotion={reducedMotion}
                active={sceneActive && stageInView}
                lightingMode={lightingMode}
                showHotspots={true}
                activeHotspotId={activeHotspot.id}
                onSelectHotspot={handlePinClick}
              />
            </Suspense>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs tracking-[0.22em] uppercase text-[#B8B0A7] bg-[#1E1B19]">
              Preparing 3D Inspection Stage...
            </div>
          )}

          {/* Top Bar Info */}
          <div className="pointer-events-none absolute top-3 sm:top-4 left-3 sm:left-4 right-3 sm:right-4 flex flex-wrap items-center justify-between gap-2 z-10">
            <div className="rounded-full border border-[#F5F1EA]/12 bg-[#1E1B19]/95 px-3 py-1.5 text-[10px] sm:text-[11px] font-medium tracking-[0.12em] uppercase text-[#F5F1EA] shadow-lg max-w-[68%] sm:max-w-full truncate">
              Part:{' '}
              <span className="text-[#D7192F] font-semibold">
                {activeService.hotspot.partName} (Pin {activeService.code})
              </span>
            </div>

            <button
              type="button"
              onClick={handleReset3DView}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#F5F1EA]/15 bg-[#1E1B19] px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F5F1EA] shadow-lg hover:border-[#D7192F] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D7192F]" />
              <span>Reset 360°</span>
            </button>
          </div>
        </div>

        {/* Single Service Info Card */}
        <div className="pointer-events-none sm:absolute sm:bottom-4 sm:left-4 sm:right-4 flex justify-start z-10">
          <div className="pointer-events-auto w-full sm:w-auto sm:min-w-[420px] sm:max-w-lg bg-[#1E1B19] sm:rounded-2xl p-4 border-t sm:border border-[#F5F1EA]/10 shadow-lg">
            <div className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#D7192F]">
              {activeService.category} • {activeService.startingPrice} • {activeService.duration}
            </div>
            <div className="font-display text-sm sm:text-base font-bold text-[#F5F1EA] mt-0.5">
              {activeService.title}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBookNow(activeService.title)}
                className="btn-luxury inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#D7192F] hover:bg-[#B81427] text-[#F5F1EA] text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Book this service</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleEstimateService?.(activeService.id)}
                aria-pressed={isActiveInEstimate}
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                  isActiveInEstimate
                    ? 'bg-[#D7192F]/10 border border-[#D7192F] text-[#D7192F]'
                    : 'bg-[#121110] hover:bg-[#2A2522] border border-[#F5F1EA]/15 text-[#F5F1EA]'
                }`}
              >
                {isActiveInEstimate ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{isActiveInEstimate ? 'Added to estimate' : 'Add to estimate'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter car services by category"
        className="flex flex-wrap items-center gap-2 mb-6"
      >
        {SERVICE_CATEGORIES.map((category) => {
          const active = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D7192F] text-[#F5F1EA] shadow-[0_6px_18px_rgba(215,25,47,0.28)]'
                  : 'bg-[#1E1B19] border border-[#F5F1EA]/12 text-[#B8B0A7] hover:border-[#F5F1EA]/30 hover:text-[#F5F1EA]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Responsive 4 / 2 / 1 Service Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredServices.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            isActive={activeService.id === service.id}
            isInEstimate={selectedEstimateIds.includes(service.id)}
            reducedMotion={reducedMotion}
            onSelectService={focusServiceOnCar}
            onToggleEstimate={onToggleEstimateService}
            onOpenDetails={setModalService}
          />
        ))}
      </div>

      <div
        id="estimate"
        className="mt-8 scroll-mt-24 rounded-3xl border border-[#F5F1EA]/10 bg-[#1E1B19] p-5 sm:p-6"
        aria-label="Service estimate"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D7192F]">
              Live Estimate
            </div>
            <h3 className="mt-1 font-display text-xl font-bold text-[#F5F1EA]">
              SELECTED SERVICES
            </h3>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#B8B0A7]">
              Estimated Total
            </div>
            <div className="font-tech text-2xl font-bold text-[#F5F1EA]">
              {formatINR(estimateTotal)}
            </div>
          </div>
        </div>

        {selectedServices.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
            {selectedServices.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#F5F1EA]/10 bg-[#121110] px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[#F5F1EA]">
                    {service.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[#B8B0A7]">
                    {formatINR(service.priceValue)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleEstimateService?.(service.id)}
                  className="shrink-0 rounded-full p-2 text-[#B8B0A7] hover:bg-[#2A2522] hover:text-[#F5F1EA] transition-colors cursor-pointer"
                  aria-label={`Remove ${service.title} from estimate`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#B8B0A7]">
            No services selected. Use “Add to estimate” on any service card.
          </p>
        )}
      </div>

      {/* Floating Estimate Summary Bar */}
      {selectedServices.length > 0 && (
        <div
          role="region"
          aria-label="Selected services estimate summary"
          className="fixed bottom-4 right-4 sm:right-6 left-4 sm:left-auto z-40 sm:w-auto sm:min-w-[420px] bg-[#1E1B19] rounded-2xl px-4 sm:px-5 py-3 border border-[#D7192F]/40 shadow-[0_16px_40px_rgba(0,0,0,0.32)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 rounded-full bg-[#D7192F]/10 border border-[#D7192F]/25 text-xs font-semibold text-[#D7192F]">
              {selectedServices.length} Selected
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.18em] text-[#B8B0A7] block">
                Estimated Total
              </span>
              <span className="font-tech text-lg sm:text-xl font-bold text-[#F5F1EA]">
                {formatINR(estimateTotal)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#estimate"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById('estimate');
                if (el) {
                  el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
                }
              }}
              className="px-4 py-2 rounded-full bg-[#121110] hover:bg-[#2A2522] border border-[#F5F1EA]/15 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F5F1EA] transition-colors"
            >
              View Estimate
            </a>
            <button
              type="button"
              onClick={() => handleBookNow(selectedServices[0].title)}
              className="px-4 py-2 rounded-full bg-[#D7192F] hover:bg-[#B81427] text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F5F1EA] transition-colors cursor-pointer"
            >
              Book Selected
            </button>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {modalService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121110]/80 backdrop-blur-sm"
          onClick={() => setModalService(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
        >
          <div
            className="relative w-full max-w-2xl bg-[#1E1B19] rounded-3xl p-6 sm:p-8 border border-[#F5F1EA]/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalService(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-[#121110] hover:bg-[#2A2522] text-[#F5F1EA] transition-colors cursor-pointer"
              aria-label="Close service details"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D7192F] mb-2">
              <span>{modalService.category}</span>
              <span>•</span>
              <span>{modalService.visualTag}</span>
            </div>

            <h3
              id="service-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#F5F1EA]"
            >
              {modalService.title}
            </h3>

            <p className="mt-4 text-sm sm:text-base text-[#B8B0A7] leading-relaxed">
              {modalService.fullDesc}
            </p>

            <div className="mt-6">
              <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#B8B0A7] mb-3">
                What&apos;s Included
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {modalService.specs.map((spec) => (
                  <div
                    key={spec}
                    className="flex items-start gap-2 p-3 rounded-2xl bg-[#121110] border border-[#F5F1EA]/10 text-xs sm:text-sm text-[#F5F1EA]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#D7192F] shrink-0 mt-0.5" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#F5F1EA]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.2em] text-[#B8B0A7]">
                    Price
                  </span>
                  <span className="font-tech text-2xl font-bold text-[#F5F1EA]">
                    {modalService.startingPrice}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.2em] text-[#B8B0A7]">
                    Duration
                  </span>
                  <span className="font-tech text-base font-semibold text-[#F5F1EA]">
                    {modalService.duration}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBookNow(modalService.title)}
                className="btn-luxury px-6 py-3 rounded-full bg-[#D7192F] hover:bg-[#B81427] text-[#F5F1EA] text-xs font-semibold tracking-[0.2em] uppercase shadow-[0_8px_24px_rgba(215,25,47,0.3)] cursor-pointer"
              >
                Book now
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
