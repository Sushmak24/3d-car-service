import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { INSPECTION_HOTSPOTS } from '../../data/autoverseData';

function createBadgeTexture(badgeText, isActive) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  ctx.beginPath();
  ctx.arc(64, 64, 48, 0, Math.PI * 2);
  ctx.fillStyle = isActive ? 'rgba(215, 25, 47, 0.96)' : 'rgba(30, 27, 25, 0.9)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = isActive ? '#FF8A3D' : 'rgba(245, 241, 234, 0.85)';
  ctx.stroke();

  ctx.fillStyle = '#F5F1EA';
  ctx.font = 'bold 42px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 64, 66);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createDotTexture(hovered) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);

  ctx.beginPath();
  ctx.arc(32, 32, hovered ? 22 : 16, 0, Math.PI * 2);
  ctx.fillStyle = hovered ? 'rgba(215, 25, 47, 0.95)' : 'rgba(30, 27, 25, 0.88)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = hovered ? '#FF8A3D' : 'rgba(245, 241, 234, 0.88)';
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

const CAR_CENTER = new THREE.Vector3(0, 0.55, 0);

function MarkerPin({ spot, isActive, onSelect }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  const badgeTexture = useMemo(
    () => createBadgeTexture(spot.badge, isActive),
    [spot.badge, isActive]
  );

  const dotTexture = useMemo(() => createDotTexture(hovered), [hovered]);

  const pinVec = useMemo(() => {
    const v = new THREE.Vector3(...spot.position).sub(CAR_CENTER);
    return v.normalize();
  }, [spot.position]);

  const camVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    if (!groupRef.current) return;
    if (isActive) {
      groupRef.current.visible = true;
      return;
    }

    // Hide pins on the far side of the car relative to the active camera position
    camVec.copy(camera.position).sub(CAR_CENTER).normalize();
    const dot = pinVec.dot(camVec);
    groupRef.current.visible = dot > -0.05;
  });

  const spriteScale = isActive
    ? [0.24, 0.24, 1]
    : hovered
      ? [0.2, 0.2, 1]
      : [0.13, 0.13, 1];

  return (
    <group ref={groupRef} position={spot.position}>
      <sprite
        position={[0, isActive ? 0.12 : 0.1, 0]}
        scale={spriteScale}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(spot);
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
        <spriteMaterial
          map={isActive ? badgeTexture : dotTexture}
          transparent
          depthTest={false}
        />
      </sprite>
    </group>
  );
}

export default function InspectionMarkers({
  visible = true,
  activeHotspotId,
  onSelectHotspot,
}) {
  if (!visible) return null;

  return (
    <group>
      {INSPECTION_HOTSPOTS.map((spot) => (
        <MarkerPin
          key={spot.id}
          spot={spot}
          isActive={activeHotspotId === spot.id}
          onSelect={onSelectHotspot}
        />
      ))}
    </group>
  );
}
