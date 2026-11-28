import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionConfig } from '../../hooks/useMotionConfig';

gsap.registerPlugin(ScrollTrigger);

interface GoldenSvgDividerProps {
  className?: string;
  compact?: boolean;
}

export const GoldenSvgDivider: React.FC<GoldenSvgDividerProps> = ({
  className = '',
  compact = false,
}) => {
  const motion = useMotionConfig();
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const paths = el.querySelectorAll<SVGGeometryElement>('[data-draw-path]');

    if (!motion.enableSvgDraw) {
      paths.forEach((p) => {
        p.style.strokeDasharray = 'none';
        p.style.strokeDashoffset = '0';
      });
      return;
    }

    const ctx = gsap.context(() => {
      paths.forEach((p) => {
        const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 280;
        gsap.set(p, {
          strokeDasharray: len,
          strokeDashoffset: len,
        });
      });

      gsap.to(paths, {
        strokeDashoffset: 0,
        ease: 'none',
        stagger: 0.08,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          end: 'bottom 42%',
          scrub: 0.8,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [motion.enableSvgDraw]);

  return (
    <div ref={rootRef} className={`w-full flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 640 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={compact ? 'w-56 sm:w-72 h-8' : 'w-full max-w-xl h-10'}
        aria-hidden="true"
      >
        <path
          data-draw-path
          d="M12 24 H276"
          stroke="url(#rdaGoldLineLeft)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          data-draw-path
          d="M628 24 H364"
          stroke="url(#rdaGoldLineRight)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle
          data-draw-path
          cx="310"
          cy="24"
          r="12"
          stroke="#D4AF37"
          strokeWidth="1.4"
        />
        <circle
          data-draw-path
          cx="330"
          cy="24"
          r="12"
          stroke="#E8D5B5"
          strokeWidth="1.4"
        />
        <path
          data-draw-path
          d="M320 6 L323 11 L320 14 L317 11 Z"
          stroke="#D4AF37"
          strokeWidth="1.2"
          fill="rgba(212,175,55,0.22)"
        />
        <defs>
          <linearGradient id="rdaGoldLineLeft" x1="12" y1="24" x2="276" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#D4AF37" stopOpacity="0" />
            <stop offset="1" stopColor="#D4AF37" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="rdaGoldLineRight" x1="628" y1="24" x2="364" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#E8D5B5" stopOpacity="0" />
            <stop offset="1" stopColor="#E8D5B5" stopOpacity="0.85" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
