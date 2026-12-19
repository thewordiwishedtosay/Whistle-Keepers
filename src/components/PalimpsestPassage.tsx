import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArticleParagraph,
  LANGUAGE_MAP,
  LanguageKey,
  LanguageRegister,
} from '../data/articleData';

interface PalimpsestPassageProps {
  paragraph: ArticleParagraph;
  onFocusSpotlight?: (el: HTMLElement) => void;
}

const WORLD_POOL: LanguageKey[] = ['en', 'vi', 'es', 'de', 'ko', 'esperanto', 'hebrew'];
const DIALECT_POOL: LanguageKey[] = ['cantonese', 'agewen', 'lzh', 'shanghainese', 'zigong', 'hokkien'];
const SCRIPT_POOL: LanguageKey[] = ['braille', 'runes', 'martian', 'klingon'];
const CIPHER_POOL: LanguageKey[] = ['morse', 'emoji', 'buddhist', 'base64', 'hex'];

const MAX_ARMOR_LAYERS = 5;
// Calm 1.0s reading hold before the 2.2s silky Chinese ink-dissolve begins
const CHINESE_HOLD_MS = 1000;
// Overlap offset: first translation layer begins mistily emerging 350ms into the Chinese dissolve
const TRANSLATION_CROSSFADE_OFFSET_MS = 350;

const LAYER_OFFSETS: ReadonlyArray<{ x: number; y: number; scale: number }> = [
  { x: -6, y: -4, scale: 1.0 },
  { x: 8, y: 5, scale: 0.992 },
  { x: -9, y: 7, scale: 0.988 },
  { x: 6, y: -6, scale: 0.996 },
  { x: -3, y: 2, scale: 0.994 },
];

function buildParagraphDeck(paragraphId: number): LanguageKey[] {
  const seed = paragraphId - 1;
  const pickRotated = (pool: LanguageKey[], offset: number): LanguageKey[] => {
    const start = offset % pool.length;
    return [...pool.slice(start), ...pool.slice(0, start)];
  };

  const worlds =
    seed % 3 === 0 ? WORLD_POOL : pickRotated(WORLD_POOL, seed % WORLD_POOL.length);
  const dialects = pickRotated(DIALECT_POOL, seed);
  const scripts = pickRotated(SCRIPT_POOL, seed);
  const ciphers = pickRotated(CIPHER_POOL, seed);

  const deck: LanguageKey[] = [];
  const maxLen = Math.max(worlds.length, dialects.length, scripts.length, ciphers.length);
  for (let i = 0; i < maxLen; i++) {
    if (worlds[i]) deck.push(worlds[i]);
    if (dialects[i]) deck.push(dialects[i]);
    if (scripts[i]) deck.push(scripts[i]);
    if (ciphers[i]) deck.push(ciphers[i]);
  }
  return deck;
}

function getLayerTypographyClass(reg: LanguageRegister, isHeading: boolean): string {
  if (isHeading) {
    return 'text-[1.45rem] sm:text-[1.72rem] leading-[1.52] tracking-[0.04em]';
  }
  if (reg.key === 'base64' || reg.key === 'hex' || reg.key === 'morse') {
    return 'text-[0.76rem] sm:text-[0.82rem] leading-[2.05]';
  }
  if (reg.key === 'braille') {
    return 'text-[0.98rem] sm:text-[1.06rem] leading-[2.15]';
  }
  if (reg.key === 'runes') {
    return 'text-[0.98rem] sm:text-[1.05rem] leading-[2.12]';
  }
  if (reg.tokenMode === 'word') {
    return 'text-[1.02rem] sm:text-[1.09rem] leading-[1.98]';
  }
  return 'text-[1.08rem] sm:text-[1.16rem] leading-[2.08]';
}

