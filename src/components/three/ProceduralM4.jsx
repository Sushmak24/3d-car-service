import React, { useMemo } from 'react';
import * as THREE from 'three';

export default function ProceduralM4({ selectedColor }) {
  const paintMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(selectedColor.hex),
        metalness: selectedColor.metalness,
        roughness: selectedColor.roughness,
        clearcoat: selectedColor.clearcoat,
        clearcoatRoughness: selectedColor.clearcoatRoughness,
        envMapIntensity: 1.5,
      }),
    [selectedColor]
  );

  const carbonMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#13161c'),
        metalness: 0.45,
        roughness: 0.28,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      }),
    []
  );

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#090d14'),
        metalness: 0.1,
        roughness: 0.05,
        transmission: 0.45,
        transparent: true,
        opacity: 0.82,
      }),
    []
  );

  const wheelPositions = [
    [-0.86, 0.34, 1.38],
    [0.86, 0.34, 1.38],
    [-0.88, 0.35, -1.38],
    [0.88, 0.35, -1.38],
  ];

  return (
    <group position={[0, 0, 0]}>
      {/* Lower chassis & aero floor */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow material={carbonMaterial}>
        <boxGeometry args={[1.82, 0.12, 4.46]} />
      </mesh>

      {/* Main sculpted body */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow material={paintMaterial}>
        <boxGeometry args={[1.84, 0.44, 4.42]} />
      </mesh>

      {/* Sculpted hood */}
      <mesh position={[0, 0.67, 1.15]} rotation={[0.08, 0, 0]} castShadow material={paintMaterial}>
        <boxGeometry args={[1.66, 0.16, 1.85]} />
      </mesh>

      {/* M4 Power Dome */}
      <mesh position={[0, 0.74, 1.1]} rotation={[0.08, 0, 0]} castShadow material={paintMaterial}>
        <boxGeometry args={[0.78, 0.08, 1.35]} />
      </mesh>

      {/* Fastback Cabin & Carbon Roof */}
      <mesh position={[0, 0.96, -0.22]} castShadow material={glassMaterial}>
        <boxGeometry args={[1.48, 0.46, 2.05]} />
      </mesh>
      <mesh position={[0, 1.19, -0.25]} castShadow material={carbonMaterial}>
        <boxGeometry args={[1.38, 0.05, 1.58]} />
      </mesh>

      {/* Rear Ducktail Spoiler */}
      <mesh position={[0, 0.77, -2.14]} rotation={[-0.22, 0, 0]} castShadow material={carbonMaterial}>
        <boxGeometry args={[1.56, 0.06, 0.2]} />
      </mesh>

      {/* Signature Twin Kidney Grille */}
      {[-0.22, 0.22].map((x, i) => (
        <mesh key={i} position={[x, 0.46, 2.22]} material={carbonMaterial}>
          <boxGeometry args={[0.34, 0.44, 0.06]} />
        </mesh>
      ))}

      {/* Glowing Laser Angel-Eye Headlights */}
      {[-0.66, 0.66].map((x, i) => (
        <group key={i} position={[x, 0.56, 2.2]}>
          <mesh>
            <boxGeometry args={[0.38, 0.1, 0.06]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#60a5fa"
              emissiveIntensity={3.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Glowing L-Shaped Rear Taillights */}
      {[-0.64, 0.64].map((x, i) => (
        <mesh key={i} position={[x, 0.6, -2.22]}>
          <boxGeometry args={[0.42, 0.09, 0.05]} />
          <meshStandardMaterial
            color="#ff2a2a"
            emissive="#ef4444"
            emissiveIntensity={3.0}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Quad Exhaust Tips */}
      {[-0.55, -0.4, 0.4, 0.55].map((x, i) => (
        <mesh key={i} position={[x, 0.2, -2.24]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.048, 0.048, 0.12, 20]} />
          <meshStandardMaterial color="#a1a9b8" metalness={0.95} roughness={0.2} />
        </mesh>
      ))}

      {/* M Forged Wheels + Calipers */}
      {wheelPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.26, 32]} />
            <meshStandardMaterial color="#0d0f14" roughness={0.75} metalness={0.15} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.27, 20]} />
            <meshStandardMaterial color="#c4ccd8" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh position={[pos[0] > 0 ? 0.06 : -0.06, 0.06, 0.11]}>
            <boxGeometry args={[0.08, 0.16, 0.12]} />
            <meshStandardMaterial color="#1c69d4" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
