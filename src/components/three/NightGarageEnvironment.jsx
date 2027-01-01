import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { MeshReflectorMaterial } from '@react-three/drei';

function createConcreteTextures() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = '#36322f';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 8000; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.7 + rand() * 3.8;
    const shade = Math.floor(34 + rand() * 36);
    const alpha = 0.08 + rand() * 0.16;
    cCtx.fillStyle = `rgba(${shade + 4}, ${shade + 1}, ${shade - 2}, ${alpha})`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bShade = Math.floor(88 + rand() * 80);
    bCtx.fillStyle = `rgba(${bShade}, ${bShade}, ${bShade}, ${alpha * 1.5})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Architectural concrete panel joints + subtle tie holes
  cCtx.strokeStyle = 'rgba(12, 11, 10, 0.65)';
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = 'rgba(32, 32, 32, 0.9)';
  bCtx.lineWidth = 2;

  for (let step = 128; step < size; step += 128) {
    cCtx.beginPath();
    cCtx.moveTo(0, step);
    cCtx.lineTo(size, step);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(0, step);
    bCtx.lineTo(size, step);
    bCtx.stroke();
  }

  for (let col = 256; col <= size; col += 256) {
    cCtx.beginPath();
    cCtx.moveTo(col, 0);
    cCtx.lineTo(col, size);
    cCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(col, 0);
    bCtx.lineTo(col, size);
    bCtx.stroke();
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(5, 2.2);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(5, 2.2);
  bumpTex.needsUpdate = true;

  return { colorTex, bumpTex };
}

function createFloorRoughnessTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#686868';
  ctx.fillRect(0, 0, size, size);

  let seed = 4099;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 1800; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 2 + rand() * 14;
    const val = Math.floor(66 + rand() * 72);
    ctx.fillStyle = `rgba(${val}, ${val}, ${val}, 0.14)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(180, 180, 180, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.needsUpdate = true;
  return tex;
}

function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 138, 61, 0.95)');
  grad.addColorStop(0.3, 'rgba(255, 138, 61, 0.42)');
  grad.addColorStop(0.68, 'rgba(255, 138, 61, 0.1)');
  grad.addColorStop(1, 'rgba(18, 17, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLampBeamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Vertical soft beam falloff multiplied by horizontal Gaussian fade so edges NEVER show hard lines
  const imgData = ctx.createImageData(128, 192);
  for (let y = 0; y < 192; y += 1) {
    const v = y / 191;
    const vertFade = Math.sin(Math.min(1, v * 1.15) * Math.PI * 0.5) * Math.pow(1 - v, 1.35);
    for (let x = 0; x < 128; x += 1) {
      const u = (x - 64) / 64;
      const horizSpread = 0.25 + v * 0.65;
      const gauss = Math.exp(-(u * u) / (2 * horizSpread * horizSpread * 0.35));
      const edgeKill = Math.max(0, 1 - Math.pow(Math.abs(u), 3));
      const alpha = Math.max(0, Math.min(255, Math.floor(vertFade * gauss * edgeKill * 58)));
      const idx = (y * 128 + x) * 4;
      imgData.data[idx] = 255;
      imgData.data[idx + 1] = 212;
      imgData.data[idx + 2] = 170;
      imgData.data[idx + 3] = alpha;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBlurredToolboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1b1917';
  ctx.fillRect(0, 0, 256, 160);

  ctx.filter = 'blur(5px)';
  ctx.fillStyle = '#574e47';
  for (let i = 0; i < 6; i += 1) {
    const x = 24 + i * 24;
    const h = 40 + (i % 3) * 16;
    ctx.fillRect(x, 26, 7, h);
    ctx.beginPath();
    ctx.arc(x + 3.5, 24, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#47403a';
  ctx.fillRect(174, 30, 48, 22);
  ctx.fillRect(190, 50, 16, 46);

  ctx.fillStyle = 'rgba(255, 138, 61, 0.28)';
  ctx.fillRect(16, 118, 224, 6);
  ctx.filter = 'none';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftBlurredTyreTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.filter = 'blur(4px)';
  ctx.strokeStyle = '#2d2926';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(80, 80, 50, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#47413d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(80, 80, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.filter = 'none';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function HangingLamp({ position, cordTopY = 4.65, glowTex, beamTex, lightIntensity = 9 }) {
  const cordLen = Math.max(0.4, cordTopY - position[1]);
  return (
    <group position={position}>
      {/* Suspension cable up to ceiling truss */}
      <mesh position={[0, cordLen / 2 + 0.08, 0]}>
        <cylinderGeometry args={[0.012, 0.012, cordLen, 8]} />
        <meshStandardMaterial color="#181615" metalness={0.65} roughness={0.45} />
      </mesh>

      {/* Industrial dark metal pendant shade */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.075, 0.31, 0.22, 20, 1, false]} />
        <meshStandardMaterial color="#231f1d" metalness={0.78} roughness={0.36} />
      </mesh>

      {/* Lamp top cap */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.055, 0.08, 0.08, 14]} />
        <meshStandardMaterial color="#161413" metalness={0.8} roughness={0.35} />
      </mesh>

      {/* Glowing warm-white inner diffuser */}
      <mesh position={[0, -0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.24, 20]} />
        <meshBasicMaterial color="#ffe8ce" toneMapped={false} />
      </mesh>

      {/* Soft halo around shade edge */}
      <mesh position={[0, -0.08, 0]}>
        <planeGeometry args={[1.15, 1.15]} />
        <meshBasicMaterial
          map={glowTex}
          transparent
          opacity={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Crossed soft gradient beam planes (feathered edges, zero hard polygons) */}
      <mesh position={[0, -1.05, 0]}>
        <planeGeometry args={[2.1, 2.0]} />
        <meshBasicMaterial
          map={beamTex}
          transparent
          opacity={0.65}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, -1.05, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.1, 2.0]} />
        <meshBasicMaterial
          map={beamTex}
          transparent
          opacity={0.45}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {lightIntensity > 0 && (
        <pointLight
          position={[0, -0.25, 0]}
          intensity={lightIntensity}
          distance={6.0}
          decay={2}
          color="#ffe0bd"
        />
      )}
    </group>
  );
}

function OrangeLightStrip({ position, rotation = [0, 0, 0], length = 2.8, thickness = 0.04, glowTex, lightIntensity = 6.5 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.015]}>
        <boxGeometry args={[length + 0.08, thickness + 0.04, 0.03]} />
        <meshStandardMaterial color="#141211" metalness={0.6} roughness={0.5} />
      </mesh>

      <mesh>
        <boxGeometry args={[length, thickness, 0.02]} />
        <meshBasicMaterial color="#FF8A3D" toneMapped={false} />
      </mesh>

      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[length * 1.4, thickness * 12]} />
        <meshBasicMaterial
          map={glowTex}
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {lightIntensity > 0 && (
        <pointLight
          position={[0, 0, 0.45]}
          color="#FF8A3D"
          intensity={lightIntensity}
          distance={5.5}
          decay={2}
        />
      )}
    </group>
  );
}

