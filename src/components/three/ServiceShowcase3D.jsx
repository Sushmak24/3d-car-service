import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from '@react-three/drei';

function GeneralServiceModel({ accent }) {
  const turbineRef = useRef();
  const scanRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (turbineRef.current) turbineRef.current.rotation.z = t * 3.2;
    if (scanRef.current) scanRef.current.position.z = Math.sin(t * 1.1) * 0.8;
  });

  return (
    <group position={[0, 0.62, 0]}>
      {/* Billet Engine Block */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.62, 1.72]} />
        <meshStandardMaterial color="#1f2735" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Valve Cover */}
      <mesh position={[0, 0.37, 0]} castShadow>
        <boxGeometry args={[0.72, 0.14, 1.58]} />
        <meshPhysicalMaterial color="#101319" metalness={0.45} roughness={0.28} clearcoat={0.8} />
      </mesh>
      {/* 6 Metallic Intake Runners */}
      {[-0.6, -0.36, -0.12, 0.12, 0.36, 0.6].map((z, idx) => (
        <mesh key={idx} position={[0.48, 0.22, z]} rotation={[0, 0, -0.55]} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 0.5, 16]} />
          <meshStandardMaterial color="#c7d0dd" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}
      {/* Oil Filter Housing & Rotating Pulley */}
      <group position={[-0.6, 0, 0.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.22, 0.08, 16, 32]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        <group ref={turbineRef}>
          {[0, 1, 2, 3, 4, 5].map((b) => (
            <mesh key={b} rotation={[0, 0, (b * Math.PI) / 3]}>
              <boxGeometry args={[0.03, 0.32, 0.02]} />
              <meshStandardMaterial color={accent} metalness={0.85} roughness={0.22} />
            </mesh>
          ))}
        </group>
      </group>
      {/* Diagnostic Scan Plane */}
      <mesh ref={scanRef}>
        <planeGeometry args={[1.6, 1.1]} />
        <meshBasicMaterial color={accent} transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function BrakeCheckModel({ accent }) {
  const rotorRef = useRef();

  useFrame(({ clock }) => {
    if (rotorRef.current) {
      rotorRef.current.rotation.z = clock.getElapsedTime() * 0.7;
    }
  });

  return (
    <group position={[0, 0.74, 0]}>
      <group ref={rotorRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.78, 0.78, 0.09, 48]} />
          <meshStandardMaterial color="#9aa3b2" metalness={0.9} roughness={0.24} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.14, 32]} />
          <meshStandardMaterial color="#151a24" metalness={0.85} roughness={0.3} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0.048]}>
              <circleGeometry args={[0.025, 12]} />
              <meshBasicMaterial color="#090b10" />
            </mesh>
          );
        })}
      </group>

      {/* 6-Piston M Blue Caliper */}
      <mesh position={[0.62, 0.32, 0]} rotation={[0, 0, -0.45]} castShadow>
        <boxGeometry args={[0.34, 0.68, 0.24]} />
        <meshPhysicalMaterial color="#1c69d4" metalness={0.7} roughness={0.22} clearcoat={0.85} />
      </mesh>

      <mesh>
        <torusGeometry args={[1.05, 0.012, 8, 64]} />
        <meshBasicMaterial color={accent} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function WheelAlignmentModel({ accent }) {
  const wheelRef = useRef();

  useFrame(({ clock }) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z = clock.getElapsedTime() * 0.65;
    }
  });

  return (
    <group position={[0, 0.72, 0]}>
      <group ref={wheelRef}>
        {/* Tyre Tread */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.78, 0.78, 0.38, 40]} />
          <meshStandardMaterial color="#12151c" roughness={0.82} metalness={0.12} />
        </mesh>
        {/* Forged Alloy Barrel */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.4, 32]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Double Spokes */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 5]}>
            <boxGeometry args={[0.07, 0.96, 0.42]} />
            <meshStandardMaterial color="#1f2937" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>
      {/* Laser Alignment Frame */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.58, 0]}>
        <ringGeometry args={[0.92, 0.95, 64]} />
        <meshBasicMaterial color={accent} transparent opacity={0.75} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function DetailingCeramicModel({ accent }) {
  const shieldRef = useRef();

  useFrame(({ clock }) => {
    if (shieldRef.current) {
      shieldRef.current.rotation.y = clock.getElapsedTime() * 0.35;
    }
  });

  return (
    <group position={[0, 0.65, 0]}>
      {/* Glossy Painted Dome */}
      <mesh castShadow>
        <icosahedronGeometry args={[0.62, 3]} />
        <meshPhysicalMaterial
          color="#1657d6"
          metalness={0.35}
          roughness={0.4}
          clearcoat={0.5}
          clearcoatRoughness={0.15}
        />
      </mesh>
      {/* 9H Ceramic Molecular Lattice */}
      <mesh ref={shieldRef}>
        <icosahedronGeometry args={[0.88, 1]} />
        <meshStandardMaterial color={accent} wireframe transparent opacity={0.52} />
      </mesh>
      {/* Hydrophobic Water Beads */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(ang) * 1.12, Math.sin(ang * 2) * 0.28, Math.sin(ang) * 1.12]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshPhysicalMaterial color="#e0f2fe" transmission={0.85} roughness={0.04} />
          </mesh>
        );
      })}
    </group>
  );
}

