import { useEffect, useMemo, useState } from 'react';
import { resolveMotionSettings, useSiteConfigStore } from '../stores/useSiteConfigStore';
import { MotionSettings } from '../types';

export interface ResolvedMotionRuntime extends MotionSettings {
  prefersReducedMotion: boolean;
  isCoarsePointer: boolean;
  isLowEndDevice: boolean;
  effectiveEnabled: boolean;
  intensityFactor: number;
  effectiveSpeed: number;
}

export function useMotionConfig(): ResolvedMotionRuntime {
  const { published } = useSiteConfigStore();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isCoarsePointer, setIsCoarsePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });
  const [isLowEndDevice, setIsLowEndDevice] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    const cores = navigator.hardwareConcurrency || 8;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
    return cores <= 4 || mem <= 4;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseMql = window.matchMedia('(pointer: coarse)');

    const updateReduced = () => setPrefersReducedMotion(reducedMql.matches);
    const updateCoarse = () => setIsCoarsePointer(coarseMql.matches);
    const checkViewport = () => {
      const cores = navigator.hardwareConcurrency || 8;
      const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
      setIsLowEndDevice(cores <= 4 || mem <= 4 || window.innerWidth < 640);
    };

    reducedMql.addEventListener('change', updateReduced);
    coarseMql.addEventListener('change', updateCoarse);
    window.addEventListener('resize', checkViewport, { passive: true });
    checkViewport();

    return () => {
      reducedMql.removeEventListener('change', updateReduced);
      coarseMql.removeEventListener('change', updateCoarse);
      window.removeEventListener('resize', checkViewport);
    };
  }, []);

  return useMemo(() => {
    const base = resolveMotionSettings(published);
    const effectiveEnabled = base.enabled && !prefersReducedMotion;
    const intensityBase =
      base.intensity === 'low' ? 0.45 : base.intensity === 'medium' ? 0.75 : 1.0;
    const intensityFactor = !effectiveEnabled
      ? 0
      : isLowEndDevice
        ? Math.min(intensityBase, 0.7)
        : intensityBase;

    return {
      ...base,
      prefersReducedMotion,
      isCoarsePointer,
      isLowEndDevice,
      effectiveEnabled,
      intensityFactor,
      effectiveSpeed: Math.max(0.5, Math.min(1.8, base.speedMultiplier || 1)),
      enable3DRings: base.enable3DRings && effectiveEnabled,
      enableSmoothScroll: base.enableSmoothScroll && effectiveEnabled && !isCoarsePointer,
      enableParticles: base.enableParticles && effectiveEnabled,
      enableParallax: base.enableParallax && effectiveEnabled,
      enableScrollPinning: base.enableScrollPinning && effectiveEnabled,
      enableMagneticButtons: base.enableMagneticButtons && effectiveEnabled && !isCoarsePointer,
      enableCard3D: base.enableCard3D && effectiveEnabled && !isCoarsePointer,
      enableSvgDraw: base.enableSvgDraw && effectiveEnabled,
    };
  }, [published, prefersReducedMotion, isCoarsePointer, isLowEndDevice]);
}
