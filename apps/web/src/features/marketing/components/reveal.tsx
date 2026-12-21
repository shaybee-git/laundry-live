'use client';

import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type ReactNode, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Reveal-on-scroll section (prototype `.rv`): fades and rises into place the
 * first time it enters the viewport. Shown as-is under Reduce Motion.
 */
export function Reveal({
  children,
  className,
  id,
  as: Tag = 'section',
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  as?: 'section' | 'div';
  labelledBy?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(ref.current, {
          y: 48,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref as never} id={id} className={className} aria-labelledby={labelledBy}>
      {children}
    </Tag>
  );
}
