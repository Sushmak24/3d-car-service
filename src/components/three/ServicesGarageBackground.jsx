import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import ParticlesBackdrop from '../ParticlesBackdrop';

function PerspectiveGridFloor() {
  const gridMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: new THREE.Color('#2563eb') },
          uAccent: { value: new THREE.Color('#60a5fa') },
        },
        vertexShader: `
          varying vec2 vWorldXZ;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldXZ = worldPos.xz;
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform vec3 uAccent;
          varying vec2 vWorldXZ;

          void main() {
            vec2 coord = vWorldXZ * 0.75;
            vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
            float line = min(grid.x, grid.y);
            float gridAlpha = 1.0 - min(line, 1.0);

            // Major accent lines every 4 cells
            vec2 majorCoord = vWorldXZ * 0.1875;
            vec2 majorGrid = abs(fract(majorCoord - 0.5) - 0.5) / fwidth(majorCoord);
            float majorLine = 1.0 - min(min(majorGrid.x, majorGrid.y), 1.0);

            float dist = length(vWorldXZ - vec2(0.0, -2.0));
            float fade = smoothstep(26.0, 3.0, dist);
            float nearFade = smoothstep(0.0, 1.5, dist);

            vec3 col = mix(uColor, uAccent, majorLine * 0.65);
            float alpha = (gridAlpha * 0.32 + majorLine * 0.24) * fade * nearFade;
            gl_FragColor = vec4(col, alpha);
          }
        `,
      }),
    []
  );

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, -3.5]} material={gridMat}>
      <planeGeometry args={[48, 44]} />
    </mesh>
  );
}

function WireframeWheel({ position, scale = 1, reducedMotion }) {
  const ref = useRef();

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z += delta * 0.16;
    ref.current.rotation.y = -0.35 + Math.sin(t * 0.35) * 0.12;
    ref.current.position.y = position[1] + Math.sin(t * 0.5) * 0.18;
  });

  return (
    <group ref={ref} position={position} scale={scale} rotation={[0.15, -0.35, 0]}>
      {/* Outer tyre */}
      <mesh>
        <torusGeometry args={[1.25, 0.32, 10, 28]} />
        <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.14} />
      </mesh>
      {/* Inner rim */}
      <mesh>
        <torusGeometry args={[0.82, 0.08, 8, 24]} />
        <meshBasicMaterial color="#60a5fa" wireframe transparent opacity={0.18} />
      </mesh>
      {/* 5 Spokes */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 5]}>
          <boxGeometry args={[0.12, 1.56, 0.14]} />
          <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.13} />
        </mesh>
      ))}
    </group>
  );
}

function WireframeBrakeDisc({ position, scale = 1, reducedMotion }) {
  const ref = useRef();

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z -= delta * 0.2;
    ref.current.rotation.x = 0.25 + Math.cos(t * 0.4) * 0.1;
    ref.current.position.y = position[1] + Math.cos(t * 0.45) * 0.16;
  });

  return (
    <group ref={ref} position={position} scale={scale} rotation={[0.25, 0.4, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.18, 1.18, 0.14, 24, 1]} />
        <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.15} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.48, 0.48, 0.26, 16]} />
        <meshBasicMaterial color="#60a5fa" wireframe transparent opacity={0.18} />
      </mesh>
      {/* Caliper arc */}
      <mesh rotation={[0, 0, -0.5]}>
        <torusGeometry args={[1.08, 0.18, 6, 10, 1.1]} />
        <meshBasicMaterial color="#60a5fa" wireframe transparent opacity={0.16} />
      </mesh>
    </group>
  );
}

function WireframeGear({ position, scale = 1, reducedMotion }) {
  const ref = useRef();
  const teeth = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), []);

  useFrame(({ clock }, delta) => {
    if (reducedMotion || !ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z += delta * 0.14;
    ref.current.position.y = position[1] + Math.sin(t * 0.4 + 1.2) * 0.15;
  });

  return (
    <group ref={ref} position={position} scale={scale} rotation={[-0.2, -0.3, 0]}>
      <mesh>
        <torusGeometry args={[0.88, 0.16, 8, 20]} />
        <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.14} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.34, 0.08, 6, 14]} />
        <meshBasicMaterial color="#60a5fa" wireframe transparent opacity={0.16} />
      </mesh>
      {teeth.map((ang, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(ang) * 1.08, Math.sin(ang) * 1.08, 0]}
          rotation={[0, 0, ang]}
        >
          <boxGeometry args={[0.24, 0.16, 0.18]} />
          <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.14} />
        </mesh>
      ))}
    </group>
  );
}

function GarageSceneRig({ isMobile, mouseRef, scrollRef, reducedMotion }) {
  const rigRef = useRef();

  useFrame(({ camera }) => {
    if (reducedMotion) return;
    const mx = mouseRef.current.x;
    const my = mouseRef.current.y;
    const sy = scrollRef.current;

    const targetX = mx * 0.48;
    const targetY = my * 0.25 + sy * 0.45;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.35 + targetY, 0.04);
    camera.lookAt(0, -0.6, -4);
  });

  return (
    <group ref={rigRef}>
      <PerspectiveGridFloor />

      {/* Left & Right edge floating wireframe parts (10–20% opacity) */}
      <WireframeWheel
        position={isMobile ? [-2.2, 0.9, -4.2] : [-5.1, 0.95, -3.4]}
        scale={isMobile ? 0.68 : 1.05}
        reducedMotion={reducedMotion}
      />
      <WireframeBrakeDisc
        position={isMobile ? [2.2, -0.45, -4.2] : [5.2, 0.75, -3.2]}
        scale={isMobile ? 0.68 : 1.05}
        reducedMotion={reducedMotion}
      />

      {!isMobile && (
        <>
          <WireframeGear
            position={[4.9, -1.05, -4.2]}
            scale={0.9}
            reducedMotion={reducedMotion}
          />
          <WireframeGear
            position={[-4.8, -1.1, -4.4]}
            scale={0.82}
            reducedMotion={reducedMotion}
          />
        </>
      )}
    </group>
  );
}

export default function ServicesGarageBackground({ sectionRef, reducedMotion }) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const mouseRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Pause 3D canvas whenever #services is off-screen
  useEffect(() => {
    const el = sectionRef?.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => setIsVisible(entries[0].isIntersecting),
      { rootMargin: '200px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [sectionRef]);

  // Passive mouse & scroll parallax listeners (zero React re-renders)
  useEffect(() => {
    if (reducedMotion || !isVisible) return;

    const onMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const el = sectionRef?.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(1, rect.height)));
      scrollRef.current = progress;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isVisible, reducedMotion, sectionRef]);

  return (
    <div
      className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-screen -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Dark navy digital garage base with seamless top/bottom fade into #050608 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #050608 0%, #070d1d 18%, #070d1d 82%, #050608 100%)',
        }}
      />

      {/* Reused ParticlesBackdrop for soft blue glows and slow drifting particles */}
      <ParticlesBackdrop contained count={isMobile ? 8 : 16} />

      {/* Sticky viewport-sized lightweight 3D Canvas (pauses when off-screen) */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <Canvas
          frameloop={isVisible ? 'always' : 'never'}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
          camera={{ position: [0, 0.35, 6.2], fov: 46, near: 0.1, far: 60 }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <fog attach="fog" args={['#070d1d', 10, 32]} />
          <GarageSceneRig
            isMobile={isMobile}
            mouseRef={mouseRef}
            scrollRef={scrollRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </div>
  );
}
