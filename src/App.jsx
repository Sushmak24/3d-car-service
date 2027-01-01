import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import LoadingScreen from './components/LoadingScreen';
import { CAR_COLORS, LIGHTING_MODES, SERVICES_DATA } from './data/autoverseData';

const ServicesSection = lazy(() => import('./components/ServicesSection'));
const BookingSection = lazy(() => import('./components/BookingSection'));
const StatusSection = lazy(() => import('./components/StatusSection'));
const Footer = lazy(() => import('./components/Footer'));

const SECTION_IDS = ['home', 'explore', 'services', 'estimate', 'booking', 'status', 'contact'];

export default function App() {
  const [heroReady, setHeroReady] = useState(false);
  const [selectedColor, setSelectedColor] = useState(CAR_COLORS[3]); // Racing Red default
  const [autoRotate, setAutoRotate] = useState(true);
  const [activePreset, setActivePreset] = useState('hero');
  const [zoomDeltaSignal, setZoomDeltaSignal] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [preselectedService, setPreselectedService] = useState(SERVICES_DATA[0].title);
  const [activeServiceId, setActiveServiceId] = useState(SERVICES_DATA[0].id);
  const [selectedEstimateIds, setSelectedEstimateIds] = useState([]);
  const [activeSection, setActiveSection] = useState('home');
  const [active3DScene, setActive3DScene] = useState('hero');
  const [lightingModeIdx, setLightingModeIdx] = useState(0);

  // Ref updated passively on scroll for silky 60 FPS Three.js camera/lighting synchronization
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateActiveSection = () => {
      const probeY = window.innerHeight * 0.38;
      let current = 'home';

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          current = id;
          break;
        }
        if (rect.top <= probeY) {
          current = id;
        }
      }

      setActiveSection(current === 'explore' ? 'home' : current);

      // Keep strictly one 3D scene rendering at a time (closest 3D stage to viewport center)
      const viewportCenter = window.innerHeight * 0.5;
      const stages = [
        { key: 'hero', el: document.getElementById('explore') },
        { key: 'services', el: document.getElementById('services-stage') || document.getElementById('services') },
      ];
      let bestKey = 'hero';
      let bestDist = Infinity;
      for (const stage of stages) {
        if (!stage.el) continue;
        const r = stage.el.getBoundingClientRect();
        const center = (r.top + r.bottom) * 0.5;
        const dist = Math.abs(center - viewportCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestKey = stage.key;
        }
      }
      setActive3DScene(bestKey);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateActiveSection();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActiveSection();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleZoom = useCallback((delta) => {
    setZoomDeltaSignal({ delta, nonce: Date.now() + Math.random() });
  }, []);

  const handleResetCamera = useCallback(() => {
    setActivePreset('hero');
    setAutoRotate(true);
    setResetSignal((n) => n + 1);
  }, []);

  const handleCycleLightingMode = useCallback(() => {
    setLightingModeIdx((prev) => (prev + 1) % LIGHTING_MODES.length);
  }, []);

  const handleToggleEstimateService = useCallback((serviceId) => {
    setSelectedEstimateIds((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]
    );
  }, []);

  const handleBookService = useCallback((serviceTitle) => {
    setPreselectedService(serviceTitle);
    const matched = SERVICES_DATA.find((s) => s.title === serviceTitle);
    if (matched) {
      setActiveServiceId(matched.id);
      setSelectedEstimateIds((prev) => (prev.includes(matched.id) ? prev : [...prev, matched.id]));
    }
  }, []);

  const activeLightingMode = LIGHTING_MODES[lightingModeIdx];

  return (
    <div className="relative min-h-screen bg-[#121110] text-[#F5F1EA]">
      <LoadingScreen ready={heroReady} />
      <Navbar activeSection={activeSection} />

      <main id="main-content">
        <HeroSection
          selectedColor={selectedColor}
          onSelectColor={setSelectedColor}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate((prev) => !prev)}
          onSetAutoRotate={setAutoRotate}
          activePreset={activePreset}
          onSelectPreset={setActivePreset}
          zoomDeltaSignal={zoomDeltaSignal}
          onZoom={handleZoom}
          resetSignal={resetSignal}
          onResetCamera={handleResetCamera}
          lightingMode={activeLightingMode}
          onCycleLightingMode={handleCycleLightingMode}
          scrollProgressRef={scrollProgressRef}
          onQuickBookService={handleBookService}
          onInspectService={setActiveServiceId}
          sceneActive={active3DScene === 'hero'}
          onHeroModelReady={() => setHeroReady(true)}
        />

        <div className="bg-[#121110] text-[#F5F1EA]">
          <Suspense
            fallback={
              <div className="py-16 text-center text-xs tracking-widest text-zinc-500 uppercase">
                Loading Studio...
              </div>
            }
          >
            <ServicesSection
              lightingMode={activeLightingMode}
              activeServiceId={activeServiceId}
              onSelectActiveService={setActiveServiceId}
              selectedEstimateIds={selectedEstimateIds}
              onToggleEstimateService={handleToggleEstimateService}
              onBookService={handleBookService}
              sceneActive={active3DScene === 'services'}
            />
            <BookingSection
              preselectedService={preselectedService}
              selectedColor={selectedColor}
            />
            <StatusSection />
          </Suspense>

          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
