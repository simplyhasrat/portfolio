import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, Torus, Icosahedron, RoundedBox, Ring } from '@react-three/drei';
import * as THREE from 'three';

// Subtle floating particle cloud
function BotanicalParticles({ count = 35 }) {
  const points = useRef();

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colorSage = new THREE.Color('#82977E');
    const colorPink = new THREE.Color('#E9BFC8');
    const colorCream = new THREE.Color('#FAF6EE');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;

      const choice = Math.random();
      const chosenColor = choice < 0.4 ? colorSage : choice < 0.75 ? colorPink : colorCream;
      col[i * 3] = chosenColor.r;
      col[i * 3 + 1] = chosenColor.g;
      col[i * 3 + 2] = chosenColor.b;
    }

    return [pos, col];
  }, [count]);

  useFrame((state, delta) => {
    if (points.current) {
      points.current.rotation.y += delta * 0.04;
      points.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.07}
        vertexColors
        transparent
        opacity={0.7}
        sizeAttenuation
        blending={THREE.NormalBlending}
      />
    </points>
  );
}

// Composition of botanical 3D objects
function InteractiveSculpture({ mousePosition }) {
  const groupRef = useRef();
  const sphere1Ref = useRef();
  const sphere2Ref = useRef();
  const torusRef = useRef();
  const boxRef = useRef();
  const icoRef = useRef();

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetX = mousePosition.current.x * 0.7;
      const targetY = mousePosition.current.y * 0.5;

      groupRef.current.rotation.y += (targetX - groupRef.current.rotation.y) * 0.04;
      groupRef.current.rotation.x += (-targetY - groupRef.current.rotation.x) * 0.04;
      groupRef.current.rotation.z += delta * 0.04;
    }

    if (sphere1Ref.current) {
      sphere1Ref.current.position.y += Math.sin(state.clock.elapsedTime * 1.2) * 0.003;
    }
    if (torusRef.current) {
      torusRef.current.rotation.x += delta * 0.25;
      torusRef.current.rotation.y += delta * 0.15;
    }
    if (icoRef.current) {
      icoRef.current.rotation.y += delta * 0.35;
      icoRef.current.rotation.z -= delta * 0.15;
    }
    if (boxRef.current) {
      boxRef.current.rotation.x -= delta * 0.2;
      boxRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Central Translucent Sage Sphere */}
      <Float speed={2} rotationIntensity={0.6} floatIntensity={1.2}>
        <Sphere ref={sphere1Ref} args={[1.35, 48, 48]} position={[0, 0.1, 0]}>
          <meshPhysicalMaterial
            color="#DCE6D5"
            roughness={0.12}
            transmission={0.88}
            thickness={1.4}
            ior={1.45}
            specularIntensity={0.9}
            transparent
            opacity={0.85}
            clearcoat={0.6}
            clearcoatRoughness={0.1}
          />
        </Sphere>
      </Float>

      {/* Floating Dusty Pink Glass Orb */}
      <Float speed={2.5} rotationIntensity={0.8} floatIntensity={1.4}>
        <Sphere ref={sphere2Ref} args={[0.75, 40, 40]} position={[-1.7, 1.2, 0.4]}>
          <meshPhysicalMaterial
            color="#E9BFC8"
            roughness={0.18}
            transmission={0.85}
            thickness={1.2}
            ior={1.4}
            specularIntensity={0.8}
            transparent
            opacity={0.82}
            clearcoat={0.7}
          />
        </Sphere>
      </Float>

      {/* Deep Sage Orbiting Ring / Torus */}
      <Float speed={1.8} rotationIntensity={1.2} floatIntensity={0.9}>
        <Torus ref={torusRef} args={[1.75, 0.16, 24, 72]} position={[0.2, -0.3, -0.3]}>
          <meshStandardMaterial color="#82977E" roughness={0.3} metalness={0.2} />
        </Torus>
      </Float>

      {/* Cream Smooth Geometric Icosahedron */}
      <Float speed={2.2} rotationIntensity={1} floatIntensity={1.1}>
        <Icosahedron ref={icoRef} args={[0.85, 0]} position={[1.8, -1.0, 0.6]}>
          <meshStandardMaterial color="#FAF6EE" roughness={0.35} metalness={0.05} />
        </Icosahedron>
      </Float>

      {/* Rounded Cube - Soft Muted Rose */}
      <Float speed={1.6} rotationIntensity={0.7} floatIntensity={0.8}>
        <RoundedBox ref={boxRef} args={[0.9, 0.9, 0.9]} radius={0.15} smoothness={4} position={[-1.4, -1.4, -0.2]}>
          <meshStandardMaterial color="#B98791" roughness={0.4} metalness={0.1} />
        </RoundedBox>
      </Float>

      {/* Delicate outer cream ring */}
      <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.5}>
        <Ring args={[2.4, 2.45, 64]} position={[0, 0, -1]} rotation={[Math.PI / 3, 0, 0]}>
          <meshBasicMaterial color="#E9BFC8" transparent opacity={0.35} side={THREE.DoubleSide} />
        </Ring>
      </Float>

      {/* Smaller companion sage droplet */}
      <Float speed={3} rotationIntensity={1.4} floatIntensity={1.6}>
        <Sphere args={[0.38, 32, 32]} position={[1.5, 1.6, -0.6]}>
          <meshPhysicalMaterial
            color="#DCE6D5"
            roughness={0.2}
            transmission={0.9}
            thickness={0.8}
            transparent
            opacity={0.8}
          />
        </Sphere>
      </Float>
    </group>
  );
}

