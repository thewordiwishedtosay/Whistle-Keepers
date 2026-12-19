import React, { useEffect, useRef, useState } from 'react';
import { ARTICLE_DATA, LANGUAGE_MAP, LanguageKey } from '../data/articleData';

interface TranslationIndexModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ArchiveEntry {
  id: string;
  labelZh: string;
  labelEn: string;
  articleTitle: string;
  dataKey: LanguageKey;
  url?: string;
  inkClass: string;
  delayMs: number;
}

/**
 * Upper constellation (11 items) gently fading in above the epigraph
 */
const UPPER_ENTRIES: readonly ArchiveEntry[] = [
  {
    id: 'original',
    labelZh: '中文原文',
    labelEn: 'Original Chinese',
    articleTitle: '发哨子的人',
    dataKey: 'zh',
    inkClass: 'ink-ivory',
    delayMs: 1120,
  },
  {
    id: 'en',
    labelZh: '英语',
    labelEn: 'English',
    articleTitle: 'The Whistle-Giver',
    dataKey: 'en',
    inkClass: 'ink-moonlight',
    delayMs: 1220,
  },
  {
    id: 'es',
    labelZh: '西班牙语',
    labelEn: 'Spanish',
    articleTitle: 'Quien entregó los silbatos',
    dataKey: 'es',
    inkClass: 'ink-moonlight',
    delayMs: 1320,
  },
  {
    id: 'lzh',
    labelZh: '文言文',
    labelEn: 'Classical Chinese',
    articleTitle: '发叫子者',
    dataKey: 'lzh',
    url: 'https://mp.weixin.qq.com/s/KZ2CvKa6Vlb5jcx08TkYyA',
    inkClass: 'ink-ochre',
    delayMs: 1420,
  },
  {
    id: 'zigong',
    labelZh: '自贡话',
    labelEn: 'Zigong Dialect',
    articleTitle: '发哨哨儿嘞人',
    dataKey: 'zigong',
    url: 'https://mp.weixin.qq.com/s/rFKU7IRmZuEsxoRtIKA_ig',
    inkClass: 'ink-sage',
    delayMs: 1520,
  },
  {
    id: 'wuu',
    labelZh: '吴侬软语',
    labelEn: 'Shanghainese',
    articleTitle: '发扫子咯宁',
    dataKey: 'shanghainese',
    url: 'https://mp.weixin.qq.com/s/B1dp8-MTQxNntKDaH2P8jA',
    inkClass: 'ink-moonlight',
    delayMs: 1620,
  },
  {
    id: 'cantonese',
    labelZh: '粤语',
    labelEn: 'Cantonese',
    articleTitle: '發銀雞嘅人',
    dataKey: 'cantonese',
    url: 'https://mp.weixin.qq.com/s/dQUyDsiF9DCKM9v_PhQL-A',
    inkClass: 'ink-cinnabar',
    delayMs: 1720,
  },
  {
    id: 'agewen',
    labelZh: '阿格文语',
    labelEn: 'Agewen Dialect',
    articleTitle: '发叫居居嘞人',
    dataKey: 'agewen',
    url: 'https://mp.weixin.qq.com/s/fOHzJFWaOixrWt-GJgqfOQ',
    inkClass: 'ink-ochre',
    delayMs: 1820,
  },
  {
    id: 'hokkien',
    labelZh: '闽南语',
    labelEn: 'Hokkien',
    articleTitle: '予人哨仔的人',
    dataKey: 'hokkien',
    url: 'https://mp.weixin.qq.com/s/StVbaLZnEfXgbJxNEXwivg',
    inkClass: 'ink-ochre',
    delayMs: 1920,
  },
  {
    id: 'esperanto',
    labelZh: '世界语',
    labelEn: 'Esperanto',
    articleTitle: 'La Fajfilo-Donanto',
    dataKey: 'esperanto',
    url: 'https://mp.weixin.qq.com/s/StVbaLZnEfXgbJxNEXwivg',
    inkClass: 'ink-sage',
    delayMs: 2020,
  },
  {
    id: 'runes',
    labelZh: '卢恩符文',
    labelEn: 'Runes',
    articleTitle: 'ᚦᛖ ᚹᚺᛁᛋᛏᛚᛖ ᚷᛁᚹᛖᚱ',
    dataKey: 'runes',
    url: 'https://mp.weixin.qq.com/s/btggViqKseGijZkyO2Yeaw',
    inkClass: 'ink-phosphor',
    delayMs: 2120,
  },
];

