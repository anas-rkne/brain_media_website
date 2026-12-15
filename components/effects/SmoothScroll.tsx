'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: true,
      respectReducedMotion: true,
    });

    const update = (time: number) => lenis.raf(time * 1000);
    const syncScrollTrigger = () => ScrollTrigger.update();

    lenis.on('scroll', syncScrollTrigger);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', syncScrollTrigger);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  return null;
}
