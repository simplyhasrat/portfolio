import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, TorusKnot, Sphere, Cylinder, Cone, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Sparkles as SparklesIcon, Eye, RefreshCw, Compass } from 'lucide-react';

function SceneObjects({ themeMode }) {
  const knotRef = useRef();
  const sphereA = useRef();
  const sphereB = useRef();
  const ringRef = useRef();

  useFrame((state, delta) => {
    if (knotRef.current) {
      knotRef.current.rotation.x += delta * 0.15;
      knotRef.current.rotation.y += delta * 0.2;
    }
    if (sphereA.current) {
      sphereA.current.position.y = 1.6 + Math.sin(state.clock.elapsedTime * 0.8) * 0.25;
    }
    if (sphereB.current) {
      sphereB.current.position.y = -1.5 + Math.cos(state.clock.elapsedTime * 0.9) * 0.2;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.1;
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.3;
    }
  });

  const knotColor = themeMode === 'rose' ? '#B98791' : themeMode === 'bloom' ? '#82977E' : '#F7F1E5';
  const sphereGlassColor = themeMode === 'rose' ? '#E9BFC8' : '#DCE6D5';

  return (
    <group position={[0, 0, 0]}>
      {/* Central Botanical Torus Knot - Tactile Cream Ceramic or Glass */}
      <Float speed={1.8} rotationIntensity={0.6} floatIntensity={0.8}>
        <TorusKnot ref={knotRef} args={[1.2, 0.38, 120, 24, 2, 3]} position={[0, 0, 0]}>
          <meshPhysicalMaterial
            color={knotColor}
            roughness={0.25}
            metalness={0.1}
            clearcoat={0.8}
            clearcoatRoughness={0.15}
            reflectivity={0.9}
          />
        </TorusKnot>
      </Float>

      {/* Floating Translucent Sage Glass Sphere with Refraction */}
      <Float speed={2.5} rotationIntensity={0.9} floatIntensity={1.2}>
        <Sphere ref={sphereA} args={[0.9, 48, 48]} position={[-2.4, 1.6, 0.5]}>
          <meshPhysicalMaterial
            color={sphereGlassColor}
            roughness={0.08}
            transmission={0.9}
            thickness={1.6}
            ior={1.42}
            transparent
            opacity={0.88}
          />
        </Sphere>
      </Float>

      {/* Floating Soft Pink Glass Orb */}
      <Float speed={2.2} rotationIntensity={1} floatIntensity={1}>
        <Sphere ref={sphereB} args={[0.7, 40, 40]} position={[2.2, -1.5, -0.4]}>
          <meshPhysicalMaterial
            color="#E9BFC8"
            roughness={0.15}
            transmission={0.85}
            thickness={1.3}
            ior={1.38}
            transparent
            opacity={0.82}
          />
        </Sphere>
      </Float>

      {/* Organic Sage Pedestal Cylinder */}
      <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.6}>
        <Cylinder args={[0.6, 0.8, 0.7, 32]} position={[2.5, 1.4, -0.8]} rotation={[0.4, 0.2, 0.1]}>
          <meshStandardMaterial color="#82977E" roughness={0.35} metalness={0.15} />
        </Cylinder>
      </Float>

      {/* Cream Minimalist Geometric Cone */}
      <Float speed={1.6} rotationIntensity={0.6} floatIntensity={0.7}>
        <Cone args={[0.5, 1.1, 24]} position={[-2.1, -1.3, 0.6]} rotation={[-0.3, 0.4, 0.2]}>
          <meshStandardMaterial color="#FAF6EE" roughness={0.4} />
        </Cone>
      </Float>

      {/* Surrounding Delicate Ring */}
      <group ref={ringRef}>
        <mesh rotation={[Math.PI / 2.5, 0, 0]}>
          <torusGeometry args={[3.2, 0.035, 16, 100]} />
          <meshStandardMaterial color="#E9BFC8" roughness={0.2} metalness={0.3} />
        </mesh>
      </group>

      {/* Ambient Sparkles */}
      <Sparkles
        count={50}
        scale={8}
        size={3}
        speed={0.4}
        color={themeMode === 'rose' ? '#E9BFC8' : '#82977E'}
        opacity={0.6}
      />
    </group>
  );
}

// Graceful CSS Fallback when WebGL is unavailable
function InteractiveCSSFallback({ themeMode }) {
  const accentColor = themeMode === 'rose' ? 'from-dustypink to-rose-muted' : themeMode === 'bloom' ? 'from-sage-medium to-sage-deep' : 'from-cream-100 to-sage-light';

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div className="absolute w-80 h-80 rounded-full border border-dashed border-sage-deep/40 animate-spin" style={{ animationDuration: '40s' }} />
      <div className={`relative w-48 h-48 rounded-[2.5rem] bg-gradient-to-tr ${accentColor} shadow-2xl backdrop-blur-md border border-white/50 flex flex-col items-center justify-center p-6 text-center animate-soft-float`}>
        <span className="font-serif text-2xl text-charcoal-soft font-medium">3D Realm</span>
        <span className="text-[11px] font-mono uppercase tracking-wider text-charcoal-muted mt-1">Interactive Studio</span>
      </div>
      <div className="absolute top-12 left-16 w-20 h-20 rounded-full bg-dustypink/80 blur-xs shadow-lg animate-pulse" />
      <div className="absolute bottom-16 right-20 w-24 h-24 rounded-full bg-sage-light/90 border border-white shadow-lg" />
    </div>
  );
}