/**
 * Lower constellation (12 items) gently fading in below the epigraph
 */
const LOWER_ENTRIES: readonly ArchiveEntry[] = [
  {
    id: 'ko',
    labelZh: '韩语',
    labelEn: 'Korean',
    articleTitle: '호루라기를 나눠준 사람',
    dataKey: 'ko',
    url: 'https://mp.weixin.qq.com/s/NX3fUU6YnRNWmmNrVbG9OA',
    inkClass: 'ink-sage',
    delayMs: 1180,
  },
  {
    id: 'de',
    labelZh: '德语',
    labelEn: 'German',
    articleTitle: 'Die Pfeiferin',
    dataKey: 'de',
    url: 'https://mp.weixin.qq.com/s/orstnY5auxjghq83CWVPyw',
    inkClass: 'ink-moonlight',
    delayMs: 1280,
  },
  {
    id: 'braille',
    labelZh: '盲文',
    labelEn: 'Chinese Braille',
    articleTitle: '⠋⠔⠁⠱⠖⠆⠵⠄⠙⠢⠚⠴⠂',
    dataKey: 'braille',
    url: 'https://mp.weixin.qq.com/s/LYaXJoPfA-RPCpB8cuQWwg',
    inkClass: 'ink-phosphor',
    delayMs: 1380,
  },
  {
    id: 'sanskrit',
    labelZh: '梵语',
    labelEn: 'Sanskrit Cipher',
    articleTitle: 'वेणुदाता',
    dataKey: 'buddhist',
    url: 'https://mp.weixin.qq.com/s/NqPrIBkBtCy4r4nE_SPEyg',
    inkClass: 'ink-ochre',
    delayMs: 1480,
  },
  {
    id: 'hebrew',
    labelZh: '希伯来语',
    labelEn: 'Hebrew',
    articleTitle: 'נֹתֵן הַמַּשְׁרוֹקִית',
    dataKey: 'hebrew',
    url: 'https://mp.weixin.qq.com/s/mr3Ye5TF7IgWK7R-HCkzmQ',
    inkClass: 'ink-moonlight',
    delayMs: 1580,
  },
  {
    id: 'vi',
    labelZh: '越南语',
    labelEn: 'Vietnamese',
    articleTitle: 'Người phát còi',
    dataKey: 'vi',
    url: 'https://mp.weixin.qq.com/s/ig7qoAzpTsTP7PnaTndJqg',
    inkClass: 'ink-sage',
    delayMs: 1680,
  },
  {
    id: 'klingon',
    labelZh: '克林贡语',
    labelEn: 'Klingon',
    articleTitle: "wab nobwI'",
    dataKey: 'klingon',
    url: 'https://mp.weixin.qq.com/s/-2fXm_BMDR3GsUr5-eFPKg',
    inkClass: 'ink-cinnabar',
    delayMs: 1780,
  },
  {
    id: 'emoji',
    labelZh: '绘文字',
    labelEn: 'Emoji',
    articleTitle: '🗣️📣➡️👥🚫🤐',
    dataKey: 'emoji',
    url: 'https://mp.weixin.qq.com/s/npK83VXovw_726D9VjRZSA',
    inkClass: 'ink-ochre',
    delayMs: 1880,
  },
  {
    id: 'martian',
    labelZh: '火星文',
    labelEn: 'Martian Script',
    articleTitle: 'づ發哨孒の朲※',
    dataKey: 'martian',
    url: 'https://mp.weixin.qq.com/s/Is_BhTKYmtA9yaiwtCvZmQ',
    inkClass: 'ink-cinnabar',
    delayMs: 1980,
  },
  {
    id: 'base64',
    labelZh: 'Base64 编码',
    labelEn: 'Base64',
    articleTitle: '5Y+R5Zeo5a2Q55qE5Lq6',
    dataKey: 'base64',
    url: 'https://mp.weixin.qq.com/s/55R0tRlMMHr0NEeQWPZ_RA',
    inkClass: 'ink-phosphor',
    delayMs: 2080,
  },
  {
    id: 'hex',
    labelZh: '16进制',
    labelEn: 'Hexadecimal',
    articleTitle: 'E58F91 E593A8 E5AD90 E79A84 E4BABA',
    dataKey: 'hex',
    url: 'https://mp.weixin.qq.com/s/cstlXiNuqctVjTY9TKXf-g',
    inkClass: 'ink-ash',
    delayMs: 2180,
  },
  {
    id: 'morse',
    labelZh: '摩斯密码',
    labelEn: 'Morse Code',
    articleTitle: '..-. .- / ... .... .- --- / --.. .. / -.. . / .-. . -.',
    dataKey: 'morse',
    url: 'https://mp.weixin.qq.com/s/cstlXiNuqctVjTY9TKXf-g',
    inkClass: 'ink-ash',
    delayMs: 2280,
  },
];

