import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, MeshReflectorMaterial } from '@react-three/drei';

const RIB_COUNT = 12;
const DUST_COUNT = 160;

function createVolumetricMaterial(colorHex, opacity = 0.11) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(abs(dot(normalize(vNormalView), viewDir)), 1.85);
        float verticalFade = smoothstep(0.0, 0.45, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
        float pulse = 0.9 + 0.1 * sin(uTime * 0.7 + vUv.y * 3.0);
        float alpha = fresnel * verticalFade * uOpacity * pulse;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

function CurvedArchitecturalRibs({ lightingMode, reducedMotion }) {
  const beamGroupRef = useRef();
  const ledRefs = useRef([]);

  const ribGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(13.8, -0.05, 0),
      new THREE.Vector3(13.6, 2.5, 0),
      new THREE.Vector3(11.6, 5.4, 0),
      new THREE.Vector3(7.4, 7.2, 0),
      new THREE.Vector3(3.6, 7.55, 0),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.11, 8, false);
  }, []);

  const ledStripGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(13.65, 0.15, 0),
      new THREE.Vector3(13.45, 2.5, 0),
      new THREE.Vector3(11.45, 5.32, 0),
      new THREE.Vector3(7.35, 7.08, 0),
      new THREE.Vector3(3.8, 7.42, 0),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.024, 6, false);
  }, []);

  const ribs = useMemo(
    () =>
      Array.from({ length: RIB_COUNT }, (_, idx) => {
        const angle = (idx / RIB_COUNT) * Math.PI * 2;
        const isRedAccent = idx === 5 || idx === 7;
        return { angle, isRedAccent };
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!reducedMotion && beamGroupRef.current) {
      beamGroupRef.current.rotation.y = Math.sin(t * 0.12) * 0.22;
    }

    // Sequential LED illumination wave travelling around the showroom ribs
    ledRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const isRed = idx === 5 || idx === 7;
      const targetColor = new THREE.Color(
        isRed ? lightingMode.rearColor : lightingMode.ledPrimary
      );
      mat.color.lerp(targetColor, 0.08);

      if (!reducedMotion) {
        const wave = 0.5 + 0.5 * Math.sin(t * 1.45 - idx * 0.55);
        mat.opacity = (isRed ? 0.38 : 0.42) + wave * 0.48;
      } else {
        mat.opacity = isRed ? 0.55 : 0.72;
      }
    });
  });

  return (
    <group>
      {/* Outer dark charcoal curved showroom enclosure */}
      <mesh position={[0, 4.2, 0]}>
        <cylinderGeometry args={[15.5, 15.5, 10.5, 64, 1, true]} />
        <meshStandardMaterial
          color="#07090e"
          roughness={0.78}
          metalness={0.35}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Curved Architectural Ribs & Sequential LED Strips */}
      {ribs.map((rib, idx) => (
        <group key={idx} rotation={[0, rib.angle, 0]}>
          <mesh geometry={ribGeometry}>
            <meshStandardMaterial color="#111622" metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh geometry={ledStripGeometry}>
            <meshBasicMaterial
              ref={(el) => {
                ledRefs.current[idx] = el;
              }}
              color={rib.isRedAccent ? lightingMode.rearColor : lightingMode.ledPrimary}
              transparent
              opacity={0.7}
            />
          </mesh>
        </group>
      ))}

      {/* Upper & Lower Horizontal Perimeter LED Accent Rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.25, 0]}>
        <torusGeometry args={[14.0, 0.025, 8, 96]} />
        <meshBasicMaterial color={lightingMode.ledPrimary} transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.85, 0]}>
        <torusGeometry args={[12.2, 0.02, 8, 96]} />
        <meshBasicMaterial color={lightingMode.ledSecondary} transparent opacity={0.34} />
      </mesh>

      {/* Slowly Orbiting Architectural Blue Sweep Rig */}
      <group ref={beamGroupRef}>
        {[0, Math.PI].map((rot, idx) => (
          <mesh key={idx} rotation={[0, rot, 0]} position={[0, 3.6, 0]}>
            <cylinderGeometry args={[13.9, 13.9, 5.2, 24, 1, true, -0.18, 0.36]} />
            <meshBasicMaterial
              color={lightingMode.ledPrimary}
              transparent
              opacity={0.055}
              side={THREE.BackSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function InteractiveLightPylon({ position, color, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
    >
      {/* Brushed titanium pedestal base */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.32, 0.16, 24]} />
        <meshStandardMaterial color="#121722" metalness={0.88} roughness={0.28} />
      </mesh>

      {/* Sleek vertical architectural fin */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.14, 2.1, 0.24]} />
        <meshStandardMaterial color="#0d1119" metalness={0.85} roughness={0.26} />
      </mesh>

      {/* Illuminated LED core strip (interactive feedback on hover) */}
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[0.045, 1.92, 0.27]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 3.8 : 2.1}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function CeilingCanopyAndRays({ lightingMode, reducedMotion }) {
  const rayMatMain = useMemo(() => createVolumetricMaterial('#3b82f6', 0.095), []);
  const rayMatSoft = useMemo(() => createVolumetricMaterial('#dbeafe', 0.055), []);
  const sweepRayRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    rayMatMain.uniforms.uColor.value.lerp(new THREE.Color(lightingMode.ledPrimary), 0.06);
    if (!reducedMotion) {
      rayMatMain.uniforms.uTime.value = t;
      rayMatSoft.uniforms.uTime.value = t + 1.5;
      if (sweepRayRef.current) {
        sweepRayRef.current.rotation.y = t * 0.09;
      }
    }
  });

  return (
    <group>
      {/* Suspended Circular Architectural Canopy */}
      <mesh position={[0, 7.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.7, 0.14, 12, 72]} />
        <meshStandardMaterial color="#0f141e" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Soft White Studio Light Halo */}
      <mesh position={[0, 7.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.45, 0.045, 8, 72]} />
        <meshBasicMaterial color="#eff6ff" transparent opacity={0.85} />
      </mesh>

      {/* Dynamic Colored Outer Architectural Ring */}
      <mesh position={[0, 7.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.4, 0.03, 8, 72]} />
        <meshBasicMaterial color={lightingMode.ledPrimary} transparent opacity={0.72} />
      </mesh>

      {/* Volumetric Ceiling Light Rays */}
      <group ref={sweepRayRef}>
        <mesh position={[0, 3.65, 0]} material={rayMatSoft}>
          <cylinderGeometry args={[2.7, 4.9, 7.1, 48, 1, true]} />
        </mesh>
        <mesh position={[3.6, 3.4, -3.8]} rotation={[0.18, 0, 0.22]} material={rayMatMain}>
          <cylinderGeometry args={[0.75, 2.35, 7.2, 32, 1, true]} />
        </mesh>
        <mesh position={[-3.8, 3.4, -3.4]} rotation={[0.16, 0, -0.22]} material={rayMatMain}>
          <cylinderGeometry args={[0.75, 2.35, 7.2, 32, 1, true]} />
        </mesh>
      </group>
    </group>
  );
}