function AcServiceModel({ accent }) {
  const fanRef = useRef();

  useFrame(({ clock }) => {
    if (fanRef.current) {
      fanRef.current.rotation.z = clock.getElapsedTime() * 4.2;
    }
  });

  return (
    <group position={[0, 0.68, 0]}>
      {/* Condenser / Evaporator Louver Core */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.38, 0.86, 0.22]} />
        <meshStandardMaterial color="#1b2434" metalness={0.82} roughness={0.32} />
      </mesh>
      {/* Cooling Fins */}
      {[-0.4, -0.2, 0, 0.2, 0.4].map((y, idx) => (
        <mesh key={idx} position={[0, y * 0.8, 0]}>
          <boxGeometry args={[1.28, 0.03, 0.25]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.22} />
        </mesh>
      ))}
      {/* Spinning Blower Fan */}
      <group position={[0, 0, 0.16]} ref={fanRef}>
        <mesh>
          <torusGeometry args={[0.36, 0.03, 12, 36]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
            <boxGeometry args={[0.06, 0.64, 0.03]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function BatteryCheckModel({ accent }) {
  const bars = useMemo(() => [-0.45, -0.15, 0.15, 0.45], []);

  return (
    <group position={[0, 0.56, 0]}>
      {/* AGM Battery Enclosure */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.42, 0.84, 0.88]} />
        <meshStandardMaterial color="#111622" metalness={0.4} roughness={0.45} />
      </mesh>
      {/* Top Plate */}
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[1.46, 0.08, 0.92]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.32} />
      </mesh>
      {/* Positive & Negative Terminals */}
      <mesh position={[-0.48, 0.56, 0.22]}>
        <cylinderGeometry args={[0.075, 0.075, 0.18, 20]} />
        <meshStandardMaterial color="#3b82f6" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0.48, 0.56, 0.22]}>
        <cylinderGeometry args={[0.075, 0.075, 0.18, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Charge Cell Indicators */}
      {bars.map((x, idx) => (
        <mesh key={idx} position={[x, 0.1, 0.45]}>
          <boxGeometry args={[0.18, 0.34, 0.03]} />
          <meshBasicMaterial color={accent} transparent opacity={0.45 + idx * 0.16} />
        </mesh>
      ))}
    </group>
  );
}

function ActiveServiceArtifact({ serviceId, accent, reducedMotion }) {
  const renderModel = () => {
    switch (serviceId) {
      case 'general-service':
        return <GeneralServiceModel accent={accent} />;
      case 'brake-check':
        return <BrakeCheckModel accent={accent} />;
      case 'wheel-alignment':
        return <WheelAlignmentModel accent={accent} />;
      case 'detailing-ceramic':
        return <DetailingCeramicModel accent={accent} />;
      case 'ac-service':
        return <AcServiceModel accent={accent} />;
      case 'battery-check':
        return <BatteryCheckModel accent={accent} />;
      default:
        return <GeneralServiceModel accent={accent} />;
    }
  };

  return (
    <Float
      speed={reducedMotion ? 0 : 1.4}
      rotationIntensity={reducedMotion ? 0 : 0.1}
      floatIntensity={reducedMotion ? 0 : 0.15}
    >
      {renderModel()}
    </Float>
  );
}

export default function ServiceShowcase3D({ activeService, reducedMotion }) {
  const accent = activeService?.accentColor || '#3b82f6';

  return (
    <div className="relative w-full h-full min-h-[340px] sm:min-h-[420px] select-none cursor-grab active:cursor-grabbing">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ position: [2.45, 1.45, 2.85], fov: 36 }}
      >
        <color attach="background" args={['#06080e']} />
        <fog attach="fog" args={['#06080e', 5.5, 13]} />

        <ambientLight intensity={0.42} />
        <spotLight position={[3.2, 5.2, 3.2]} angle={0.45} penumbra={0.9} intensity={65} castShadow color="#ffffff" />
        <spotLight position={[-3.5, 2.6, -2.5]} angle={0.5} penumbra={1} intensity={40} color={accent} />

        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={1.8} color="#ffffff" scale={[8, 0.8, 1]} position={[0, 4, -2]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} color={accent} scale={[7, 0.6, 1]} position={[-4, 2, 2]} target={[0, 0, 0]} />
        </Environment>

        <ActiveServiceArtifact
          serviceId={activeService?.id}
          accent={accent}
          reducedMotion={reducedMotion}
        />

        {/* Dark Glossy Pedestal Floor */}
        <group position={[0, -0.02, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[7, 48]} />
            <MeshReflectorMaterial
              blur={[240, 80]}
              resolution={256}
              mixBlur={1.0}
              mixStrength={1.8}
              roughness={0.85}
              color="#0a0d14"
              metalness={0.0}
              mirror={0.5}
              envMapIntensity={0.0}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <ringGeometry args={[1.38, 1.4, 64]} />
            <meshBasicMaterial color={accent} transparent opacity={0.55} />
          </mesh>
          <ContactShadows position={[0, 0.012, 0]} opacity={0.82} scale={5} blur={1.9} color="#000000" />
        </group>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          autoRotate={!reducedMotion}
          autoRotateSpeed={1.1}
          minPolarAngle={0.45}
          maxPolarAngle={Math.PI / 2 - 0.1}
          target={[0, 0.52, 0]}
        />
      </Canvas>
    </div>
  );
}
