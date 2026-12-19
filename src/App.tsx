import { useCallback, useEffect, useRef, useState } from 'react';
import { ARTICLE_DATA } from './data/articleData';
import { PalimpsestPassage } from './components/PalimpsestPassage';
import { PalimpsestTitle } from './components/PalimpsestTitle';
import { TranslationIndexModal } from './components/TranslationIndexModal';

const SPOTLIGHT_ACTIVE_RADIUS_PX = 285;
const SPOTLIGHT_LERP_POS = 0.24;
const SPOTLIGHT_LERP_RADIUS = 0.14;

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const veilRef = useRef<HTMLDivElement | null>(null);

  // Smooth 60 FPS feathered circular spotlight state (zero React re-renders per frame)
  const targetPosRef = useRef<{ x: number; y: number; r: number }>({
    x: -999,
    y: -999,
    r: 0,
  });
  const currentPosRef = useRef<{ x: number; y: number; r: number }>({
    x: -999,
    y: -999,
    r: 0,
  });
  const spotlightRafRef = useRef<number | null>(null);
  const isModalOpenRef = useRef<boolean>(isModalOpen);

  isModalOpenRef.current = isModalOpen;

  const ensureSpotlightLoop = useCallback(() => {
    if (spotlightRafRef.current !== null) return;

    const tick = () => {
      const target = targetPosRef.current;
      const curr = currentPosRef.current;

      if (curr.x < -500 && target.x >= 0) {
        curr.x = target.x;
        curr.y = target.y;
      } else {
        curr.x += (target.x - curr.x) * SPOTLIGHT_LERP_POS;
        curr.y += (target.y - curr.y) * SPOTLIGHT_LERP_POS;
      }

      curr.r += (target.r - curr.r) * SPOTLIGHT_LERP_RADIUS;

      if (veilRef.current) {
        veilRef.current.style.setProperty('--spotlight-x', `${curr.x.toFixed(1)}px`);
        veilRef.current.style.setProperty('--spotlight-y', `${curr.y.toFixed(1)}px`);
        veilRef.current.style.setProperty('--spotlight-r', `${Math.max(0, curr.r).toFixed(1)}px`);
      }

      const settled =
        Math.abs(target.x - curr.x) < 0.35 &&
        Math.abs(target.y - curr.y) < 0.35 &&
        Math.abs(target.r - curr.r) < 0.35;

      if (!settled) {
        spotlightRafRef.current = window.requestAnimationFrame(tick);
      } else {
        curr.x = target.x;
        curr.y = target.y;
        curr.r = target.r;
        if (veilRef.current) {
          veilRef.current.style.setProperty('--spotlight-x', `${curr.x.toFixed(1)}px`);
          veilRef.current.style.setProperty('--spotlight-y', `${curr.y.toFixed(1)}px`);
          veilRef.current.style.setProperty('--spotlight-r', `${Math.max(0, curr.r).toFixed(1)}px`);
        }
        spotlightRafRef.current = null;
      }
    };

    spotlightRafRef.current = window.requestAnimationFrame(tick);
  }, []);

  // Track mouse & touch pointer globally to carve the soft feathered circular spotlight through pure black
  useEffect(() => {
    const updatePointer = (x: number, y: number) => {
      if (isModalOpenRef.current) return;
      targetPosRef.current = { x, y, r: SPOTLIGHT_ACTIVE_RADIUS_PX };
      ensureSpotlightLoop();
    };

    const closeSpotlight = () => {
      targetPosRef.current = {
        ...targetPosRef.current,
        r: 0,
      };
      ensureSpotlightLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        updatePointer(touch.clientX, touch.clientY);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) {
        updatePointer(touch.clientX, touch.clientY);
      }
    };

    const handleDocumentLeave = () => {
      closeSpotlight();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleDocumentLeave);
    window.addEventListener('blur', handleDocumentLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      document.documentElement.removeEventListener('mouseleave', handleDocumentLeave);
      window.removeEventListener('blur', handleDocumentLeave);
      if (spotlightRafRef.current !== null) {
        window.cancelAnimationFrame(spotlightRafRef.current);
        spotlightRafRef.current = null;
      }
    };
  }, [ensureSpotlightLoop]);

  useEffect(() => {
    if (isModalOpen) {
      targetPosRef.current = { ...targetPosRef.current, r: 0 };
      ensureSpotlightLoop();
    }
  }, [isModalOpen, ensureSpotlightLoop]);

  // Keyboard shortcut: Shift + I or Cmd/Ctrl + K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsModalOpen((open) => !open);
        return;
      }

      if (!isTyping && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setIsModalOpen((open) => !open);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleFocusSpotlight = useCallback(
    (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      targetPosRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + Math.min(rect.height / 2, 120),
        r: SPOTLIGHT_ACTIVE_RADIUS_PX,
      };
      ensureSpotlightLoop();
    },
    [ensureSpotlightLoop]
  );

  return (
    <div className="dark-palimpsest-canvas min-h-screen text-[#e8e2d5] relative">
      {/* Pure-Black Full-Viewport Veil (covers entire body; title & archive link float above at z-30) */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="palimpsest-black-veil"
      />

      {/* Minimal Top-Right Bilingual Archive Portal */}
      {!isModalOpen && (
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          aria-label="打开译文档案 — Translation Archive"
          className="fixed top-6 right-6 sm:top-8 sm:right-10 z-30 inline-flex items-baseline gap-2 text-[#e8e2d5]/48 hover:text-[#e8e2d5]/95 transition-colors duration-300 cursor-pointer whitespace-nowrap py-2 focus-visible:outline-1 focus-visible:outline-[#e8e2d5]/40 focus-visible:outline-offset-6"
        >
          <span className="font-manuscript-cjk text-[13px] tracking-[0.16em]">
            译文档案
          </span>
          <span aria-hidden="true" className="text-[#e8e2d5]/25 text-[11px]">
            ·
          </span>
          <span className="font-manuscript-latin italic text-[12.5px] tracking-[0.03em]">
            Translation Archive
          </span>
        </button>
      )}

      {/* Continuous Long-Form Digital Palimpsest Manuscript */}
      <main className="w-full max-w-[700px] mx-auto px-6 sm:px-10 pt-20 sm:pt-28 pb-36">
        {/* Interactive Title stays permanently visible above the pure-black veil (z-30) */}
        <PalimpsestTitle />

        {/* Unabridged 77-Paragraph Continuous Testimony hidden beneath the pure-black veil */}
        <section
          aria-label="发哨子的人 — 纯黑遮罩微光叠写本"
          className="relative z-10 space-y-8 sm:space-y-9"
        >
          {ARTICLE_DATA.map((paragraph) => (
            <PalimpsestPassage
              key={paragraph.id}
              paragraph={paragraph}
              onFocusSpotlight={handleFocusSpotlight}
            />
          ))}
        </section>
      </main>

      {/* Ultra-Minimalist Translation Archive Overlay */}
      <TranslationIndexModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
