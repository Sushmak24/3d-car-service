import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

const MODEL_PATH = '/models/bmw_m4.glb';

// Body paint materials identified from GLB traversal (excludes glass, tyres, wheels, grille, lights, and BMW badges)
const PAINT_MAT_NAMES = new Set(['mesheslivery1mtl', 'mesheszx1mtl']);
const CARBON_MAT_NAMES = new Set(['meshesbody151mtl']);
const HEADLIGHT_GLOW_NAMES = new Set(['meshesled111mtl', 'mesheslight51mtl']);
const TAILLIGHT_GLOW_NAMES = new Set(['meshesredlight1mtl', 'meshestail71mtl']);
const GLASS_MAT_NAMES = new Set(['mesheswindows1mtl', 'meshesheadlight51mtl']);

export default function BmwM4Model({
  selectedColor,
  headlightBoost = 3.4,
  reducedMotion = false,
  onLoaded,
}) {
  const { scene } = useGLTF(MODEL_PATH);
  const carGroupRef = useRef();
  const targetColorRef = useRef(new THREE.Color(selectedColor.hex));
  const revealProgressRef = useRef(reducedMotion ? 1 : 0);
  const loggedTraversalRef = useRef(false);

  const { normalizedScene, scale, offset } = useMemo(() => {
    const cloned = scene.clone(true);
    const traversalLog = [];

    cloned.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      const updated = materials.map((mat) => {
        if (!mat) return mat;
        const clonedMat = mat.clone();
        const matName = (clonedMat.name || '').toLowerCase();
        const isPaint = PAINT_MAT_NAMES.has(matName);

        traversalLog.push({
          mesh: obj.name || '(unnamed)',
          material: clonedMat.name || '(unnamed)',
          isBodyPaint: isPaint,
          hadMap: Boolean(clonedMat.map),
        });

        if (isPaint) {
          const phys = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(selectedColor.hex),
            emissive: new THREE.Color('#000000'),
            emissiveIntensity: 0,
            map: null,
            emissiveMap: null,
            lightMap: null,
            aoMap: null,
            roughnessMap: null,
            metalnessMap: null,
            vertexColors: false,
            metalness: 0.35,
            roughness: 0.4,
            clearcoat: 0.5,
            clearcoatRoughness: 0.15,
            envMapIntensity: 0.4,
          });
          phys.name = clonedMat.name;
          phys.userData.isBodyPaint = true;
          phys.needsUpdate = true;
          return phys;
        }

        if (CARBON_MAT_NAMES.has(matName)) {
          clonedMat.metalness = 0.35;
          clonedMat.roughness = 0.32;
          clonedMat.envMapIntensity = 1.05;
        } else if (HEADLIGHT_GLOW_NAMES.has(matName)) {
          clonedMat.emissive = new THREE.Color('#f7f4ef');
          clonedMat.emissiveIntensity = 0.4;
          clonedMat.toneMapped = false;
        } else if (TAILLIGHT_GLOW_NAMES.has(matName)) {
          clonedMat.emissive = new THREE.Color('#ff1e2d');
          clonedMat.emissiveIntensity = 0.5;
          clonedMat.toneMapped = false;
        } else if (GLASS_MAT_NAMES.has(matName)) {
          clonedMat.transparent = true;
          clonedMat.opacity = matName === 'meshesheadlight51mtl' ? 0.32 : 0.62;
          clonedMat.roughness = 0.06;
          clonedMat.metalness = 0.25;
          clonedMat.envMapIntensity = 1.4;
        } else if (matName.includes('rim')) {
          clonedMat.metalness = 0.88;
          clonedMat.roughness = 0.22;
          clonedMat.envMapIntensity = 1.1;
        } else if (matName.includes('caliper')) {
          clonedMat.color = new THREE.Color('#D7192F');
          clonedMat.metalness = 0.78;
          clonedMat.roughness = 0.25;
        }

        return clonedMat;
      });

      obj.material = Array.isArray(obj.material) ? updated : updated[0];
    });

    if (!loggedTraversalRef.current) {
      loggedTraversalRef.current = true;
      console.log('[BmwM4Model] Traversed meshes & materials:', JSON.stringify(traversalLog));
    }

    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHorizontal = Math.max(size.x, size.z, 0.001);
    const targetLength = 4.65;
    const computedScale = targetLength / maxHorizontal;

    const computedOffset = [
      -center.x * computedScale,
      -box.min.y * computedScale + 0.015,
      -center.z * computedScale,
    ];

    return {
      normalizedScene: cloned,
      scale: computedScale,
      offset: computedOffset,
    };
  }, [scene]);

  // Traverse live cloned scene directly whenever selectedColor changes
  useEffect(() => {
    targetColorRef.current.set(selectedColor.hex);
    let updatedCount = 0;

    normalizedScene.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat || !mat.userData?.isBodyPaint) return;
        mat.map = null;
        mat.emissiveMap = null;
        mat.lightMap = null;
        mat.aoMap = null;
        mat.roughnessMap = null;
        mat.metalnessMap = null;
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
        mat.color.set(selectedColor.hex);
        mat.metalness = 0.35;
        mat.roughness = 0.4;
        mat.clearcoat = 0.5;
        mat.clearcoatRoughness = 0.15;
        mat.envMapIntensity = 0.4;
        mat.needsUpdate = true;
        updatedCount += 1;
      });
    });

    console.log(
      `[BmwM4Model] Applied ${selectedColor.name} (${selectedColor.hex}) to ${updatedCount} paint material slots`
    );
  }, [normalizedScene, selectedColor]);

  useEffect(() => {
    if (onLoaded) onLoaded();
  }, [onLoaded]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const lerpSpeed = Math.min(1, delta * 8);

    // Cinematic entrance reveal (subtle rotation + scale settle)
    if (!reducedMotion && revealProgressRef.current < 1) {
      revealProgressRef.current = Math.min(1, revealProgressRef.current + delta * 0.72);
    } else if (reducedMotion) {
      revealProgressRef.current = 1;
    }

    const p = revealProgressRef.current;
    const eased = 1 - Math.pow(1 - p, 3);

    if (carGroupRef.current) {
      const revealRot = (1 - eased) * -0.45;
      carGroupRef.current.rotation.y = revealRot;
      const revealScale = 0.96 + eased * 0.04;
      carGroupRef.current.scale.setScalar(revealScale);
    }

    const pulse = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.28;
    const targetHead = headlightBoost * (0.25 + 0.75 * eased) + pulse;
    const targetTail = (2.6 + (reducedMotion ? 0 : Math.cos(t * 1.8) * 0.2)) * (0.25 + 0.75 * eased);

    normalizedScene.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((mat) => {
        if (!mat) return;
        const n = (mat.name || '').toLowerCase();
        if (HEADLIGHT_GLOW_NAMES.has(n)) {
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetHead, lerpSpeed);
        } else if (TAILLIGHT_GLOW_NAMES.has(n)) {
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetTail, lerpSpeed);
        }
      });
    });
  });

  return (
    <group ref={carGroupRef}>
      <group position={offset} scale={scale}>
        <primitive object={normalizedScene} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
