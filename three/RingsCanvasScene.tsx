import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RingMetalPreset } from '../../types';
import { buildWeddingRingGroup } from './ringMeshFactory';

interface RingsCanvasSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  enabled: boolean;
  enableParticles: boolean;
  intensityFactor: number;
  speedMultiplier: number;
  ringMetalPreset: RingMetalPreset;
  themeMode: 'dark' | 'light';
  fallbackImageUrl?: string;
  className?: string;
}

export const RingsCanvasScene: React.FC<RingsCanvasSceneProps> = ({
  scrollProgressRef,
  enabled,
  enableParticles,
  intensityFactor,
  speedMultiplier,
  ringMetalPreset,
  themeMode,
  fallbackImageUrl,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const propsRef = useRef({
    enableParticles,
    intensityFactor,
    speedMultiplier,
    themeMode,
  });
  propsRef.current = {
    enableParticles,
    intensityFactor,
    speedMultiplier,
    themeMode,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: window.innerWidth >= 640,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    setWebglFailed(false);
    const gl = renderer.getContext();
    let isSoftwareGl = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);
      }
    } catch {
      // Safe fallback
    }

    const lowDetail = isSoftwareGl || window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(lowDetail ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(38, width / Math.max(1, height), 0.1, 60);
    camera.position.set(0, 0.15, 5.5);

    // Three-point luxury jewelry lighting
    const ambientLight = new THREE.AmbientLight(0xfff5e0, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d1, 2.3);
    keyLight.position.set(4.5, 6, 5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd4e2ff, 0.9);
    fillLight.position.set(-5, 2.5, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xd4af37, 3.4, 18, 1.5);
    rimLight.position.set(0, 2.2, -3.5);
    scene.add(rimLight);

    // Build Twin Wedding Rings (Composite multi-part THREE.Groups)
    const masterPivot = new THREE.Group();
    scene.add(masterPivot);

    const leftBuilt = buildWeddingRingGroup({
      radius: 0.92,
      width: 0.42,
      thickness: 0.15,
      metalPreset: ringMetalPreset,
      withDiamondCrown: false,
      withPaveBand: false,
      lowDetail,
    });
    const rightBuilt = buildWeddingRingGroup({
      radius: 0.84,
      width: 0.34,
      thickness: 0.13,
      metalPreset: ringMetalPreset,
      withDiamondCrown: false,
      withPaveBand: true,
      lowDetail,
    });

    const ringLeft = leftBuilt.group;
    const ringRight = rightBuilt.group;
    masterPivot.add(ringLeft, ringRight);

    // Floating golden particles via single InstancedMesh
    const particleCount = lowDetail ? 48 : 130;
    const particleGeo = new THREE.SphereGeometry(0.022, 6, 6);
    const particleMat = new THREE.MeshBasicMaterial({
      color: 0xe8d5b5,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particleMesh = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    particleMesh.frustumCulled = false;
    scene.add(particleMesh);

    const particleSeeds = Array.from({ length: particleCount }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
      y: (Math.sin(i * 78.233) * 19341.123) % 1,
      z: (Math.sin(i * 39.425) * 28411.771) % 1,
      speed: 0.25 + (i % 7) * 0.08,
      scale: 0.45 + (i % 5) * 0.26,
      phase: i * 0.52,
    })).map((s) => ({
      ...s,
      baseX: (Math.abs(s.x) - 0.5) * 9.5,
      baseY: (Math.abs(s.y) - 0.5) * 5.8,
      baseZ: (Math.abs(s.z) - 0.5) * 4.5 - 0.5,
    }));

    const dummy = new THREE.Object3D();
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let smoothScroll = scrollProgressRef.current || 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;
    let slowFrameCount = 0;
    let autoDegraded = false;
    let isVisible = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !renderer) return;

      const frameStart = performance.now();
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = clock.getElapsedTime();
      const runtime = propsRef.current;

      const targetScroll = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      smoothScroll = THREE.MathUtils.damp(smoothScroll, targetScroll, 6.5, dt);
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 4.5, dt);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 4.5, dt);

      const isNarrow = camera.aspect < 0.85;
      const mobileScale = isNarrow ? 0.68 : camera.aspect < 1.15 ? 0.84 : 1.0;

      // 10-Step Bidirectional Scroll Choreography
      // 0.00 -> 0.14: Approach & accelerate rotation
      // 0.14 -> 0.42: Separate laterally to frame editorial narrative
      // 0.42 -> 0.72: Dynamic orbital display + warm lighting mood transition
      // 0.72 -> 0.88: Depth glide framing collections & products
      // 0.88 -> 1.00: Reunite interlocked as union centerpiece
      const p = smoothScroll;
      const approachZoom = THREE.MathUtils.smoothstep(p, 0.0, 0.18);
      const separationPhase =
        THREE.MathUtils.smoothstep(p, 0.14, 0.42) *
        (1 - THREE.MathUtils.smoothstep(p, 0.78, 0.96));
      const unionReunion = THREE.MathUtils.smoothstep(p, 0.82, 1.0);
      const moodShift = THREE.MathUtils.smoothstep(p, 0.35, 0.75);

      const desktopHeroShiftX = !isNarrow && p < 0.18 ? (1 - p / 0.18) * 1.15 : 0;
      masterPivot.position.x = desktopHeroShiftX + smoothPointerX * 0.18 * runtime.intensityFactor;
      masterPivot.position.y =
        Math.sin(elapsed * 0.9 * runtime.speedMultiplier) * 0.08 * runtime.intensityFactor +
        smoothPointerY * 0.12 * runtime.intensityFactor;

      camera.position.z =
        (isNarrow ? 6.15 : 5.45) - approachZoom * 1.15 + unionReunion * 0.35;
      camera.lookAt(0, 0, 0);

      const sepDistance = (0.42 + separationPhase * (isNarrow ? 0.95 : 1.55)) * mobileScale;
      const idleSpin = elapsed * 0.36 * runtime.speedMultiplier * Math.max(0.35, runtime.intensityFactor);
      const scrollSpin = p * Math.PI * 2.25;

      // Ring Left (Classic Sculpted Band)
      ringLeft.position.set(
        -sepDistance,
        Math.sin(p * Math.PI * 2) * 0.14 - unionReunion * 0.06,
        separationPhase * 0.25 - unionReunion * 0.12
      );
      ringLeft.rotation.set(
        Math.PI * 0.26 + Math.sin(p * Math.PI) * 0.35 + smoothPointerY * 0.16,
        idleSpin + scrollSpin * 0.85 + smoothPointerX * 0.22,
        -0.36 + separationPhase * 0.28 + unionReunion * 0.12
      );
      ringLeft.scale.setScalar(mobileScale * (1 + approachZoom * 0.06));

      // Ring Right (Micro-Pavé Contoured Band)
      ringRight.position.set(
        sepDistance,
        -Math.sin(p * Math.PI * 2) * 0.14 + unionReunion * 0.06,
        -separationPhase * 0.2 + unionReunion * 0.14
      );
      ringRight.rotation.set(
        -Math.PI * 0.24 - Math.sin(p * Math.PI) * 0.35 + smoothPointerY * 0.16,
        -idleSpin * 0.82 - scrollSpin * 0.75 + smoothPointerX * 0.22,
        0.42 - separationPhase * 0.28 - unionReunion * 0.12
      );
      ringRight.scale.setScalar(mobileScale * (1 + approachZoom * 0.06));

      // Step 7: Lighting & metallic mood modulation on scroll
      const lightThemeScale = runtime.themeMode === 'light' ? 0.88 : 1.0;
      keyLight.intensity = (2.15 + moodShift * 0.75) * lightThemeScale;
      rimLight.intensity = (3.1 + moodShift * 1.3 + unionReunion * 1.2) * lightThemeScale;
      rimLight.position.x = Math.sin(p * Math.PI * 2 + elapsed * 0.4) * 2.4;

      // Floating Golden Particles
      const showParticles = runtime.enableParticles && !autoDegraded && runtime.intensityFactor > 0;
      particleMesh.visible = showParticles;
      if (showParticles) {
        const activeParticles = lowDetail ? Math.min(36, particleCount) : particleCount;
        particleMesh.count = activeParticles;
        particleMat.opacity = runtime.themeMode === 'light' ? 0.38 : 0.72;
        for (let i = 0; i < activeParticles; i++) {
          const s = particleSeeds[i];
          const t = elapsed * s.speed * runtime.speedMultiplier + s.phase;
          dummy.position.set(
            s.baseX + Math.sin(t) * 0.32 + smoothPointerX * 0.25,
            s.baseY + Math.cos(t * 0.8) * 0.28 + p * 0.4,
            s.baseZ + Math.sin(t * 0.6) * 0.22
          );
          const pulse = s.scale * (0.75 + 0.25 * Math.sin(t * 1.7));
          dummy.scale.setScalar(pulse);
          dummy.updateMatrix();
          particleMesh.setMatrixAt(i, dummy.matrix);
        }
        particleMesh.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      // afterDraw software-WebGL safety guard
      const drawMs = performance.now() - frameStart;
      if (!autoDegraded && drawMs > 42) {
        slowFrameCount += 1;
        if (slowFrameCount > 10) {
          autoDegraded = true;
          renderer.setPixelRatio(1);
        }
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer?.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer?.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      [...leftBuilt.geometries, ...rightBuilt.geometries, particleGeo].forEach((g) => g.dispose());
      [...leftBuilt.materials, ...rightBuilt.materials, particleMat].forEach((m) => m.dispose());
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer?.dispose();
      if (container.contains(renderer?.domElement || null)) {
        container.innerHTML = '';
      }
    };
  }, [enabled, ringMetalPreset]);

  if (!enabled || webglFailed) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        {fallbackImageUrl ? (
          <img
            src={fallbackImageUrl}
            alt="Alianças em Ouro 18K"
            className="w-full h-full object-cover opacity-45"
          />
        ) : null}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              themeMode === 'light'
                ? 'radial-gradient(circle at 65% 40%, rgba(212,175,55,0.22), transparent 60%)'
                : 'radial-gradient(circle at 65% 40%, rgba(212,175,55,0.18), rgba(8,8,8,0.88) 70%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
};
