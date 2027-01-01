import React from 'react';
import { ContactShadows, MeshReflectorMaterial } from '@react-three/drei';

function WorkshopCabinet({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 1.16, 0.72]} />
        <meshStandardMaterial color="#302a25" metalness={0.38} roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <boxGeometry args={[1.72, 0.08, 0.78]} />
        <meshStandardMaterial color="#1d1a17" metalness={0.52} roughness={0.36} />
      </mesh>
      {[-0.34, -0.04, 0.26, 0.56, 0.86].map((y) => (
        <React.Fragment key={y}>
          <mesh position={[0, y, 0.367]}>
            <boxGeometry args={[1.42, 0.018, 0.012]} />
            <meshStandardMaterial color="#77736d" metalness={0.65} roughness={0.32} />
          </mesh>
          <mesh position={[0, y + 0.09, 0.377]}>
            <boxGeometry args={[0.3, 0.025, 0.025]} />
            <meshStandardMaterial color="#B8B0A7" metalness={0.78} roughness={0.25} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh position={[0, 1.24, 0.15]}>
        <boxGeometry args={[1.22, 0.025, 0.42]} />
        <meshStandardMaterial color="#D7192F" metalness={0.28} roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.15, -0.43]}>
        <boxGeometry args={[1.72, 1.55, 0.12]} />
        <meshStandardMaterial color="#201b17" metalness={0.28} roughness={0.72} />
      </mesh>
      {[-0.48, -0.16, 0.16, 0.48].map((x, index) => (
        <group key={x} position={[x, 1.78, -0.34]} rotation={[0, 0, index % 2 ? 0.18 : -0.12]}>
          <mesh>
            <cylinderGeometry args={[0.022, 0.026, 0.52, 8]} />
            <meshStandardMaterial color="#bcb8ae" metalness={0.78} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.27, 0]}>
            <torusGeometry args={[0.06, 0.018, 6, 12]} />
            <meshStandardMaterial color="#bcb8ae" metalness={0.78} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {[-0.48, 0, 0.48].map((x, index) => (
        <group key={x} position={[x, 1.34, 0.08]}>
          <mesh>
            <cylinderGeometry args={[0.085, 0.095, 0.24, 12]} />
            <meshStandardMaterial
              color={index === 1 ? '#D7192F' : '#c9c4ba'}
              roughness={0.42}
              metalness={0.08}
            />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.026, 0.03, 0.08, 10]} />
            <meshStandardMaterial color="#252523" roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function WorkshopLiftPost({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.55, 0]} castShadow>
        <boxGeometry args={[0.24, 3.1, 0.34]} />
        <meshStandardMaterial color="#27221e" metalness={0.52} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.75, 0.18]}>
        <boxGeometry args={[0.26, 0.72, 0.035]} />
        <meshStandardMaterial color="#D7192F" metalness={0.22} roughness={0.42} />
      </mesh>
      <mesh position={[0.43, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.12, 0.94, 0.18]} />
        <meshStandardMaterial color="#55534f" metalness={0.72} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.72, 0.16, 0.76]} />
        <meshStandardMaterial color="#272725" metalness={0.55} roughness={0.42} />
      </mesh>
    </group>
  );
}

function WorkshopWall() {
  return (
    <group>
      <mesh position={[0, 3.7, -8.6]} receiveShadow>
        <planeGeometry args={[25, 8.2]} />
        <meshStandardMaterial color="#302a24" roughness={0.84} metalness={0.12} />
      </mesh>
      <mesh position={[0, 2.05, -8.48]}>
        <planeGeometry args={[10.8, 3.3]} />
        <meshStandardMaterial color="#403830" roughness={0.72} metalness={0.18} />
      </mesh>
      {Array.from({ length: 18 }, (_, index) => (
        <mesh key={index} position={[0, 0.48 + index * 0.18, -8.43]}>
          <boxGeometry args={[10.8, 0.025, 0.045]} />
          <meshStandardMaterial color="#28231e" roughness={0.58} metalness={0.48} />
        </mesh>
      ))}
      {[-6.3, -3.2, 3.2, 6.3].map((x) => (
        <mesh key={x} position={[x, 3.25, -8.32]}>
          <boxGeometry args={[0.12, 6.5, 0.18]} />
          <meshStandardMaterial color="#211d19" roughness={0.48} metalness={0.7} />
        </mesh>
      ))}
      {[-4.7, 0, 4.7].map((x) => (
        <mesh key={x} position={[x, 4.15, -8.3]}>
          <boxGeometry args={[3.1, 0.16, 0.12]} />
          <meshStandardMaterial
            color="#f1c994"
            emissive="#ff8a3d"
            emissiveIntensity={0.8}
            roughness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function WorkshopEnvironment() {
  return (
    <group>
      <WorkshopWall />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <MeshReflectorMaterial
          blur={[180, 60]}
          resolution={256}
          mixBlur={0.9}
          mixStrength={0.85}
          roughness={0.48}
          color="#211d19"
          metalness={0.18}
          mirror={0.3}
        />
      </mesh>

      <WorkshopCabinet position={[-5.2, 0, -4.3]} rotation={[0, 0.16, 0]} />
      <WorkshopCabinet position={[5.2, 0, -4.3]} rotation={[0, -0.16, 0]} />
      <WorkshopLiftPost position={[-3.9, 0, -0.6]} />
      <WorkshopLiftPost position={[3.9, 0, -0.6]} />

      <ContactShadows
        frames={1}
        resolution={256}
        position={[0, 0.006, 0]}
        opacity={0.62}
        scale={8}
        blur={1.5}
        far={2.6}
        color="#171615"
      />
    </group>
  );
}