function TyreStack({ position, count = 4 }) {
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, idx) => (
        <group key={idx} position={[((idx % 2) - 0.5) * 0.025, 0.14 + idx * 0.24, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.31, 0.13, 10, 22]} />
            <meshStandardMaterial color="#11100f" roughness={0.98} metalness={0.02} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.2, 14]} />
            <meshStandardMaterial color="#171514" roughness={0.9} metalness={0.14} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SideGarageProps({ toolboardTex, blurredTyreTex, glowTex }) {
  return (
    <group>
      {/* LEFT SIDE BAY: Softly blurred mechanic tool racks & rolling cabinets */}
      <group position={[-6.8, 0, -5.2]} rotation={[0, 0.26, 0]}>
        {/* Rolling tool cabinet bench */}
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.98, 1.12, 3.0]} />
          <meshStandardMaterial color="#261d1b" roughness={0.92} metalness={0.14} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <boxGeometry args={[1.05, 0.06, 3.1]} />
          <meshStandardMaterial color="#181615" roughness={0.85} metalness={0.25} />
        </mesh>
        {[0.32, 0.54, 0.76, 0.96].map((dy) => (
          <mesh key={dy} position={[0.5, dy, 0]}>
            <boxGeometry args={[0.02, 0.03, 2.7]} />
            <meshStandardMaterial color="#423b36" roughness={0.75} metalness={0.35} />
          </mesh>
        ))}

        {/* Soft-blurred pegboard rack */}
        <mesh position={[-0.36, 2.05, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.95, 1.45]} />
          <meshStandardMaterial map={toolboardTex} roughness={0.96} metalness={0.05} />
        </mesh>

        {/* Subtle warm orange under-rack LED bar */}
        <OrangeLightStrip
          position={[0.42, 1.38, 0]}
          rotation={[0, Math.PI / 2, 0]}
          length={2.3}
          thickness={0.025}
          glowTex={glowTex}
          lightIntensity={0.6}
        />
      </group>

      {/* RIGHT SIDE BAY: Softly blurred tyre stacks visible in hero frame + right side wall */}
      <group position={[1.15, 0, -7.25]} rotation={[0, -0.25, 0]}>
        <TyreStack position={[0, 0, 0]} count={5} />
        <TyreStack position={[0.78, 0, 0.25]} count={4} />
        <TyreStack position={[-0.72, 0, 0.45]} count={3} />

        {/* Soft blurred tyre silhouette halo against rear corner */}
        <mesh position={[0.1, 0.9, -0.5]}>
          <planeGeometry args={[1.9, 1.9]} />
          <meshBasicMaterial map={blurredTyreTex} transparent opacity={0.4} depthWrite={false} />
        </mesh>
      </group>

      <group position={[5.6, 0, -5.6]} rotation={[0, -0.35, 0]}>
        <TyreStack position={[0, 0, -1.1]} count={5} />
        <TyreStack position={[0.55, 0, -0.35]} count={4} />
        <TyreStack position={[-0.35, 0, 0.45]} count={3} />

        {/* Wall-mounted upper tyre rack */}
        <group position={[0.45, 2.05, -0.25]}>
          <mesh position={[-0.25, 0, 0]}>
            <boxGeometry args={[0.05, 0.06, 2.8]} />
            <meshStandardMaterial color="#201d1b" roughness={0.86} metalness={0.32} />
          </mesh>
          <mesh position={[0.2, 0.16, 0]}>
            <boxGeometry args={[0.05, 0.06, 2.8]} />
            <meshStandardMaterial color="#201d1b" roughness={0.86} metalness={0.32} />
          </mesh>
          {[-1.0, -0.5, 0, 0.5, 1.0].map((tz) => (
            <mesh key={tz} position={[-0.02, 0.32, tz]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.29, 0.12, 10, 20]} />
              <meshStandardMaterial color="#1d1a18" roughness={0.96} metalness={0.04} />
            </mesh>
          ))}
        </group>

        {/* Soft blurred tyre halo silhouettes along far wall for extra out-of-focus depth */}
        <mesh position={[0.7, 1.05, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[1.6, 1.6]} />
          <meshBasicMaterial map={blurredTyreTex} transparent opacity={0.4} depthWrite={false} />
        </mesh>

        <OrangeLightStrip
          position={[0.75, 1.55, -0.2]}
          rotation={[0, -Math.PI / 2, 0]}
          length={2.2}
          thickness={0.025}
          glowTex={glowTex}
          lightIntensity={0.8}
        />
      </group>
    </group>
  );
}

