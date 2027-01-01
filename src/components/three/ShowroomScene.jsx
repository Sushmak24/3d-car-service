import React, { Component, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import gsap from 'gsap';
import BmwM4Model from './BmwM4Model';
import ProceduralM4 from './ProceduralM4';
import FuturisticShowroom from './FuturisticShowroom';
import NightGarageEnvironment from './NightGarageEnvironment';
import WorkshopEnvironment from './WorkshopEnvironment';
import InspectionMarkers from './InspectionMarkers';
import { CAMERA_PRESETS, LIGHTING_MODES } from '../../data/autoverseData';

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ResponsiveCameraFov() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const nextFov = aspect < 0.7 ? 74 : aspect < 1.05 ? 48 : 36;
    if (camera.fov !== nextFov) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);
  return null;
}

function CameraController({
  controlsRef,
  activePreset,
  cameraFocus,
  zoomDeltaSignal,
  resetSignal,
  isDragging,
  reducedMotion,
  scrollProgressRef,
}) {
  const { camera } = useThree();
  const isFirstRender = useRef(true);
  const isTweeningRef = useRef(false);
  const baseTargetYRef = useRef(0.42);
  const lastScrollRef = useRef(0);
  const parallaxAppliedRef = useRef(new THREE.Vector3());
  const camRightVecRef = useRef(new THREE.Vector3());
  const desiredParallaxRef = useRef(new THREE.Vector3());

  const animateCamera = useCallback(
    (pos, target) => {
      if (!controlsRef.current) return;
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(controlsRef.current.target);
      isTweeningRef.current = true;
      parallaxAppliedRef.current.set(0, 0, 0);
      baseTargetYRef.current = target[1];

      gsap.to(camera.position, {
        x: pos[0],
        y: pos[1],
        z: pos[2],
        duration: 1.1,
        ease: 'power3.inOut',
      });

      gsap.to(controlsRef.current.target, {
        x: target[0],
        y: target[1],
        z: target[2],
        duration: 1.1,
        ease: 'power3.inOut',
        onUpdate: () => controlsRef.current?.update(),
        onComplete: () => {
          isTweeningRef.current = false;
        },
      });
    },
    [camera, controlsRef]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      camera.position.set(5.4, 1.85, 5.6);
      const hero = CAMERA_PRESETS[0];
      animateCamera(hero.position, hero.target);
      return;
    }
    const preset = CAMERA_PRESETS.find((p) => p.id === activePreset) || CAMERA_PRESETS[0];
    animateCamera(preset.position, preset.target);
  }, [activePreset, animateCamera, camera]);

  useEffect(() => {
    if (!cameraFocus?.position || !cameraFocus?.target) return;
    animateCamera(cameraFocus.position, cameraFocus.target);
  }, [cameraFocus, animateCamera]);

  useEffect(() => {
    if (!resetSignal) return;
    const hero = CAMERA_PRESETS[0];
    animateCamera(hero.position, hero.target);
  }, [resetSignal, animateCamera]);

  useEffect(() => {
    if (!zoomDeltaSignal || !controlsRef.current) return;
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    const step = zoomDeltaSignal.delta > 0 ? 0.85 : -0.85;
    const nextPos = camera.position.clone().addScaledVector(direction, step);
    const dist = nextPos.distanceTo(controlsRef.current.target);
    if (dist < 3.0 || dist > 9.5) return;

    gsap.to(camera.position, {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      duration: 0.45,
      ease: 'power2.out',
    });
  }, [zoomDeltaSignal, camera, controlsRef]);

  useFrame(({ clock, pointer }, delta) => {
    if (!controlsRef.current) return;

    // Gentle non-drifting mouse camera parallax for 3D depth
    const parallaxActive = !reducedMotion && !isDragging && !isTweeningRef.current;
    if (parallaxActive) {
      camera.getWorldDirection(camRightVecRef.current);
      camRightVecRef.current.cross(camera.up).normalize();
      desiredParallaxRef.current
        .copy(camRightVecRef.current)
        .multiplyScalar(pointer.x * 0.24);
      desiredParallaxRef.current.y += pointer.y * 0.08;
    } else {
      desiredParallaxRef.current.set(0, 0, 0);
    }

    const lerpFactor = Math.min(1, delta * 3.5);
    const prevX = parallaxAppliedRef.current.x;
    const prevY = parallaxAppliedRef.current.y;
    const prevZ = parallaxAppliedRef.current.z;

    parallaxAppliedRef.current.lerp(desiredParallaxRef.current, lerpFactor);
    camera.position.x += parallaxAppliedRef.current.x - prevX;
    camera.position.y += parallaxAppliedRef.current.y - prevY;
    camera.position.z += parallaxAppliedRef.current.z - prevZ;

    if (reducedMotion || isDragging || isTweeningRef.current) return;
    const t = clock.getElapsedTime();
    controlsRef.current.target.y = baseTargetYRef.current + Math.sin(t * 0.45) * 0.014;

    if (scrollProgressRef) {
      const sp = scrollProgressRef.current || 0;
      const deltaScroll = sp - lastScrollRef.current;
      if (Math.abs(deltaScroll) > 0.0005) {
        const offset = camera.position.clone().sub(controlsRef.current.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), deltaScroll * 1.1);
        camera.position.copy(controlsRef.current.target).add(offset);
        lastScrollRef.current = sp;
      }
    }
  });

  return null;
}

