'use client';

import { useEffect, useRef } from 'react';
import type { Dictionary } from '@/lib/i18n';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './LayerShiftSection.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function LayerShiftSection({ value }: { value: Dictionary['value'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const container = containerRef.current;
    if (!section || !container) return;

    const cards = container.querySelectorAll(`.${styles.card}`);

    // 1. إعداد الحالة الأولية: تشتيت القطع
    gsap.set(cards, {
      x: () => gsap.utils.random(-300, 300),
      y: () => gsap.utils.random(-150, 150),
      rotation: () => gsap.utils.random(-15, 15),
      scale: 0.8,
      opacity: 0.7,
    });

    // 2. إنشاء التايم لاين المرتبط بالتمرير
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=150%', // طول فترة التمرير
        scrub: 1, // سلاسة الحركة مع التمرير
        pin: true, // تثبيت القسم أثناء التمرير
      },
    });

    // 3. تحريك القطع إلى أماكنها النهائية في الشبكة
    tl.to(cards, {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      opacity: 1,
      duration: 1,
      stagger: 0.1, // وصول القطع واحدة تلو الأخرى
      ease: 'power2.inOut',
    });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.value} aria-labelledby="value-title">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <h2 id="value-title" className={styles.title} data-reveal="up">
            {value.titleLead} <span className={styles.accent}>{value.titleAccent}</span>
          </h2>
        </div>

        {/* الحاوية التي ستستقر فيها القطع */}
        <div ref={containerRef} className={styles.assemblyGrid}>
          {value.cards.map((card, i) => (
            <div key={card.step} className={styles.card}>
              <span className={styles.cardStep}>MOD_{card.step}</span>
              <h3 className={styles.cardTitle}>{card.title}</h3>
              <p className={styles.cardDesc}>{card.line}</p>
            </div>
          ))}
          
          {/* النواة المركزية التي تظهر بعد التجميع */}
          <div className={styles.core}>
            <span className={styles.coreTitle}>BRAIN MEDIA</span>
            <span className={styles.coreSub}>UNIFIED SYSTEM</span>
          </div>
        </div>

        <p className={styles.quote}>{value.quote}</p>
      </div>
    </section>
  );
}