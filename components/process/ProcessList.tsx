'use client';

import { useEffect, useRef, useState } from 'react';

/** One stage in the mobile list; mirrors the board's card type. */
export type ProcessListItem = {
  number: string;
  title: string;
  description: string;
  icon: string;
};

const DEFAULT_ITEMS: readonly ProcessListItem[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Business goals, users, constraints and technical context.',
    icon: 'icon-discover.svg',
  },
  {
    number: '02',
    title: 'Define',
    description: 'Product strategy, priorities, architecture and success criteria.',
    icon: 'icon-define.svg',
  },
  {
    number: '03',
    title: 'Design',
    description: 'UX flows, visual system, prototypes and validation.',
    icon: 'icon-design.svg',
  },
  {
    number: '04',
    title: 'Build and scale',
    description: 'Development, implementation support and continuous improvement.',
    icon: 'icon-build.svg',
  },
];

const asset = (name: string) => `/assets/10-process/${name}`;

/**
 * The violet reference node turns brand-yellow without touching the asset:
 * the SVG is drawn in `#646AED`, and a hue rotation moves it to `#F0C519`.
 */
const YELLOW_NODE = { filter: 'hue-rotate(169deg) saturate(1.1)' };

export default function ProcessList({
  items = DEFAULT_ITEMS,
}: {
  items?: readonly ProcessListItem[];
}) {
  const ref = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(list);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, 1900);

    return () => window.clearInterval(id);
  }, [inView, items.length]);

  return (
    <div className="mt-12 lg:hidden">
      {/* Logical insets and padding flip with `dir`, so the rail sits on the
          right in Arabic without a second set of styles. */}
      <ol ref={ref} className="relative flex flex-col gap-4 ps-10">
        <span
          aria-hidden="true"
          className="absolute top-6 bottom-6 start-[11px] w-px bg-border"
        />
        <span
          aria-hidden="true"
          className="absolute top-6 start-[11px] w-0.5 -translate-x-[0.5px] rounded-full bg-(--bm-yellow) transition-[height] duration-700 ease-(--ease-out-expo)"
          style={{
            height: `calc((100% - 48px) * ${index / (items.length - 1)})`,
          }}
        />

        {items.map((item, itemIndex) => {
          const active = itemIndex === index;

          return (
            <li key={item.number} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-6 -start-10 size-6"
              >
                <img
                  src={asset('node-idle.svg')}
                  alt=""
                  className="absolute inset-0 size-full"
                />
                <img
                  src={asset('node-active.svg')}
                  alt=""
                  style={itemIndex <= index ? YELLOW_NODE : undefined}
                  className={`absolute inset-0 size-full transition-[opacity,transform,filter] duration-500 ease-(--ease-out-expo) ${
                    itemIndex <= index ? 'scale-100 opacity-100' : 'scale-60 opacity-0'
                  }`}
                />
              </span>

              <article
                className={`relative flex min-h-[176px] flex-col justify-between gap-4 overflow-hidden rounded-2xl border p-5 transition-[transform,box-shadow,border-color] duration-700 ease-(--ease-out-expo) ${
                  active
                    ? '-translate-y-1 shadow-[-4px_14px_31px_rgba(0,0,0,0.1),-17px_54px_57px_rgba(0,0,0,0.05)]'
                    : ''
                }`}
                style={{
                  backgroundColor: 'var(--bm-bg-2)',
                  borderColor: active
                    ? 'rgba(240, 197, 25, 0.32)'
                    : 'var(--bm-line-soft)',
                }}
              >
                <div className="flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className="size-16 transition-colors duration-500"
                    style={{
                      backgroundColor: active
                        ? 'var(--bm-yellow)'
                        : 'var(--bm-muted-2)',
                      maskImage: `url(${asset(item.icon)})`,
                      WebkitMaskImage: `url(${asset(item.icon)})`,
                      maskSize: 'contain',
                      WebkitMaskSize: 'contain',
                      maskRepeat: 'no-repeat',
                      WebkitMaskRepeat: 'no-repeat',
                      maskPosition: 'center',
                      WebkitMaskPosition: 'center',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="font-display text-[72px] leading-none font-bold transition-[color,opacity] duration-500"
                    style={{
                      color: active ? 'var(--bm-yellow)' : 'var(--bm-ink)',
                      opacity: active ? 1 : 0.2,
                    }}
                  >
                    {item.number}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3
                    className="font-display text-xl leading-6 font-semibold transition-colors duration-500"
                    style={{
                      color: active
                        ? 'var(--bm-yellow)'
                        : 'var(--bm-ink)',
                    }}
                  >
                    <span className="sr-only">{item.number}. </span>
                    {item.title}
                  </h3>
                  <p
                    className="text-sm leading-5 font-medium"
                    style={{ color: 'var(--bm-muted)' }}
                  >
                    {item.description}
                  </p>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