function GarageLights() {
  return (
    <>
      <ambientLight intensity={0.42} color="#ffffff" />

      {/* Neutral white key lights keep the car paint brightest and true Racing Red */}
      <directionalLight
        position={[3.8, 7.6, 4.4]}
        intensity={2.25}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
        color="#ffffff"
      />

      <spotLight
        position={[4.6, 3.3, 4.4]}
        angle={0.4}
        penumbra={1}
        intensity={34}
        distance={14}
        color="#ffffff"
      />
      <spotLight
        position={[-4.2, 3.3, 4.4]}
        angle={0.4}
        penumbra={1}
        intensity={30}
        distance={14}
        color="#f8fafc"
      />
      <pointLight position={[0, 1.4, 4.6]} intensity={4.8} color="#ffffff" distance={7.2} />

      {/* Warm orange grazing rim lights ONLY along rear shoulders & car edges */}
      <spotLight
        position={[-5.1, 1.45, -4.6]}
        angle={0.34}
        penumbra={1}
        intensity={28}
        distance={12}
        color="#FF8A3D"
      />
      <spotLight
        position={[5.1, 1.45, -4.6]}
        angle={0.34}
        penumbra={1}
        intensity={28}
        distance={12}
        color="#FF8A3D"
      />
    </>
  );
}

function SoftGarageLights() {
  return (
    <>
      <ambientLight intensity={0.58} color="#f0e4d3" />
      <directionalLight
        position={[3.8, 7.6, 4.4]}
        intensity={1.45}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
        color="#fff1df"
      />
      <spotLight
        position={[4.6, 3.3, 4.4]}
        angle={0.42}
        penumbra={1}
        intensity={18}
        distance={14}
        color="#fff1df"
      />
      <spotLight
        position={[-4.2, 3.3, 4.4]}
        angle={0.42}
        penumbra={1}
        intensity={16}
        distance={14}
        color="#f8e9d4"
      />
      <pointLight position={[0, 1.4, 4.6]} intensity={2.2} color="#fff0dd" distance={7.2} />
    </>
  );
}

function DynamicShowroomLights({ lightingMode, reducedMotion, scrollProgressRef }) {
  const keyLightRef = useRef();
  const rimLightRef = useRef();
  const rearAccentRef = useRef();
  const ambientPulseRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const lerpSpeed = 0.08;
    const scrollBoost = scrollProgressRef ? scrollProgressRef.current * 14 : 0;

    if (keyLightRef.current) {
      const targetKey = Math.min(55, lightingMode.keyIntensity * 0.36);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        targetKey,
        lerpSpeed
      );
    }

    if (rimLightRef.current) {
      const targetRim = 44 + scrollBoost * 0.4 + (reducedMotion ? 0 : Math.sin(t * 0.8) * 4);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        targetRim,
        lerpSpeed
      );
      if (!reducedMotion) {
        rimLightRef.current.position.x = -5.0 + Math.sin(t * 0.35) * 0.8;
      }
    }

    if (rearAccentRef.current) {
      rearAccentRef.current.color.lerp(new THREE.Color(lightingMode.rearColor), lerpSpeed);
      const targetRear = 2.6 + (reducedMotion ? 0 : Math.cos(t * 0.7) * 0.3);
      rearAccentRef.current.intensity = THREE.MathUtils.lerp(
        rearAccentRef.current.intensity,
        targetRear,
        lerpSpeed
      );
    }

    if (ambientPulseRef.current && !reducedMotion) {
      ambientPulseRef.current.intensity = 0.62 + Math.sin(t * 0.4) * 0.02;
    }
  });

  return (
    <>
      <ambientLight ref={ambientPulseRef} intensity={0.62} color="#ffffff" />

      <spotLight
        ref={keyLightRef}
        position={[3.4, 7.8, 4.0]}
        angle={0.28}
        penumbra={1}
        intensity={52}
        distance={16}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        color="#ffffff"
      />

      <spotLight
        position={[5.4, 2.0, 3.2]}
        angle={0.36}
        penumbra={1}
        intensity={38}
        distance={15}
        color="#f8fafc"
      />

      <spotLight
        ref={rimLightRef}
        position={[-5.0, 2.0, -3.6]}
        angle={0.38}
        penumbra={1}
        intensity={44}
        distance={15}
        color="#ffffff"
      />

      <spotLight
        position={[-5.2, 2.1, 3.2]}
        angle={0.36}
        penumbra={1}
        intensity={30}
        distance={14}
        color="#f1f5f9"
      />

      <pointLight position={[0, 1.15, 4.6]} intensity={5.2} color="#ffffff" distance={7.5} />
      <pointLight ref={rearAccentRef} position={[0, 0.95, -4.6]} intensity={2.6} color={lightingMode.rearColor} distance={5.5} />
    </>
  );
}

