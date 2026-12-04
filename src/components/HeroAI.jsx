import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, Sparkles, Trail } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

/**
 * Deterministic PRNG (Mulberry32) so 3D particle layouts remain pure during render.
 */
function createSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Adaptive mesh complexity & reduced-motion profile for responsive rendering.
 */
function useRenderProfile() {
  const [profile, setProfile] = useState(() => {
    if (typeof window === "undefined") {
      return { compact: false, reducedMotion: false };
    }
    return {
      compact: window.innerWidth < 768,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    };
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setProfile({
        compact: window.innerWidth < 768,
        reducedMotion: mediaQuery.matches,
      });
    };

    window.addEventListener("resize", update);
    mediaQuery.addEventListener("change", update);

    return () => {
      window.removeEventListener("resize", update);
      mediaQuery.removeEventListener("change", update);
    };
  }, []);

  return profile;
}

function CyberCore({ pointerRef, pulseRef, reducedMotion }) {
  const groupRef = useRef(null);
  const coreRef = useRef(null);
  const wireRef = useRef(null);
  const ringRef = useRef(null);
  const coreMatRef = useRef(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const motionScale = reducedMotion ? 0.2 : 1;

    // Decay interactive click pulse smoothly
    pulseRef.current = THREE.MathUtils.damp(pulseRef.current, 0, 4, delta);
    const pulseBoost = pulseRef.current;

    if (groupRef.current) {
      const targetRotY = pointerRef.current.x * 0.45;
      const targetRotX = -pointerRef.current.y * 0.3;
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        4,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        targetRotX,
        4,
        delta
      );
    }

    const scalePulse = 1.48 + Math.sin(t * 2 * motionScale) * 0.07 + pulseBoost * 0.28;

    if (coreRef.current && wireRef.current) {
      coreRef.current.rotation.x += delta * 0.16 * motionScale + pulseBoost * delta * 1.4;
      coreRef.current.rotation.y += delta * 0.22 * motionScale + pulseBoost * delta * 1.6;
      wireRef.current.rotation.copy(coreRef.current.rotation);

      coreRef.current.scale.setScalar(scalePulse);
      wireRef.current.scale.setScalar(scalePulse * 1.04);
    }

    if (coreMatRef.current) {
      coreMatRef.current.emissiveIntensity = 1.8 + pulseBoost * 2.2;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.25 * motionScale;
      ringRef.current.rotation.x = Math.PI / 2.6 + pointerRef.current.y * 0.25;
      ringRef.current.rotation.y = pointerRef.current.x * 0.25;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          ref={coreMatRef}
          color="#2563eb"
          emissive="#1e40af"
          emissiveIntensity={1.8}
          roughness={0.25}
          metalness={0.95}
        />
      </mesh>

      <mesh ref={wireRef}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          wireframe
          transparent
          opacity={0.35}
          color="#93c5fd"
          emissive="#60a5fa"
        />
      </mesh>

      <mesh ref={ringRef}>
        <torusGeometry args={[2.1, 0.018, 12, 72]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

/**
 * Edge-sampled neural spark cloud with explicit geometry lifecycle management.
 */
function FaceFlowSparks({ count = 600, detail = 1, reducedMotion }) {
  const pointsRef = useRef(null);

  const { pointsGeo, basePositions, speeds } = useMemo(() => {
    const rand = createSeededRandom(42 + count);
    const baseGeo = new THREE.IcosahedronGeometry(1.04, detail);
    const edgesGeo = new THREE.EdgesGeometry(baseGeo);
    const edgePos = edgesGeo.attributes.position.array;

    const positions = new Float32Array(count * 3);
    const baseCopy = new Float32Array(count * 3);
    const speedArr = new Float32Array(count);

    const vertexCount = Math.max(1, Math.floor(edgePos.length / 3));
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(rand() * vertexCount) * 3;
      const x = edgePos[idx];
      const y = edgePos[idx + 1];
      const z = edgePos[idx + 2];

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      baseCopy[i * 3] = x;
      baseCopy[i * 3 + 1] = y;
      baseCopy[i * 3 + 2] = z;

      speedArr[i] = 0.35 + rand() * 0.75;
    }

    // Dispose temporary edge sampling geometries immediately
    baseGeo.dispose();
    edgesGeo.dispose();

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    return { pointsGeo: geo, basePositions: baseCopy, speeds: speedArr };
  }, [count, detail]);

  useEffect(() => {
    return () => {
      pointsGeo.dispose();
    };
  }, [pointsGeo]);

  useFrame((state, delta) => {
    const pointsNode = pointsRef.current;
    if (!pointsNode) return;
    const posAttr = pointsNode.geometry?.attributes?.position;
    if (!posAttr) return;

    const t = state.clock.elapsedTime;
    const amplitude = reducedMotion ? 0.01 : 0.045;

    for (let i = 0; i < speeds.length; i++) {
      const wave = 1 + Math.sin(t * speeds[i] + i) * amplitude;
      posAttr.setXYZ(
        i,
        basePositions[i * 3] * wave,
        basePositions[i * 3 + 1] * wave,
        basePositions[i * 3 + 2] * wave
      );
    }

    posAttr.needsUpdate = true;
    pointsNode.rotation.y += delta * (reducedMotion ? 0.02 : 0.12);
  });

  return (
    <points ref={pointsRef} geometry={pointsGeo}>
      <pointsMaterial
        size={0.032}
        color="#7dd3fc"
        transparent
        opacity={0.9}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * Instanced orbital data nodes — single draw call instead of dozens of separate meshes.
 */
function InstancedDataNodes({ count = 24, pointerRef, reducedMotion }) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodes = useMemo(() => {
    const rand = createSeededRandom(1337 + count);
    return Array.from({ length: count }, () => ({
      radius: 2.3 + rand() * 3.4,
      angle: rand() * Math.PI * 2,
      yOffset: (rand() - 0.5) * 3.2,
      speed: 0.15 + rand() * 0.35,
      scale: 0.045 + rand() * 0.065,
    }));
  }, [count]);

  useFrame((state) => {
    const instanced = meshRef.current;
    if (!instanced) return;

    const t = state.clock.elapsedTime * (reducedMotion ? 0.2 : 1);
    const px = pointerRef.current.x * 0.35;
    const py = pointerRef.current.y * 0.35;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const theta = n.angle + t * n.speed;
      dummy.position.set(
        Math.cos(theta) * n.radius + px,
        n.yOffset + Math.sin(t * 0.9 + i) * 0.25 + py,
        Math.sin(theta) * n.radius
      );
      dummy.rotation.set(t * 0.5 + i, t * 0.7, 0);
      dummy.scale.setScalar(n.scale);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#38bdf8"
        emissive="#2563eb"
        emissiveIntensity={1.4}
        roughness={0.3}
        metalness={0.8}
      />
    </instancedMesh>
  );
}

function EnergyTrail({ radius, speed = 1, color, reducedMotion }) {
  const ref = useRef(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * speed * (reducedMotion ? 0.2 : 0.8);
    ref.current.position.set(
      Math.cos(t) * radius,
      Math.sin(t * 1.7) * 0.4,
      Math.sin(t) * radius
    );
  });

  return (
    <Trail width={0.12} length={6} color={color} attenuation={(t) => t * t}>
      <mesh ref={ref}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </Trail>
  );
}

function MovingStars({ count = 3200, reducedMotion }) {
  const starsRef = useRef(null);

  useFrame((state) => {
    if (!starsRef.current) return;
    const factor = reducedMotion ? 0.15 : 1;
    starsRef.current.rotation.y = state.clock.elapsedTime * 0.04 * factor;
    starsRef.current.rotation.x = state.clock.elapsedTime * 0.01 * factor;
  });

  return (
    <group ref={starsRef}>
      <Stars
        radius={100}
        depth={50}
        count={count}
        factor={4}
        saturation={0}
        fade
        speed={reducedMotion ? 0.2 : 1.3}
      />
    </group>
  );
}

function InteractiveCameraRig({ pointerRef }) {
  useFrame((state, delta) => {
    const targetX = pointerRef.current.x * 0.45;
    const targetY = pointerRef.current.y * 0.3;
    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      targetX,
      3.5,
      delta
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      targetY,
      3.5,
      delta
    );
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroAI() {
  const { compact, reducedMotion } = useRenderProfile();
  const pointerRef = useRef({ x: 0, y: 0 });
  const pulseRef = useRef(0);

  useEffect(() => {
    const handlePointerMove = (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerDown = () => {
      pulseRef.current = 1;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const sparkCount = compact ? 240 : 620;
  const starCount = compact ? 1400 : 3200;
  const nodeCount = compact ? 12 : 24;

  return (
    <div className="fixed inset-0 z-0 bg-[#020617] w-full h-full pointer-events-none">
      <Canvas
        dpr={compact ? [1, 1.25] : [1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 50 }}
        gl={{ antialias: !compact, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={1} />
        <pointLight position={[6, 6, 6]} intensity={4} />

        <InteractiveCameraRig pointerRef={pointerRef} />

        <Float
          speed={reducedMotion ? 0.3 : 1.6}
          rotationIntensity={reducedMotion ? 0.2 : 0.7}
          floatIntensity={reducedMotion ? 0.2 : 0.8}
        >
          <CyberCore
            pointerRef={pointerRef}
            pulseRef={pulseRef}
            reducedMotion={reducedMotion}
          />
          <FaceFlowSparks
            count={sparkCount}
            detail={1}
            reducedMotion={reducedMotion}
          />
          <InstancedDataNodes
            count={nodeCount}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />

          <EnergyTrail
            radius={2.2}
            color="#38bdf8"
            reducedMotion={reducedMotion}
          />
          <EnergyTrail
            radius={2.9}
            speed={1.2}
            color="#a855f7"
            reducedMotion={reducedMotion}
          />
          {!compact && (
            <EnergyTrail
              radius={3.5}
              speed={0.9}
              color="#2563eb"
              reducedMotion={reducedMotion}
            />
          )}

          <Sparkles
            count={compact ? 45 : 90}
            scale={6}
            size={2}
            speed={reducedMotion ? 0.05 : 0.2}
            opacity={0.45}
          />
        </Float>

        <MovingStars count={starCount} reducedMotion={reducedMotion} />

        <fog attach="fog" args={["#020617", 5, 150]} />

        {!reducedMotion && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={compact ? 1.2 : 1.7} luminanceThreshold={0.28} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