export const PalimpsestPassage: React.FC<PalimpsestPassageProps> = React.memo(
  ({ paragraph, onFocusSpotlight }) => {
    // isZhDissolving drives the 2.2s smooth opacity dissolve of Chinese down to 0
    const [isZhDissolving, setIsZhDissolving] = useState<boolean>(false);
    // depth === 0: before translation emerges; 1..5+: cumulative translucent translation layers
    const [depth, setDepth] = useState<number>(0);

    const containerRef = useRef<HTMLElement | null>(null);
    const holdTimerRef = useRef<number | null>(null);
    const crossfadeTimerRef = useRef<number | null>(null);
    const hasStartedSequenceRef = useRef<boolean>(false);
    const depthRef = useRef<number>(0);
    const lastTriggerTsRef = useRef<number>(0);

    depthRef.current = depth;

    const deck = useMemo(() => buildParagraphDeck(paragraph.id), [paragraph.id]);

    const clearTimers = useCallback(() => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      if (crossfadeTimerRef.current !== null) {
        window.clearTimeout(crossfadeTimerRef.current);
        crossfadeTimerRef.current = null;
      }
    }, []);

    useEffect(() => {
      return () => clearTimers();
    }, [clearTimers]);

    const startDissolveAndFirstLayer = useCallback(() => {
      setIsZhDissolving(true);
      if (crossfadeTimerRef.current === null && depthRef.current === 0) {
        crossfadeTimerRef.current = window.setTimeout(() => {
          crossfadeTimerRef.current = null;
          setDepth((prev) => (prev === 0 ? 1 : prev));
        }, TRANSLATION_CROSSFADE_OFFSET_MS);
      }
    }, []);

    // First brush: hold ivory Chinese calmly for 1.0s, then start 2.2s smooth ink dissolve
    // with Layer 1 mistily cross-dissolving in 350ms later. Subsequent brushes accumulate layers smoothly.
    const triggerInteraction = useCallback(
      (cooldownMs: number) => {
        const now = performance.now();
        if (now - lastTriggerTsRef.current < cooldownMs) return;
        lastTriggerTsRef.current = now;

        if (depthRef.current === 0) {
          if (!hasStartedSequenceRef.current) {
            hasStartedSequenceRef.current = true;
            holdTimerRef.current = window.setTimeout(() => {
              holdTimerRef.current = null;
              startDissolveAndFirstLayer();
            }, CHINESE_HOLD_MS);
          }
          return;
        }

        setDepth((prev) => prev + 1);
      },
      [startDissolveAndFirstLayer]
    );

    const handleMouseEnter = useCallback(() => {
      triggerInteraction(260);
    }, [triggerInteraction]);

    const handleClick = useCallback(() => {
      if (depthRef.current === 0) {
        if (holdTimerRef.current !== null) {
          window.clearTimeout(holdTimerRef.current);
          holdTimerRef.current = null;
        }
        hasStartedSequenceRef.current = true;
        startDissolveAndFirstLayer();
        return;
      }
      triggerInteraction(200);
    }, [startDissolveAndFirstLayer, triggerInteraction]);

    const handleFocus = useCallback(() => {
      if (containerRef.current) {
        onFocusSpotlight?.(containerRef.current);
      }
      triggerInteraction(260);
    }, [onFocusSpotlight, triggerInteraction]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      },
      [handleClick]
    );

    const activeArmorLayers = useMemo(() => {
      if (depth === 0) return [];
      const windowEnd = depth;
      const windowStart = Math.max(0, windowEnd - MAX_ARMOR_LAYERS);

      const layers: Array<{
        key: LanguageKey;
        register: LanguageRegister;
        stackIndex: number;
        total: number;
        slotId: number;
      }> = [];

      for (let i = windowStart; i < windowEnd; i++) {
        const regKey = deck[i % deck.length];
        layers.push({
          key: regKey,
          register: LANGUAGE_MAP[regKey],
          stackIndex: i - windowStart,
          total: windowEnd - windowStart,
          slotId: i,
        });
      }
      return layers;
    }, [depth, deck]);

    // Pure uninterrupted opacity + subtle ink-diffusion dissolve down to complete disappearance (opacity: 0)
    const chineseStyle = useMemo<React.CSSProperties>(
      () => ({
        opacity: isZhDissolving ? 0 : paragraph.isHeading ? 0.92 : 0.86,
        filter: isZhDissolving ? 'blur(1.4px)' : 'blur(0px)',
      }),
      [isZhDissolving, paragraph.isHeading]
    );

    const TextTag = paragraph.isHeading ? 'h2' : 'p';

    return (
      <article
        ref={containerRef}
        id={`para-${paragraph.id}`}
        data-para-id={paragraph.id}
        tabIndex={0}
        onMouseEnter={handleMouseEnter}
        onClick={handleClick}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        className={`palimpsest-passage outline-none focus-visible:outline-1 focus-visible:outline-[#e8e2d5]/20 focus-visible:outline-offset-8 ${
          paragraph.isHeading ? 'pt-14 sm:pt-18 pb-3' : 'py-1'
        } cursor-default`}
      >
        <div className="relative overflow-hidden px-3 -mx-3 py-2 -my-2">
          {/* Layer 0: Chinese Source (holds softly 1s, then dissolves over 2.2s cleanly to opacity 0 while preserving line height) */}
          <TextTag
            lang="zh-Hans"
            style={chineseStyle}
            className={`zh-ink-dissolve font-manuscript-cjk ink-ivory font-normal ${
              paragraph.isHeading
                ? 'text-[1.55rem] sm:text-[1.82rem] leading-[1.48] tracking-[0.06em]'
                : 'text-[1.14rem] sm:text-[1.22rem] leading-[2.12]'
            }`}
          >
            {paragraph.variants.zh}
          </TextTag>

          {/* Layers 1..5: Translucent Multilingual Palimpsest Armor (mistily cross-dissolving in as Chinese fades away) */}
          {activeArmorLayers.map(({ key, register, stackIndex, total, slotId }) => {
            const isOutermost = stackIndex === total - 1;
            const offset = LAYER_OFFSETS[slotId % LAYER_OFFSETS.length];
            const baseOpacity = isOutermost
              ? 0.8
              : Math.max(0.22, 0.56 - (total - 1 - stackIndex) * 0.11);

            const glowShadow = isOutermost
              ? `0 0 12px ${register.inkHex}3d`
              : `0 0 6px ${register.inkHex}1f`;

            const revealDuration = slotId === 0 ? '1900ms' : '1250ms';

            return (
              <p
                key={`${slotId}-${key}`}
                aria-hidden="true"
                lang={register.langAttr}
                dir={register.dir ?? 'ltr'}
                style={
                  {
                    '--layer-opacity': baseOpacity.toFixed(2),
                    '--reveal-duration': revealDuration,
                    transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${offset.scale})`,
                    textShadow: glowShadow,
                    zIndex: stackIndex + 2,
                  } as React.CSSProperties
                }
                className={`palimpsest-armor-layer ${register.fontClass} ${register.inkClass} ${getLayerTypographyClass(
                  register,
                  paragraph.isHeading
                )} ${register.breakAll ? 'break-all' : 'break-words'} ${
                  register.dir === 'rtl' ? 'text-right' : 'text-left'
                }`}
              >
                {paragraph.variants[key]}
              </p>
            );
          })}
        </div>
      </article>
    );
  }
);

PalimpsestPassage.displayName = 'PalimpsestPassage';