// Graceful CSS Fallback when WebGL is unavailable
function BotanicalCSSFallback() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Outer Rotating Ring */}
      <div className="absolute w-72 h-72 rounded-full border border-dashed border-rose-muted/50 animate-spin" style={{ animationDuration: '30s' }} />

      {/* Central Glass Sage Orb */}
      <div className="relative w-44 h-44 rounded-full bg-gradient-to-br from-sage-light via-sage-medium to-sage-deep/80 shadow-2xl backdrop-blur-xl border border-white/40 flex items-center justify-center animate-soft-float">
        <div className="w-32 h-32 rounded-full bg-white/20 blur-md" />
      </div>

      {/* Floating Dusty Pink Glass Sphere */}
      <div 
        className="absolute -top-4 right-12 w-28 h-28 rounded-full bg-gradient-to-tr from-dustypink via-rose-muted to-dustypink-light shadow-xl backdrop-blur-lg border border-white/50 opacity-90 animate-pulse-subtle"
        style={{ animationDuration: '6s' }}
      />

      {/* Floating Cream Geometric Form */}
      <div 
        className="absolute bottom-6 left-10 w-24 h-24 rounded-3xl bg-cream-100 border border-sage-light shadow-lg rotate-12 flex items-center justify-center text-xs font-serif text-charcoal-muted"
      >
        <span className="font-editorial italic text-lg">art &bull; code</span>
      </div>

      {/* Deep Sage Orbiting Satellite */}
      <div className="absolute bottom-12 right-14 w-12 h-12 rounded-full bg-sage-deep shadow-md" />
    </div>
  );
}

export default function Hero3DScene() {
  const [hasWebGL, setHasWebGL] = useState(true);
  const mousePosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setHasWebGL(!!gl);
    } catch (e) {
      setHasWebGL(false);
    }
  }, []);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    mousePosition.current = { x, y };
  };

  const handlePointerLeave = () => {
    mousePosition.current = { x: 0, y: 0 };
  };

  return (
    <div 
      className="w-full h-full min-h-[440px] md:min-h-[560px] relative cursor-grab active:cursor-grabbing select-none"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {hasWebGL ? (
        <Canvas
          camera={{ position: [0, 0, 6.8], fov: 45 }}
          dpr={[1, 1.8]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={1.2} color="#FAF6EE" />
          <directionalLight position={[5, 6, 5]} intensity={1.6} color="#FFF8F0" />
          <pointLight position={[-6, -3, 3]} intensity={1.2} color="#DCE6D5" />
          <pointLight position={[4, -4, -4]} intensity={1.4} color="#E9BFC8" />
          <spotLight position={[0, 8, 2]} intensity={0.8} color="#B98791" angle={0.6} penumbra={0.8} />

          <BotanicalParticles count={40} />
          <InteractiveSculpture mousePosition={mousePosition} />
        </Canvas>
      ) : (
        <BotanicalCSSFallback />
      )}

      {/* Subtle Hint Badge */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none px-3 py-1 rounded-full bg-cream/70 backdrop-blur-md border border-sage-light text-[11px] font-sans tracking-wide text-charcoal-muted opacity-80 flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-dustypink animate-pulse" />
        <span>Move cursor to interact with 3D sculpture</span>
      </div>
    </div>
  );
}