export const TranslationIndexModal: React.FC<TranslationIndexModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedEntry, setSelectedEntry] = useState<ArchiveEntry | null>(null);
  // Only animate the epigraph & surrounding language reveal when opening Archive fresh, never when returning from an article
  const [shouldAnimateArchive, setShouldAnimateArchive] = useState<boolean>(true);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSelectedEntry(null);
      setShouldAnimateArchive(true);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedEntry) {
          setSelectedEntry(null);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, selectedEntry]);

  useEffect(() => {
    overlayRef.current?.scrollTo({ top: 0 });
  }, [selectedEntry]);

  if (!isOpen) return null;

  const handleOpenEntry = (entry: ArchiveEntry) => {
    setShouldAnimateArchive(false);
    setSelectedEntry(entry);
  };

  const renderEntry = (entry: ArchiveEntry) => (
    <span
      key={entry.id}
      style={shouldAnimateArchive ? { animationDelay: `${entry.delayMs}ms` } : undefined}
      className={`${shouldAnimateArchive ? 'archive-lang-fade ' : ''}inline-block`}
    >
      <button
        type="button"
        onClick={() => handleOpenEntry(entry)}
        className={`group inline-flex flex-col items-center ${entry.inkClass} opacity-75 hover:opacity-100 transition-opacity duration-300 cursor-pointer whitespace-nowrap py-1.5 px-1.5 focus-visible:outline-1 focus-visible:outline-[#e8e2d5]/40 focus-visible:outline-offset-4`}
      >
        <span className="font-manuscript-cjk text-[15px] sm:text-[16px] tracking-[0.1em] group-hover:underline underline-offset-[5px] decoration-current/45">
          {entry.labelZh}
        </span>
        <span className="font-manuscript-latin italic text-[13px] sm:text-[14px] tracking-[0.02em] opacity-85 group-hover:opacity-100 mt-1">
          {entry.labelEn}
        </span>
      </button>
    </span>
  );

  const selectedRegister = selectedEntry ? LANGUAGE_MAP[selectedEntry.dataKey] : null;
  const isCompactCipher =
    selectedRegister?.key === 'base64' ||
    selectedRegister?.key === 'hex' ||
    selectedRegister?.key === 'morse';

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 bg-black overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="译文档案 · Translation Archive"
    >
      {/* Minimal Top-Left Return (when reading a selected version) */}
      {selectedEntry && (
        <button
          type="button"
          onClick={() => setSelectedEntry(null)}
          className="fixed top-6 left-6 sm:top-8 sm:left-10 z-50 inline-flex items-baseline gap-2 text-[#e8e2d5]/55 hover:text-[#e8e2d5] transition-colors duration-300 cursor-pointer whitespace-nowrap py-2 focus-visible:outline-1 focus-visible:outline-[#e8e2d5]/40 focus-visible:outline-offset-6"
        >
          <span className="font-manuscript-cjk text-[13px] tracking-[0.14em]">
            ← 返回
          </span>
          <span aria-hidden="true" className="text-[#e8e2d5]/25 text-[11px]">
            ·
          </span>
          <span className="font-manuscript-latin italic text-[12.5px] tracking-[0.03em]">
            Back
          </span>
        </button>
      )}

      {/* Minimal Top-Right Close */}
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭译文档案 — Close Translation Archive"
        className="fixed top-6 right-6 sm:top-8 sm:right-10 z-50 inline-flex items-baseline gap-2 text-[#e8e2d5]/55 hover:text-[#e8e2d5] transition-colors duration-300 cursor-pointer whitespace-nowrap py-2 focus-visible:outline-1 focus-visible:outline-[#e8e2d5]/40 focus-visible:outline-offset-6"
      >
        <span className="font-manuscript-cjk text-[13px] tracking-[0.16em]">
          关闭
        </span>
        <span aria-hidden="true" className="text-[#e8e2d5]/25 text-[11px]">
          ·
        </span>
        <span className="font-manuscript-latin italic text-[12.5px] tracking-[0.03em]">
          Close
        </span>
      </button>

      {selectedEntry && selectedRegister ? (
        /* Single-Language Full-Text View (zero intro, zero comparison; shows original link right above text) */
        <article className="w-full max-w-[680px] mx-auto px-6 sm:px-10 pt-24 sm:pt-32 pb-32">
          <header className="mb-12 sm:mb-14 space-y-4">
            <div className="flex flex-wrap items-baseline gap-2.5 text-[#e8e2d5]/62">
              <span className="font-manuscript-cjk text-[14px] tracking-[0.14em]">
                {selectedEntry.labelZh}
              </span>
              <span aria-hidden="true" className="text-[#e8e2d5]/25 text-[11px]">
                ·
              </span>
              <span className="font-manuscript-latin italic text-[14px] tracking-[0.02em]">
                {selectedEntry.labelEn}
              </span>
            </div>

            <h1
              lang={selectedRegister.langAttr}
              dir={selectedRegister.dir ?? 'ltr'}
              className={`${selectedRegister.fontClass} ${selectedEntry.inkClass} text-[1.75rem] sm:text-[2.15rem] font-normal leading-snug tracking-[0.06em] break-words ${
                selectedRegister.dir === 'rtl' ? 'text-right' : 'text-left'
              }`}
            >
              {selectedEntry.articleTitle}
            </h1>

            {selectedEntry.url && (
              <p className="font-archival-mono text-[11.5px] sm:text-[12px] text-[#e8e2d5]/58 leading-relaxed pt-2 break-all">
                <span>Original Link / 原文链接：</span>
                <a
                  href={selectedEntry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#e8e2d5]/82 hover:text-[#e8e2d5] underline underline-offset-4 decoration-[#e8e2d5]/28 hover:decoration-[#e8e2d5]/75 transition-colors"
                >
                  {selectedEntry.url}
                </a>
              </p>
            )}
          </header>

          {selectedEntry.dataKey === 'en' && (
            <div className="mb-12 sm:mb-14 space-y-6 pb-10 border-b border-[#e8e2d5]/12">
              <div className="space-y-5 font-manuscript-latin ink-moonlight opacity-72 text-[0.98rem] sm:text-[1.03rem] leading-[1.95]">
                <p lang="en">
                  On December 30, 2019, Ai Fen received a virus test report for a patient with pneumonia of unknown cause. She circled the words “SARS coronavirus” in red. When a former college student, who was also a doctor, asked her about it, she took a photo of the report and sent it to them. That evening, the report spread among the Wuhan medical community. The eight doctors later disciplined by the police were among those who passed it on.
                </p>
                <p lang="en">
                  This brought trouble for Ai Fen. As the source of the transmission, she was called in for a meeting with the hospital’s Discipline Inspection Commission and given what was described as “an unprecedentedly severe reprimand”, accused of spreading rumors as a medical professional.
                </p>
                <p lang="en">
                  Some earlier reports described Ai Fen as “another disciplined female doctor coming to light”, while others called her a “whistleblower.” Ai Fen corrected them, saying she wasn’t a whistleblower but the “one who handed out the whistles.”
                </p>
                <p lang="en" className="opacity-85 pt-1">
                  This is the second article in <em>Renwu</em> (People) magazine’s March cover story, “Doctors of Wuhan.”
                </p>
              </div>

              <div className="pt-2 space-y-1.5 font-manuscript-latin text-[0.92rem] tracking-[0.02em] ink-moonlight opacity-55">
                <p>By Gong Jingqi</p>
                <p>Edited by Jin Chi</p>
                <p>Photography by Yin Xiyuan</p>
              </div>
            </div>
          )}

          {selectedEntry.dataKey === 'zh' && (
            <div className="mb-12 sm:mb-14 space-y-6 pb-10 border-b border-[#e8e2d5]/12">
              <div className="space-y-5 font-manuscript-cjk text-[#e8e2d5]/72 text-[0.98rem] sm:text-[1.03rem] leading-[2.02]">
                <p lang="zh-Hans">
                  2019年12月30日，艾芬曾拿到过一份不明肺炎病人的病毒检测报告，她用红色圈出「SARS冠状病毒」字样，当大学同学问起时，她将这份报告拍下来传给了这位同是医生的同学。当晚，这份报告传遍了武汉的医生圈，转发这份报告的人就包括那8位被警方训诫的医生。
                </p>
                <p lang="zh-Hans">
                  这给艾芬带来了麻烦，作为传播的源头，她被医院纪委约谈，遭受了「前所未有的、严厉的斥责」，称她是作为专业人士在造谣。
                </p>
                <p lang="zh-Hans">
                  此前的一些报道，艾芬被称为「又一个被训诫的女医生浮出水面」，也有人将她称为「吹哨人」，艾芬纠正了这个说法，她说自己不是吹哨人，是那个「发哨子的人」。
                </p>
                <p lang="zh-Hans" className="text-[#e8e2d5]/62 pt-1">
                  这是《人物》3月刊封面《武汉医生》的第二篇报道。
                </p>
              </div>

              <div className="pt-2 space-y-1.5 font-manuscript-cjk text-[0.9rem] tracking-[0.08em] text-[#e8e2d5]/55">
                <p>文|龚菁琦</p>
                <p>编辑|金石</p>
                <p>摄影|尹夕远</p>
              </div>

              <figure className="pt-4">
                <img
                  src="/assets/aistudio/20200310121741724_c1f29d33.jpg"
                  alt="艾芬身穿防护服、佩戴口罩坐在办公室中"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block bg-[#0c0c0d]"
                />
              </figure>
            </div>
          )}

          <div className="space-y-7 sm:space-y-8">
            {ARTICLE_DATA.map((para) => {
              const content = para.variants[selectedEntry.dataKey];
              const textClass = `${selectedRegister.fontClass} ${selectedRegister.inkClass} ${
                selectedRegister.breakAll ? 'break-all' : 'break-words'
              } ${selectedRegister.dir === 'rtl' ? 'text-right' : 'text-left'}`;
              const isZh = selectedEntry.dataKey === 'zh';

              return (
                <React.Fragment key={para.id}>
                  {para.isHeading ? (
                    <h2
                      lang={selectedRegister.langAttr}
                      dir={selectedRegister.dir ?? 'ltr'}
                      className={`${textClass} opacity-92 ${
                        isCompactCipher
                          ? 'text-[0.95rem] sm:text-[1.02rem] leading-[1.85]'
                          : 'text-[1.35rem] sm:text-[1.6rem] leading-[1.55] tracking-[0.04em]'
                      } font-normal pt-10 sm:pt-12 pb-1`}
                    >
                      {content}
                    </h2>
                  ) : (
                    <p
                      lang={selectedRegister.langAttr}
                      dir={selectedRegister.dir ?? 'ltr'}
                      className={`${textClass} opacity-84 ${
                        isCompactCipher
                          ? 'text-[0.84rem] sm:text-[0.9rem] leading-[1.95]'
                          : 'text-[1.04rem] sm:text-[1.12rem] leading-[2.08]'
                      }`}
                    >
                      {selectedEntry.dataKey === 'en'
                        ? content
                            .split(/(Renwu|Pseudomonas aeruginosa|gaokao)/g)
                            .map((part, idx) =>
                              part === 'Renwu' ||
                              part === 'Pseudomonas aeruginosa' ||
                              part === 'gaokao' ? (
                                <em key={idx}>{part}</em>
                              ) : (
                                part
                              )
                            )
                        : content}
                    </p>
                  )}

                  {isZh && para.id === 8 && (
                    <figure className="py-5 sm:py-7 flex flex-col items-center">
                      <img
                        src="/assets/aistudio/20200310121853379_e52e9c4a.jpg"
                        alt="身穿防护服站在急诊抢救室内的艾芬"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full max-w-[460px] h-auto block bg-[#0c0c0d]"
                      />
                      <figcaption className="mt-3 font-manuscript-cjk text-[13px] tracking-[0.16em] text-[#e8e2d5]/52">
                        艾芬
                      </figcaption>
                    </figure>
                  )}

                  {isZh && para.id === 23 && (
                    <div className="py-5 sm:py-7 space-y-8 flex flex-col items-center">
                      <figure className="w-full flex justify-center">
                        <img
                          src="/assets/aistudio/20200310122053535_dca20a23.jpg"
                          alt="身穿白大褂站在医院走廊中的艾芬"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full max-w-[460px] h-auto block bg-[#0c0c0d]"
                        />
                      </figure>
                      <figure className="w-full">
                        <img
                          src="/assets/aistudio/20200310122132145_16c627c9.jpg"
                          alt="艾芬在镜前穿戴防护服"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto block bg-[#0c0c0d]"
                        />
                      </figure>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </article>
      ) : (
        /* Ultra-Minimalist Epigraph & Bilingual Language Constellation */
        <div className="min-h-screen w-full flex flex-col items-center justify-center px-6 sm:px-12 py-24">
          <div className="w-full max-w-[58rem] flex flex-col items-center text-center">
            {/* Upper language constellation */}
            <nav
              aria-label="原文与方言译本"
              className="w-full flex flex-wrap items-center justify-center gap-x-7 sm:gap-x-9 gap-y-5 mb-14 sm:mb-16"
            >
              {UPPER_ENTRIES.map(renderEntry)}
            </nav>

            {/* The Single Epigraph — Animates only on fresh Archive open */}
            <blockquote className="max-w-[38rem] space-y-5 sm:space-y-6 my-2">
              <p
                lang="zh-Hans"
                className={`${
                  shouldAnimateArchive ? 'archive-quote-reveal ' : ''
                }font-manuscript-cjk text-[#e8e2d5]/92 text-[1.16rem] sm:text-[1.4rem] leading-[2.05] tracking-[0.04em] text-balance`}
              >
                「我做错什么了？我做了一个医生、一个人正常应该做的事情，换作是任何人我觉得都会这么做。」
              </p>
              <p
                lang="en"
                style={shouldAnimateArchive ? { animationDelay: '480ms' } : undefined}
                className={`${
                  shouldAnimateArchive ? 'archive-quote-reveal ' : ''
                }font-manuscript-latin italic text-[#e8e2d5]/62 text-[0.98rem] sm:text-[1.08rem] leading-[1.85] tracking-[0.01em] text-balance`}
              >
                “What did I do wrong? I did what any doctor, any person would normally do. I think anyone else in my shoes would have done the same.”
              </p>
            </blockquote>

            {/* Lower language constellation */}
            <nav
              aria-label="国际语种与密文译本"
              className="w-full flex flex-wrap items-center justify-center gap-x-7 sm:gap-x-9 gap-y-5 mt-14 sm:mt-16"
            >
              {LOWER_ENTRIES.map(renderEntry)}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
};
