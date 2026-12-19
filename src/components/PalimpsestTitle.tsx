import React, { useCallback, useEffect, useRef, useState } from 'react';

interface TitleVariant {
  text: string;
  langAttr: string;
  fontClass: string;
  inkClass: string;
  inkHex: string;
  sizeClass: string;
  dir?: 'ltr' | 'rtl';
}

const SOURCE_TITLE: TitleVariant = {
  text: '发哨子的人',
  langAttr: 'zh-Hans',
  fontClass: 'font-manuscript-cjk',
  inkClass: 'ink-ivory',
  inkHex: '#e8e2d5',
  sizeClass: 'text-[2rem] sm:text-[2.5rem] tracking-[0.12em]',
};

/**
 * All 21 translated, dialectal, archaic, constructed, and intersemiotic title variants
 * (excluding the original Simplified Chinese '发哨子的人', which vanishes permanently once touched).
 */
const TRANSLATED_TITLES: readonly TitleVariant[] = [
  // 一、现代国际语言（Interlingual Translations）
  {
    text: 'The Whistle-Giver',
    langAttr: 'en',
    fontClass: 'font-manuscript-latin',
    inkClass: 'ink-moonlight',
    inkHex: '#b8cbe0',
    sizeClass: 'text-[1.9rem] sm:text-[2.4rem] tracking-[0.02em]',
  },
  {
    text: 'Quien entregó los silbatos',
    langAttr: 'es',
    fontClass: 'font-manuscript-latin',
    inkClass: 'ink-moonlight',
    inkHex: '#b8cbe0',
    sizeClass: 'text-[1.6rem] sm:text-[2.05rem] tracking-[0.01em]',
  },
  {
    text: 'Die Pfeiferin',
    langAttr: 'de',
    fontClass: 'font-manuscript-latin',
    inkClass: 'ink-moonlight',
    inkHex: '#b8cbe0',
    sizeClass: 'text-[1.9rem] sm:text-[2.4rem] tracking-[0.02em]',
  },
  {
    text: '호루라기를 나눠준 사람',
    langAttr: 'ko',
    fontClass: 'font-manuscript-ko',
    inkClass: 'ink-sage',
    inkHex: '#8fb096',
    sizeClass: 'text-[1.65rem] sm:text-[2.15rem] tracking-[0.02em]',
  },
  {
    text: '笛を配る人',
    langAttr: 'ja',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-moonlight',
    inkHex: '#b8cbe0',
    sizeClass: 'text-[1.95rem] sm:text-[2.45rem] tracking-[0.1em]',
  },
  {
    text: 'Celle qui distribue les sifflets',
    langAttr: 'fr',
    fontClass: 'font-manuscript-latin',
    inkClass: 'ink-moonlight',
    inkHex: '#b8cbe0',
    sizeClass: 'text-[1.55rem] sm:text-[2rem] tracking-[0.01em]',
  },
  {
    text: 'वेणुदाता',
    langAttr: 'sa',
    fontClass: 'font-manuscript-devanagari',
    inkClass: 'ink-ochre',
    inkHex: '#c79f63',
    sizeClass: 'text-[2.05rem] sm:text-[2.55rem] tracking-[0.04em]',
  },
  {
    text: 'Người phát còi',
    langAttr: 'vi',
    fontClass: 'font-manuscript-latin',
    inkClass: 'ink-sage',
    inkHex: '#8fb096',
    sizeClass: 'text-[1.85rem] sm:text-[2.3rem] tracking-[0.02em]',
  },

  // 二、汉语方言变体（Intralingual & Dialectal Variations）
  {
    text: '发哨哨儿嘞人',
    langAttr: 'zh-Hans',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-sage',
    inkHex: '#8fb096',
    sizeClass: 'text-[1.9rem] sm:text-[2.4rem] tracking-[0.1em]',
  },
  {
    text: '發銀雞嘅人',
    langAttr: 'yue',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-cinnabar',
    inkHex: '#d46a5a',
    sizeClass: 'text-[1.95rem] sm:text-[2.45rem] tracking-[0.1em]',
  },
  {
    text: '发扫子咯宁',
    langAttr: 'wuu',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-cinnabar',
    inkHex: '#d46a5a',
    sizeClass: 'text-[1.95rem] sm:text-[2.45rem] tracking-[0.1em]',
  },
  {
    text: '予人哨仔的人',
    langAttr: 'nan',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-ochre',
    inkHex: '#c79f63',
    sizeClass: 'text-[1.9rem] sm:text-[2.4rem] tracking-[0.1em]',
  },

  // 三、历时性汉字与古典文字（Diachronic & Archaic Scripts）
  {
    text: '发叫子者',
    langAttr: 'lzh',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-ochre',
    inkHex: '#c79f63',
    sizeClass: 'text-[2rem] sm:text-[2.5rem] tracking-[0.16em]',
  },
  {
    text: '发叫居的人',
    langAttr: 'zh-Hant',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-ochre',
    inkHex: '#c79f63',
    sizeClass: 'text-[1.95rem] sm:text-[2.45rem] tracking-[0.12em]',
  },

  // 四、亚文化、人造语言与历史古语（Subcultural, Constructed & Ancient Languages）
  {
    text: 'づ發哨孒の朲※',
    langAttr: 'zh-Hant',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-cinnabar',
    inkHex: '#d46a5a',
    sizeClass: 'text-[1.8rem] sm:text-[2.3rem] tracking-[0.06em]',
  },
  {
    text: "wab nobwI'",
    langAttr: 'tlh',
    fontClass: 'font-manuscript-latin',
    inkClass: 'ink-cinnabar',
    inkHex: '#d46a5a',
    sizeClass: 'text-[1.9rem] sm:text-[2.4rem] tracking-[0.04em]',
  },
  {
    text: 'נֹתֵן הַמַּשְׁרוֹקִית',
    langAttr: 'he',
    fontClass: 'font-manuscript-hebrew',
    inkClass: 'ink-moonlight',
    inkHex: '#b8cbe0',
    sizeClass: 'text-[1.9rem] sm:text-[2.4rem] tracking-[0.02em]',
    dir: 'rtl',
  },
  {
    text: 'ᚦᛖ ᚹᚺᛁᛋᛏᛚᛖ ᚷᛁᚹᛖᚱ',
    langAttr: 'und-Runr',
    fontClass: 'font-manuscript-runic',
    inkClass: 'ink-phosphor',
    inkHex: '#7da4d8',
    sizeClass: 'text-[1.6rem] sm:text-[2.05rem] tracking-[0.08em]',
  },

  // 五、符际编码与非语言符号（Intersemiotic Ciphers）
  {
    text: '⠋⠔⠁⠱⠖⠆⠵⠄⠙⠢⠚⠴⠂',
    langAttr: 'zh-Brai',
    fontClass: 'font-manuscript-cipher',
    inkClass: 'ink-phosphor',
    inkHex: '#7da4d8',
    sizeClass: 'text-[1.65rem] sm:text-[2.15rem] tracking-[0.06em]',
  },
  {
    text: '..-. .- / ... .... .- --- / --.. .. / -.. . / .-. . -.',
    langAttr: 'zxx',
    fontClass: 'font-manuscript-cipher',
    inkClass: 'ink-ash',
    inkHex: '#a69f93',
    sizeClass: 'text-[1.05rem] sm:text-[1.3rem] tracking-[0.06em]',
  },
  {
    text: '🗣️📣➡️👥🚫🤐',
    langAttr: 'und',
    fontClass: 'font-manuscript-cjk',
    inkClass: 'ink-ochre',
    inkHex: '#c79f63',
    sizeClass: 'text-[1.85rem] sm:text-[2.35rem] tracking-[0.14em]',
  },
];