export default function NightGarageEnvironment() {
  const { colorTex, bumpTex } = useMemo(() => createConcreteTextures(), []);
  const floorRoughnessTex = useMemo(() => createFloorRoughnessTexture(), []);
  const glowTex = useMemo(() => createSoftGlowTexture(), []);
  const beamTex = useMemo(() => createLampBeamTexture(), []);
  const toolboardTex = useMemo(() => createBlurredToolboardTexture(), []);
  const blurredTyreTex = useMemo(() => createSoftBlurredTyreTexture(), []);

  useEffect(() => {
    return () => {
      colorTex.dispose();
      bumpTex.dispose();
      floorRoughnessTex.dispose();
      glowTex.dispose();
      beamTex.dispose();
      toolboardTex.dispose();
      blurredTyreTex.dispose();
    };
  }, [colorTex, bumpTex, floorRoughnessTex, glowTex, beamTex, toolboardTex, blurredTyreTex]);

  return (
    <group>
      {/* Night fog softly blending distant racks, tyre stacks, and concrete corners */}
      <color attach="background" args={['#121110']} />
      <fog attach="fog" args={['#121110', 5.8, 15.0]} />

      {/* Glossy Dark Reflective Garage Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <MeshReflectorMaterial
          blur={[240, 80]}
          resolution={256}
          mixBlur={1.0}
          mixStrength={18}
          roughness={0.45}
          roughnessMap={floorRoughnessTex}
          depthScale={1.0}
          minDepthThreshold={0.45}
          maxDepthThreshold={1.35}
          color="#121110"
          metalness={0.12}
          mirror={0.34}
        />
      </mesh>

      {/* Textured Dark Concrete Back Wall */}
      <mesh position={[0, 4.2, -8.4]} receiveShadow>
        <planeGeometry args={[26, 9.2]} />
        <meshStandardMaterial
          map={colorTex}
          bumpMap={bumpTex}
          bumpScale={0.05}
          roughness={0.92}
          metalness={0.05}
          color="#4c4641"
        />
      </mesh>

      {/* Soft ambient wall wash from hanging bay lamps so concrete texture reads clearly */}
      <pointLight position={[0, 2.8, -6.2]} intensity={8.5} distance={10} decay={2} color="#dfd3c3" />

      {/* Textured Dark Concrete Left & Right Wing Walls */}
      <mesh position={[-9.6, 4.2, 0.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[22, 9.2]} />
        <meshStandardMaterial
          map={colorTex}
          bumpMap={bumpTex}
          bumpScale={0.04}
          roughness={0.94}
          metalness={0.05}
          color="#3b3632"
        />
      </mesh>
      <mesh position={[9.6, 4.2, 0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[22, 9.2]} />
        <meshStandardMaterial
          map={colorTex}
          bumpMap={bumpTex}
          bumpScale={0.04}
          roughness={0.94}
          metalness={0.05}
          color="#3b3632"
        />
      </mesh>

      {/* Rear Enclosure Wall behind Camera so 360° orbit stays inside dark concrete bay */}
      <mesh position={[0, 4.2, 11.4]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[26, 9.2]} />
        <meshStandardMaterial map={colorTex} roughness={0.95} metalness={0.05} color="#282421" />
      </mesh>

      {/* Dark Garage Ceiling & Steel Roof Trusses */}
      <mesh position={[0, 4.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#100f0e" roughness={0.95} metalness={0.1} />
      </mesh>

      {[-5.2, -2.0, 1.8, 5.2].map((bz) => (
        <mesh key={bz} position={[0, 4.5, bz]}>
          <boxGeometry args={[20, 0.22, 0.16]} />
          <meshStandardMaterial color="#181614" metalness={0.68} roughness={0.48} />
        </mesh>
      ))}

      {/* Structural Rear & Side Steel Columns */}
      {[-5.2, 5.2, -9.2, 9.2].map((cx) => (
        <mesh key={`back-col-${cx}`} position={[cx, 2.5, -8.25]}>
          <boxGeometry args={[0.24, 5.2, 0.24]} />
          <meshStandardMaterial color="#171514" metalness={0.7} roughness={0.45} />
        </mesh>
      ))}

      {[-4.2, 1.2, 6.4].map((cz) => (
        <React.Fragment key={`side-cols-${cz}`}>
          <mesh position={[-9.45, 2.5, cz]}>
            <boxGeometry args={[0.22, 5.2, 0.24]} />
            <meshStandardMaterial color="#171514" metalness={0.7} roughness={0.45} />
          </mesh>
          <mesh position={[9.45, 2.5, cz]}>
            <boxGeometry args={[0.22, 5.2, 0.24]} />
            <meshStandardMaterial color="#171514" metalness={0.7} roughness={0.45} />
          </mesh>
        </React.Fragment>
      ))}

      {/* A Few Warm Orange Light Strips on Concrete Back Wall */}
      <OrangeLightStrip
        position={[-2.9, 1.52, -8.32]}
        length={2.5}
        glowTex={glowTex}
        lightIntensity={6.5}
      />
      <OrangeLightStrip
        position={[2.9, 1.52, -8.32]}
        length={2.5}
        glowTex={glowTex}
        lightIntensity={6.5}
      />
      <OrangeLightStrip
        position={[-5.06, 1.95, -8.14]}
        rotation={[0, 0, Math.PI / 2]}
        length={2.0}
        thickness={0.03}
        glowTex={glowTex}
        lightIntensity={3.0}
      />
      <OrangeLightStrip
        position={[5.06, 1.95, -8.14]}
        rotation={[0, 0, Math.PI / 2]}
        length={2.0}
        thickness={0.03}
        glowTex={glowTex}
        lightIntensity={3.0}
      />

      {/* Hanging Night Garage Pendant Lamps visibly framed in background bay */}
      <HangingLamp position={[-2.7, 2.22, -4.8]} glowTex={glowTex} beamTex={beamTex} lightIntensity={6.5} />
      <HangingLamp position={[0, 2.34, -5.2]} glowTex={glowTex} beamTex={beamTex} lightIntensity={7.5} />
      <HangingLamp position={[2.6, 2.22, -4.8]} glowTex={glowTex} beamTex={beamTex} lightIntensity={6.5} />
      <HangingLamp position={[-4.5, 2.55, 3.2]} glowTex={glowTex} beamTex={beamTex} lightIntensity={3.5} />
      <HangingLamp position={[4.5, 2.55, 3.2]} glowTex={glowTex} beamTex={beamTex} lightIntensity={3.5} />

      {/* Softly Blurred Tool Racks & Tyre Stacks at the Sides */}
      <SideGarageProps toolboardTex={toolboardTex} blurredTyreTex={blurredTyreTex} glowTex={glowTex} />
    </group>
  );
}