function FloatingShowroomDust({ reducedMotion }) {
  const pointsRef = useRef();

  const { positions, baseY, speeds } = useMemo(() => {
    const pos = new Float32Array(DUST_COUNT * 3);
    const yArr = new Float32Array(DUST_COUNT);
    const spdArr = new Float32Array(DUST_COUNT);

    for (let i = 0; i < DUST_COUNT; i++) {
      const angle = ((i * 137.5) % 360) * (Math.PI / 180);
      const radius = 3.1 + ((i * 29) % 84) / 10;
      const y = 0.25 + ((i * 17) % 58) / 10;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius;

      yArr[i] = y;
      spdArr[i] = 0.25 + (i % 5) * 0.1;
    }

    return { positions: pos, baseY: yArr, speeds: spdArr };
  }, []);

  useFrame(({ clock }) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = clock.getElapsedTime();
    const attr = pointsRef.current.geometry.attributes.position;
    for (let i = 0; i < DUST_COUNT; i++) {
      attr.array[i * 3 + 1] = baseY[i] + Math.sin(t * speeds[i] + i) * 0.18;
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.015;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={DUST_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color="#93c5fd"
        transparent
        opacity={0.42}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function createSpotlightPoolMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color('#7aa6e8') },
      uOpacity: { value: 0.1 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float dist = length(vUv - vec2(0.5)) * 2.0;
        float falloff = pow(clamp(1.0 - dist, 0.0, 1.0), 2.8);
        gl_FragColor = vec4(uColor, falloff * uOpacity);
      }
    `,
  });
}

function createFloorEdgeFadeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uBgColor: { value: new THREE.Color('#05070b') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uBgColor;
      varying vec2 vUv;
      void main() {
        float dist = length(vUv - vec2(0.5)) * 2.0;
        float edgeFade = smoothstep(0.28, 0.92, dist);
        gl_FragColor = vec4(uBgColor, edgeFade);
      }
    `,
  });
}