// Cadence while the pointer lingers over the title
const HOVER_CYCLE_INTERVAL_MS = 780;

export const PalimpsestTitle: React.FC = () => {
  // null = untouched original Simplified Chinese ('发哨子的人'); 0..20 = translated variants only
  const [variantIdx, setVariantIdx] = useState<number | null>(null);
  const [isHovering, setIsHovering] = useState<boolean>(false);

  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  const stopCycling = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const endHover = useCallback(() => {
    setIsHovering(false);
    stopCycling();
  }, [stopCycling]);

  const stepToNextTranslation = useCallback(() => {
    setVariantIdx((prev) =>
      prev === null ? 0 : (prev + 1) % TRANSLATED_TITLES.length
    );
  }, []);

  // Rotate through translations ONLY while the mouse pointer actively stays inside the title
  useEffect(() => {
    stopCycling();
    if (!isHovering) return;

    const handlePointerMove = (e: PointerEvent) => {
      const el = titleRef.current;
      if (!el) {
        endHover();
        return;
      }
      const rect = el.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) {
        endHover();
      }
    };

    const handleScroll = () => {
      const el = titleRef.current;
      if (!el || !el.matches(':hover')) {
        endHover();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('blur', endHover);
    document.documentElement.addEventListener('mouseleave', endHover);

    intervalRef.current = window.setInterval(() => {
      const el = titleRef.current;
      if (!el || !el.matches(':hover')) {
        endHover();
        return;
      }
      stepToNextTranslation();
    }, HOVER_CYCLE_INTERVAL_MS);

    return () => {
      stopCycling();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('blur', endHover);
      document.documentElement.removeEventListener('mouseleave', endHover);
    };
  }, [isHovering, stepToNextTranslation, stopCycling, endHover]);

  // First mouse sweep immediately transforms away from original Simplified Chinese
  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLHeadingElement>) => {
      if (e.pointerType !== 'mouse') return;
      stepToNextTranslation();
      setIsHovering(true);
    },
    [stepToNextTranslation]
  );

  const handlePointerLeave = useCallback(() => {
    endHover();
  }, [endHover]);

  // Touch & keyboard support (single step, never starts automatic cycling)
  const handleClick = useCallback(() => {
    stepToNextTranslation();
  }, [stepToNextTranslation]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        stepToNextTranslation();
      }
    },
    [stepToNextTranslation]
  );

  const active =
    variantIdx === null ? SOURCE_TITLE : TRANSLATED_TITLES[variantIdx];

  return (
    <header className="relative z-30 mb-16 sm:mb-20 min-h-[3.8rem] sm:min-h-[4.6rem] flex items-center">
      <h1
        ref={titleRef}
        tabIndex={0}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        lang={active.langAttr}
        dir={active.dir ?? 'ltr'}
        className="inline-block min-w-[10.5rem] sm:min-w-[13rem] max-w-full cursor-default select-none outline-none focus-visible:outline-1 focus-visible:outline-[#e8e2d5]/25 focus-visible:outline-offset-8 py-2 -my-2"
      >
        <span
          key={variantIdx === null ? 'zh-origin' : `tr-${variantIdx}`}
          style={{
            textShadow:
              variantIdx === null
                ? '0 0 18px rgba(232, 226, 213, 0.14)'
                : `0 0 16px ${active.inkHex}38`,
          }}
          className={`inline-block font-normal leading-snug break-words ${active.fontClass} ${active.inkClass} ${active.sizeClass} ${
            variantIdx === null ? 'opacity-92' : 'title-morph-in'
          }`}
        >
          {active.text}
        </span>
      </h1>
    </header>
  );
};
