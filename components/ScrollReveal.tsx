import React from 'react';
import { useMotionConfig } from '../hooks/useMotionConfig';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const motion = useMotionConfig();
  const { ref, isVisible } = useScrollReveal();
  const shown = !motion.effectiveEnabled || isVisible;

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: motion.effectiveEnabled ? `${Math.round(delayMs / motion.effectiveSpeed)}ms` : '0ms',
      }}
      className={`transition-all duration-700 ease-out ${
        shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
};
