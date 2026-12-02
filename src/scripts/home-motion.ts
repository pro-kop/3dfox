/**
 * Motion prvky homepage (GSAP + ScrollTrigger).
 * - odhalování sekcí při scrollu (jen prvky pod hranou obrazovky → žádné probliknutí)
 * - animace načítání čísel v pásu důvěry
 * - scrollem řízený příběh výroby (ukazatel postupu, aktivní krok)
 * - světelná stopa za kurzorem na kartách služeb
 * Při `prefers-reduced-motion` se nic z toho nespouští a obsah je rovnou vidět.
 * Animuje se jen transform a opacity (bez posunu layoutu).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function initSpotlight() {
  document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
}

function initReveals() {
  const below = gsap.utils
    .toArray<HTMLElement>('[data-reveal]')
    .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
  if (below.length === 0) return;
  gsap.set(below, { opacity: 0, y: 28 });
  ScrollTrigger.batch(below, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'expo.out',
        stagger: 0.08,
        overwrite: true,
      }),
  });
}

function initCounters() {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset['count']);
    if (!Number.isFinite(target)) return;
    const format = new Intl.NumberFormat(el.dataset['locale'] ?? 'cs');
    const prefix = el.dataset['prefix'] ?? '';
    const suffix = el.dataset['suffix'] ?? '';
    const state = { value: 0 };
    const write = () => {
      el.textContent = `${prefix}${format.format(Math.round(state.value))}${suffix}`;
    };
    const visibleNow = el.getBoundingClientRect().top < window.innerHeight;
    if (!visibleNow) write();
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => {
        gsap.fromTo(
          state,
          { value: 0 },
          { value: target, duration: 1.8, ease: 'power3.out', onUpdate: write },
        );
      },
    });
  });
}

function initStory() {
  const story = document.querySelector<HTMLElement>('[data-story]');
  if (!story) return;
  const fill = story.querySelector<HTMLElement>('[data-story-fill]');
  const steps = gsap.utils.toArray<HTMLElement>('[data-story-step]', story);
  const dots = gsap.utils.toArray<HTMLElement>('[data-story-dot]', story);
  const first = steps[0];
  const last = steps[steps.length - 1];

  if (fill && first && last) {
    gsap.to(fill, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: first,
        endTrigger: last,
        start: 'top 60%',
        end: 'bottom 60%',
        scrub: 0.4,
      },
    });
  }

  const setActive = (index: number) => {
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i <= index));
  };

  steps.forEach((step, index) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 60%',
      end: 'bottom 60%',
      onEnter: () => setActive(index),
      onEnterBack: () => setActive(index),
      onLeaveBack: () => setActive(index - 1),
    });
    const media = step.querySelector('figure');
    if (media && step.getBoundingClientRect().top > window.innerHeight) {
      // jen měřítko – průhlednost by snižovala kontrast textů ve wireframu
      gsap.fromTo(
        media,
        { scale: 0.94 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: step, start: 'top 95%', end: 'top 55%', scrub: 0.4 },
        },
      );
    }
  });
}

const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function whenIdle(): Promise<void> {
  return new Promise((resolve) => {
    if ('requestIdleCallback' in window)
      window.requestIdleCallback(() => resolve(), { timeout: 1500 });
    else setTimeout(resolve, 200);
  });
}

/** Inicializace po částech v nečinnosti prohlížeče – bez dlouhých blokujících úloh. */
export async function initHomeMotion() {
  initSpotlight();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  await whenIdle();
  gsap.registerPlugin(ScrollTrigger);
  initReveals();
  await yieldToMain();
  initCounters();
  await yieldToMain();
  initStory();
}