export default function ShowroomScene({
  selectedColor,
  autoRotate,
  activePreset,
  cameraFocus = null,
  zoomDeltaSignal,
  resetSignal,
  reducedMotion,
  active = true,
  mode = 'studio',
  lightingMode = LIGHTING_MODES[0],
  onCycleLightingMode,
  showHotspots = false,
  activeHotspotId = null,
  onSelectHotspot,
  scrollProgressRef,
  onModelReady,
}) {
  const controlsRef = useRef();
  const [isDragging, setIsDragging] = useState(false);
  const isGarageMode = mode === 'garage';
  const isServicesGarageMode = mode === 'servicesGarage';
  const isWorkshopMode = mode === 'workshop';

  return (
    <div
      className={`relative w-full h-full select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isGarageMode || isServicesGarageMode ? 0.96 : isWorkshopMode ? 1.04 : 1.0,
        }}
        camera={{ position: [4.35, 1.4, 4.6], fov: 36, near: 0.1, far: 120 }}
        onPointerDown={() => setIsDragging(true)}
        onPointerUp={() => setIsDragging(false)}
        onPointerLeave={() => setIsDragging(false)}
      >
        {isServicesGarageMode ? (
          <>
            <SoftGarageLights />
            <Environment resolution={256} frames={1} environmentIntensity={0.3}>
              <group rotation={[-Math.PI / 3, 0, 0]}>
                <Lightformer
                  form="rect"
                  intensity={0.72}
                  color="#fff4e4"
                  scale={[9.5, 0.36, 1]}
                  position={[0, 6.2, -1.5]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.48}
                  color="#f8ead8"
                  scale={[8.5, 0.28, 1]}
                  position={[-6.0, 2.5, 1.8]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.48}
                  color="#f8ead8"
                  scale={[8.5, 0.28, 1]}
                  position={[6.0, 2.5, 1.8]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.28}
                  color="#ff8a3d"
                  scale={[7.0, 0.22, 1]}
                  position={[0, 1.6, -6.5]}
                  target={[0, 0.4, 0]}
                />
              </group>
            </Environment>
            <NightGarageEnvironment />
          </>
        ) : isWorkshopMode ? (
          <>
            <color attach="background" args={['#65645f']} />
            <fog attach="fog" args={['#65645f', 14, 34]} />
            <ambientLight intensity={0.72} color="#eeeae2" />
            <hemisphereLight args={['#f5f2ea', '#353432', 1.0]} />
            <directionalLight
              position={[0, 8, 3]}
              intensity={2.1}
              castShadow
              shadow-mapSize={[1024, 1024]}
              shadow-camera-near={1}
              shadow-camera-far={22}
              shadow-camera-left={-7}
              shadow-camera-right={7}
              shadow-camera-top={7}
              shadow-camera-bottom={-7}
              color="#fff9ee"
            />
            <spotLight
              position={[-4, 6, 1]}
              angle={0.52}
              penumbra={0.8}
              intensity={44}
              distance={18}
              color="#fff5df"
            />
            <spotLight
              position={[4, 6, 0]}
              angle={0.52}
              penumbra={0.8}
              intensity={44}
              distance={18}
              color="#f4f3ef"
            />
            <spotLight
              position={[0, 4.2, -5]}
              angle={0.62}
              penumbra={1}
              intensity={34}
              distance={16}
              color="#ffffff"
            />
            <pointLight position={[-5.3, 2.4, -4.4]} intensity={3.5} distance={7} color="#D7192F" />
            <Suspense fallback={null}>
              <Environment
                files="/hdri/warehouse.hdr"
                background
                backgroundBlurriness={0.16}
                backgroundIntensity={0.72}
                environmentIntensity={0.5}
              />
            </Suspense>
            <WorkshopEnvironment />
          </>
        ) : isGarageMode ? (
          <>
            <GarageLights />
            <Environment resolution={256} frames={1} environmentIntensity={0.42}>
              <group rotation={[-Math.PI / 3, 0, 0]}>
                <Lightformer
                  form="rect"
                  intensity={0.95}
                  color="#ffffff"
                  scale={[9.5, 0.36, 1]}
                  position={[0, 6.2, -1.5]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.65}
                  color="#f8fafc"
                  scale={[8.5, 0.28, 1]}
                  position={[-6.0, 2.5, 1.8]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.65}
                  color="#f8fafc"
                  scale={[8.5, 0.28, 1]}
                  position={[6.0, 2.5, 1.8]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.4}
                  color="#FF8A3D"
                  scale={[7.0, 0.22, 1]}
                  position={[0, 1.6, -6.5]}
                  target={[0, 0.4, 0]}
                />
              </group>
            </Environment>
            <NightGarageEnvironment />

            {/* Soft contact shadow grounding the tyres */}
            <ContactShadows
              frames={65}
              resolution={256}
              position={[0, 0.006, 0]}
              opacity={0.92}
              scale={9.0}
              blur={1.7}
              far={2.8}
              color="#000000"
            />
          </>
        ) : (
          <>
            <color attach="background" args={[lightingMode.fogColor]} />
            <fog attach="fog" args={[lightingMode.fogColor, 12, 28]} />

            <DynamicShowroomLights
              lightingMode={lightingMode}
              reducedMotion={reducedMotion}
              scrollProgressRef={scrollProgressRef}
            />

            <Environment resolution={256} frames={1}>
              <group rotation={[-Math.PI / 3, 0, 0]}>
                <Lightformer
                  form="rect"
                  intensity={1.05}
                  color="#ffffff"
                  scale={[10, 0.42, 1]}
                  position={[0, 6.2, -1.8]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.7}
                  color="#f8fafc"
                  scale={[9, 0.32, 1]}
                  position={[-6.0, 2.6, 1.5]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.7}
                  color="#f8fafc"
                  scale={[9, 0.32, 1]}
                  position={[6.0, 2.6, 1.5]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="ring"
                  intensity={0.5}
                  color="#ffffff"
                  scale={5.0}
                  position={[0, 6.5, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                />
              </group>
            </Environment>

            <FuturisticShowroom
              accentColor={selectedColor.accent}
              lightingMode={lightingMode}
              onCycleLightingMode={onCycleLightingMode}
              reducedMotion={reducedMotion}
            />
          </>
        )}

        {/* Vehicle Model + Optional 3D Inspection Hotspots */}
        <ModelErrorBoundary fallback={<ProceduralM4 selectedColor={selectedColor} />}>
          <Suspense fallback={<ProceduralM4 selectedColor={selectedColor} />}>
            <BmwM4Model
              selectedColor={selectedColor}
              headlightBoost={isGarageMode || isServicesGarageMode || isWorkshopMode ? 2.6 : lightingMode.headlightIntensity}
              reducedMotion={reducedMotion}
              onLoaded={onModelReady}
            />
          </Suspense>
        </ModelErrorBoundary>

        {showHotspots && onSelectHotspot && (
          <InspectionMarkers
            visible={showHotspots}
            activeHotspotId={activeHotspotId}
            onSelectHotspot={onSelectHotspot}
          />
        )}

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.055}
          enableZoom={false}
          autoRotate={autoRotate && !reducedMotion && !isDragging}
          autoRotateSpeed={0.65}
          minDistance={3.0}
          maxDistance={isGarageMode ? 8.2 : 9.5}
          minPolarAngle={0.28}
          maxPolarAngle={Math.PI / 2 - 0.05}
          target={[0, 0.42, 0]}
        />

        <ResponsiveCameraFov />
        <CameraController
          controlsRef={controlsRef}
          activePreset={activePreset}
          cameraFocus={cameraFocus}
          zoomDeltaSignal={zoomDeltaSignal}
          resetSignal={resetSignal}
          isDragging={isDragging}
          reducedMotion={reducedMotion}
          scrollProgressRef={scrollProgressRef}
        />
      </Canvas>
    </div>
  );
}