export default function FuturisticShowroom({
  accentColor,
  lightingMode,
  onCycleLightingMode,
  reducedMotion,
}) {
  const ringRef = useRef();
  const spotlightPoolMat = useMemo(() => createSpotlightPoolMaterial(), []);
  const floorFadeMat = useMemo(() => createFloorEdgeFadeMaterial(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!reducedMotion && ringRef.current) {
      ringRef.current.rotation.z = t * 0.06;
    }
    floorFadeMat.uniforms.uBgColor.value.lerp(new THREE.Color(lightingMode.fogColor), 0.1);
  });

  return (
    <group position={[0, -0.01, 0]}>
      {/* Dark Glossy Showroom Floor (#0a0d14) with Soft Blurred Car Reflections (zero specular washout) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[16, 64]} />
        <MeshReflectorMaterial
          blur={[320, 120]}
          resolution={512}
          mixBlur={1.0}
          mixStrength={1.65}
          mixContrast={1.08}
          roughness={0.9}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0a0d14"
          metalness={0.0}
          mirror={0.65}
          envMapIntensity={0.0}
        />
      </mesh>

      {/* Smooth radial fade into dark showroom background so outer floor never washes grey */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={floorFadeMat}>
        <planeGeometry args={[32, 32]} />
      </mesh>

      {/* Faint Spotlight Pool Under the Car Fading Smoothly into Dark Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={spotlightPoolMat}>
        <planeGeometry args={[7.2, 7.2]} />
      </mesh>

      {/* Single Thin, Subtle Ring Around the Car */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[2.76, 2.778, 96]} />
        <meshBasicMaterial
          color={accentColor || lightingMode.ledPrimary}
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>

      {/* Interactive Clickable 3D Lighting Pylons */}
      {onCycleLightingMode && (
        <>
          <InteractiveLightPylon
            position={[-4.6, 0, -3.5]}
            color={lightingMode.ledPrimary}
            onClick={onCycleLightingMode}
          />
          <InteractiveLightPylon
            position={[4.6, 0, -3.5]}
            color={lightingMode.ledSecondary}
            onClick={onCycleLightingMode}
          />
        </>
      )}

      {/* Soft Grounded Contact Shadow Under Tyres */}
      <ContactShadows
        position={[0, 0.012, 0]}
        opacity={0.88}
        scale={8.5}
        blur={2.1}
        far={2.6}
        color="#000000"
      />

      {/* Curved Architectural Pavilion, Volumetric Ceiling Rays & Floating Dust */}
      <CurvedArchitecturalRibs lightingMode={lightingMode} reducedMotion={reducedMotion} />
      <CeilingCanopyAndRays lightingMode={lightingMode} reducedMotion={reducedMotion} />
      <FloatingShowroomDust reducedMotion={reducedMotion} />
    </group>
  );
}
