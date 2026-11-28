import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GoldColor, RingMetalPreset } from '../../types';
import { buildWeddingRingGroup } from './ringMeshFactory';

interface Ring360ViewerProps {
  goldColor: GoldColor;
  widthMm: number;
  hasStones: boolean;
  productName: string;
}

function mapGoldColorToPreset(goldColor: GoldColor): RingMetalPreset {
  switch (goldColor) {
    case 'Ouro Rosé':
      return 'ouro_rose';
    case 'Ouro Branco':
      return 'ouro_branco';
    case 'Bicolor':
    case 'Tricolor':
      return 'bicolor';
    default:
      return 'ouro_amarelo';
  }
}

export const Ring360Viewer: React.FC<Ring360ViewerProps> = ({
  goldColor,
  widthMm,
  hasStones,
  productName,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [failed, setFailed] = useState(false);

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const resetSignalRef = useRef(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFailed(true);
      return;
    }

    const w = container.clientWidth || 480;
    const h = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(36, w / Math.max(1, h), 0.1, 30);
    camera.position.set(0, 0.35, 3.65);
    camera.lookAt(0, 0, 0);

    const key = new THREE.DirectionalLight(0xfff1d6, 2.2);
    key.position.set(4, 5, 4);
    const fill = new THREE.DirectionalLight(0xd8e5ff, 0.9);
    fill.position.set(-4, 2, 3);
    const rim = new THREE.PointLight(0xd4af37, 2.8, 12);
    rim.position.set(0, 1.5, -3);
    scene.add(new THREE.AmbientLight(0xffffff, 0.45), key, fill, rim);

    const bandWidth = Math.max(0.24, Math.min(0.54, widthMm * 0.072));
    const built = buildWeddingRingGroup({
      radius: 0.92,
      width: bandWidth,
      thickness: 0.16,
      metalPreset: mapGoldColorToPreset(goldColor),
      withDiamondCrown: hasStones,
      withPaveBand: hasStones,
      lowDetail: window.innerWidth < 640,
    });
    const ring = built.group;
    ring.rotation.set(0.42, 0.5, 0.18);
    scene.add(ring);

    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = 0.5;
    let targetRotX = 0.42;
    let lastResetSeen = resetSignalRef.current;

    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasEl.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.012;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.009, -1.2, 1.2);
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (canvasEl.hasPointerCapture(e.pointerId)) {
        canvasEl.releasePointerCapture(e.pointerId);
      }
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      if (!container || !renderer) return;
      const nw = container.clientWidth || 480;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const clock = new THREE.Clock();
    let raf = 0;

    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      if (!renderer) return;
      const dt = Math.min(clock.getDelta(), 0.05);

      if (resetSignalRef.current !== lastResetSeen) {
        lastResetSeen = resetSignalRef.current;
        targetRotX = 0.42;
        targetRotY = 0.5;
      }
      if (autoRotateRef.current && !isDragging) {
        targetRotY += dt * 0.72;
      }

      ring.rotation.y = THREE.MathUtils.damp(ring.rotation.y, targetRotY, 8, dt);
      ring.rotation.x = THREE.MathUtils.damp(ring.rotation.x, targetRotX, 8, dt);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('pointercancel', onPointerUp);
      built.geometries.forEach((g) => g.dispose());
      built.materials.forEach((m) => m.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer?.dispose();
    };
  }, [goldColor, widthMm, hasStones]);

  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6 text-center text-xs text-[#9D978C]">
        Visualização 3D interativa indisponível neste dispositivo. Utilize as fotos em alta resolução.
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,55,0.16),rgba(8,8,8,0.96)_75%)] select-none">
      <div
        ref={mountRef}
        aria-label={`Visualização 360 graus 3D de ${productName}`}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />
      <div className="keep-dark-chip absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="px-2.5 py-1 rounded bg-black/75 border border-white/15 text-[10px] text-[#E8D5B5] uppercase tracking-wider">
          Arraste para girar 360° · Modelo 3D ({goldColor})
        </span>
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="h-7 px-2.5 inline-flex items-center gap-1 rounded bg-black/80 border border-white/15 text-[10px] font-medium text-[#F8F5EF] hover:border-[#D4AF37]"
          >
            {autoRotate ? <Pause className="w-3 h-3 text-[#D4AF37]" /> : <Play className="w-3 h-3 text-[#D4AF37]" />}
            {autoRotate ? 'Pausar' : 'Girar'}
          </button>
          <button
            type="button"
            onClick={() => {
              resetSignalRef.current += 1;
            }}
            aria-label="Centralizar ângulo"
            className="h-7 w-7 inline-flex items-center justify-center rounded bg-black/80 border border-white/15 text-[#F8F5EF] hover:border-[#D4AF37]"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