export default function Interactive3DSection() {
  const [themeMode, setThemeMode] = useState('daylight'); // 'daylight' | 'rose' | 'bloom'
  const [hasWebGL, setHasWebGL] = useState(true);
  const controlsRef = useRef();

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setHasWebGL(!!gl);
    } catch (e) {
      setHasWebGL(false);
    }
  }, []);

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  return (
    <section id="interactive-3d" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-cream via-sage-light/35 to-cream overflow-hidden">
      {/* Decorative background subtle circular gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-dustypink/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[450px] h-[450px] bg-sage-light/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cream/80 backdrop-blur-md border border-sage-light shadow-sm text-xs tracking-wider uppercase text-sage-dark font-medium mb-4"
          >
            <Compass className="w-3.5 h-3.5 text-sage-deep" />
            <span>Interactive 3D Experience</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-charcoal-soft font-normal tracking-tight"
          >
            Beyond the <span className="font-editorial italic text-rose-muted">screen.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-4 text-base sm:text-lg text-charcoal-muted leading-relaxed font-sans"
          >
            I love exploring the intersection of creativity, technology, and interactive experiences.
          </motion.p>
        </div>

        {/* 3D Canvas Container */}
        <div className="relative w-full h-[500px] sm:h-[580px] rounded-3xl glass-card overflow-hidden border border-sage-light/80 shadow-card-elevated">
          {/* Controls Bar Overlay */}
          <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
            {/* Aesthetic Atmosphere Toggles */}
            <div className="flex items-center gap-1.5 p-1 bg-cream/80 backdrop-blur-md rounded-2xl border border-sage-light/70 shadow-sm text-xs">
              <button
                onClick={() => setThemeMode('daylight')}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                  themeMode === 'daylight'
                    ? 'bg-sage-light text-charcoal-soft shadow-xs'
                    : 'text-charcoal-muted hover:text-charcoal-soft'
                }`}
              >
                Soft Sunlight
              </button>
              <button
                onClick={() => setThemeMode('rose')}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                  themeMode === 'rose'
                    ? 'bg-dustypink text-charcoal-soft shadow-xs'
                    : 'text-charcoal-muted hover:text-charcoal-soft'
                }`}
              >
                Dusty Rose
              </button>
              <button
                onClick={() => setThemeMode('bloom')}
                className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
                  themeMode === 'bloom'
                    ? 'bg-sage-deep text-white shadow-xs'
                    : 'text-charcoal-muted hover:text-charcoal-soft'
                }`}
              >
                Sage Bloom
              </button>
            </div>

            {/* Reset Camera Button */}
            {hasWebGL && (
              <button
                onClick={resetCamera}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-cream/80 backdrop-blur-md border border-sage-light/70 text-xs font-medium text-charcoal-soft hover:bg-sage-light/50 transition-all shadow-sm"
                title="Reset Viewpoint"
              >
                <RefreshCw className="w-3.5 h-3.5 text-sage-deep" />
                <span>Reset Angle</span>
              </button>
            )}
          </div>

          {/* 3D Canvas or Graceful Fallback */}
          {hasWebGL ? (
            <Canvas
              camera={{ position: [0, 0, 7], fov: 45 }}
              dpr={[1, 1.8]}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <ambientLight intensity={themeMode === 'rose' ? 1.0 : 1.3} color={themeMode === 'rose' ? '#F7E6EB' : '#FAF6EE'} />
              <directionalLight
                position={[6, 7, 5]}
                intensity={themeMode === 'bloom' ? 1.8 : 1.5}
                color={themeMode === 'rose' ? '#FFEFF2' : '#FFF9F2'}
              />
              <pointLight position={[-6, -4, 4]} intensity={1.1} color="#DCE6D5" />
              <pointLight position={[5, -5, -4]} intensity={1.3} color="#E9BFC8" />

              <SceneObjects themeMode={themeMode} />

              <OrbitControls
                ref={controlsRef}
                enableZoom={false}
                enablePan={false}
                autoRotate={true}
                autoRotateSpeed={0.8}
                dampingFactor={0.06}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={Math.PI - Math.PI / 4}
              />
            </Canvas>
          ) : (
            <InteractiveCSSFallback themeMode={themeMode} />
          )}

          {/* Bottom Interactive Guide */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none px-4 py-1.5 rounded-full bg-cream/75 backdrop-blur-md border border-sage-light text-xs font-sans text-charcoal-muted flex items-center gap-2 whitespace-nowrap">
            <Eye className="w-3.5 h-3.5 text-sage-deep" />
            <span>Click &amp; drag to rotate 3D objects in 360° space</span>
          </div>
        </div>
      </div>
    </section>
  );
}
