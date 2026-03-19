import React, { useEffect, useRef, useState } from 'react';

interface CultivationEndingProps {
  onClose: () => void;
}

type EndingStage = 'INTRO' | 'SONG' | 'EPILOGUE';
const INTRO_DURATION_SECONDS = 5;

const SCHOOL_SONG_LYRICS = `词曲佚名
葑溪之西，胥江之东，广厦万间崇。
恁栏四望，虎醪金鸡，一例眼球笼。
皇皇母校，共被光荣，羡我羽毛丰。
同门兄弟，暮云春树，记取古吴东。
天涯昆弟，一旦相逢，话旧故乡同。
相期努力，敬教劝学，分校遍西东。
东吴东吴，人中鸾凤，世界同推重。
山负海涵，春华秋实，声教暨寰中。`;

const SUDA_LANDMARK_CREDITS = `【东吴门】
始建于1900年，中西合璧的牌楼见证了百廿风雨。正面“东吴大学”集翁同龢颜体，背面“养天地正气，法古今完人”由首任华人校长杨永清题写。三个拱门如画框，将钟楼、精正楼尽收眼底。

【钟楼·林堂】
1903年落成，为纪念创办人林乐知而命名。英国设计师操刀，红砖青石，罗马柱廊。1934年校友陈霆锐捐赠四面钟，铸“自强不息”等十六字励志箴言，至今钟声每日准时回响。

【精正楼·孙堂】
1911年建成，为纪念首任校长孙乐文而命名。哥特复兴式风格，尖券门廊，石雕花饰精美绝伦。夏日藤蔓爬满红墙，如美国常春藤盟校风韵，现为数学科学学院教学楼。

【文星阁·方塔】
始建于明嘉靖年间，通高28米，四角攒尖如鸟翼舒展。周边为长洲县学所在，明清两代走出九位状元、三百余名进士，被誉为“苏州文脉”。阁前桂香殿现为长洲县学博物馆。

【红楼】
1903年建成，原景海女子师范学校旧址。门楣镌刻“THE LAURA HAYGOOD MEMORIAL”纪念海淑德。从这里走出吴贻芳、赵萝蕤、王淑贞、赵寄石等杰出女性，书写近代女子教育的华章。

【银杏路】
秋日金黄铺地，是苏大最浪漫的所在。百年银杏树下，一代代学子读书、漫步、寄梦。叶落无声，岁月有痕。

【北校门】
现代苏大的主入口，迎送八方学子。门内方塔巍然，门外车水马龙，新与旧在此交汇，延续着百廿文脉。

【维格堂】
位于钟楼西侧，与精正楼、子实堂等共同构成东吴大学旧址建筑群。青砖红瓦，古朴庄重，现为苏州大学重要教学场所。

【子实堂】
1930年落成，为纪念东吴大学最初创办人曹子实而命名。红砖白缝，色彩明快，曾是学生宿舍，现为教学办公楼。

【维正楼·葛堂】
1924年建成，为纪念东吴大学第二任美籍校长葛赉恩之父而命名。东吴大学第一幢钢筋混凝土建筑，现为护理学院教学楼。

【司马德体育馆·博物馆】
建于1934年，为纪念美籍教师司马德倡导体育教学而建。入口上方有孔祥熙题“体育馆”三字。现为苏州大学博物馆，馆藏五千余件文物，见证东吴百年。

【春晖、夏润、秋韵、冬瑞楼】
四幢欧式小别墅，建于上世纪二三十年代，最初为教师住宅。2000年百年校庆时征集命名，现为外国语学院和东吴书画院所在地。

【日新楼、月异楼】
位于东吴门西侧，两幢西式别墅小楼相对而立，名取自《大学》“苟日新，日日新，又日新”，寓意学子日日精进。

【尊师轩】
东临苏大内河，西倚古城墙遗址，飞檐翘角，临水而筑。与九曲桥相映成趣，是师生读书休憩的雅静之所。

【东吴桥】
建于百年校庆期间，东西跨苏大内河与外城河，桥形似“100”，以此纪念苏大百年。是我国高校最长的校内大桥之一，雅称“文化桥”。

【情人坡】
绿草如茵，生机盎然。学子们在此读书、闲谈、欢笑，坡上每一寸青草都见证着青春的故事。

【图书馆】
知识的殿堂，智慧的灯塔。本部图书馆与敬文图书馆，珍藏典籍无数，陪伴一代代学子挑灯夜读。

【大草坪】
钟楼南面，数千平方米的草坪如绿色绒毯。毕业季时，学子们以钟楼为背景，将青春定格于此。

【校友林】
银杏、榉树参天而立，由校友以班级或个人名义捐赠种植。思忆母校，铭志于树，寄情育人。

【沁心亭】
小巧玲珑的亭阁，隐于绿树浓荫之间。可听风、可观雨、可读书、可静思。

【樱花林】
1994年由陈克潜校长伉俪捐种。每年春日，樱花烂漫，如云似霞，是校园最温柔的风景。

【九曲桥】
蜿蜒于苏大内河之上，桥下碧波荡漾，岸边垂柳依依。一步一景，曲径通幽。`;

type LandmarkCredit = {
  title: string;
  description: string;
  images: string[];
};

const LANDMARK_IMAGE_MAP: Record<string, string[]> = {
  '东吴门': ['东吴门1.png', '东吴门2.png', '东吴门3.png'],
  '钟楼·林堂': ['钟楼1.png', '钟楼2.png', '钟楼3.png'],
  '精正楼·孙堂': ['精正楼1.png', '精正楼2.png', '精正楼3.png'],
  '文星阁·方塔': ['文星阁1.png', '文星阁2.png', '文星阁3.png'],
  '红楼': ['红楼1.png', '红楼2.png', '红楼3.png'],
  '银杏路': ['银杏路1.png', '银杏路2.png', '银杏路3.png'],
  '北校门': ['北校门1.png', '北校门2.png'],
  '维格堂': ['维格堂1.png', '维格堂2.png', '维格堂3.png'],
  '子实堂': ['子实堂1.png', '子实堂2.png', '子实堂3.png'],
  '维正楼·葛堂': ['维正楼1.png', '维正楼2.png', '维正楼3.png'],
  '司马德体育馆·博物馆': ['司马德体育馆1.png', '司马德体育馆2.png', '司马德体育馆3.png'],
  '春晖、夏润、秋韵、冬瑞楼': ['春晖楼.png', '夏润楼.png', '秋韵楼.png', '冬瑞楼.png'],
  '日新楼、月异楼': ['日新楼.png', '月异楼.png'],
  '尊师轩': ['尊师轩1.png', '尊师轩2.png', '尊师轩3.png'],
  '东吴桥': ['东吴桥1.png', '东吴桥2.png', '东吴桥3.png'],
  '情人坡': ['情人坡1.png', '情人坡2.png', '情人坡3.png'],
  '图书馆': ['图书馆1.png', '图书馆2.png'],
  '大草坪': ['大草坪.png', '大草坪2.png'],
  '校友林': [],
  '沁心亭': ['沁心亭1.png'],
  '樱花林': ['樱花林1.png', '樱花林2.png', '樱花林3.png'],
  '九曲桥': ['九曲桥1.png', '九曲桥2.png'],
};

const CREDIT_IMAGE_BASE_PATH = '/picture/others/CultivationEnding';
const buildCreditImageSrc = (filename: string): string =>
  `${CREDIT_IMAGE_BASE_PATH}/${encodeURIComponent(filename)}`;

const LANDMARK_CREDITS: LandmarkCredit[] = SUDA_LANDMARK_CREDITS.trim()
  .split('\n\n')
  .map((block) => {
    const [rawTitle, ...lines] = block.split('\n');
    const title = rawTitle.replace(/^【(.*)】$/, '$1').trim();
    return {
      title,
      description: lines.join('\n').trim(),
      images: LANDMARK_IMAGE_MAP[title] ?? [],
    };
  });

const CultivationEnding: React.FC<CultivationEndingProps> = ({ onClose }) => {
  const [stage, setStage] = useState<EndingStage>('INTRO');
  const [songSession, setSongSession] = useState(0);
  const [isIntroFading, setIsIntroFading] = useState(false);
  const [introCountdown, setIntroCountdown] = useState(INTRO_DURATION_SECONDS);
  const [contentHeight, setContentHeight] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);

  const creditsContainerRef = useRef<HTMLDivElement>(null);
  const creditsContentRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (stage !== 'INTRO') return;

    setIsIntroFading(false);
    setIntroCountdown(INTRO_DURATION_SECONDS);
    const fadeTimer = window.setTimeout(() => setIsIntroFading(true), 4000);
    const countdownTimer = window.setInterval(() => {
      setIntroCountdown((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          window.clearInterval(countdownTimer);
          setSongSession((session) => session + 1);
          setStage('SONG');
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearInterval(countdownTimer);
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== 'SONG') return;
    const container = creditsContainerRef.current;
    const content = creditsContentRef.current;
    if (!container || !content) return;

    const updateHeights = () => {
      setContainerHeight(container.clientHeight);
      setContentHeight(content.scrollHeight);
    };

    updateHeights();

    if (typeof ResizeObserver === 'undefined') return;
    const resizeObserver = new ResizeObserver(updateHeights);
    resizeObserver.observe(container);
    resizeObserver.observe(content);

    return () => {
      resizeObserver.disconnect();
    };
  }, [stage, songSession]);

  useEffect(() => {
    if (stage !== 'SONG' || !videoRef.current) return;
    const video = videoRef.current;

    const handleLoadedMetadata = () => {
      setVideoDuration(video.duration || 0);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    if (video.readyState >= 1) handleLoadedMetadata();

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [stage, songSession]);

  useEffect(() => {
    if (stage !== 'SONG' || !videoRef.current) return;
    const video = videoRef.current;

    const updateScrollPosition = () => {
      const content = creditsContentRef.current;
      const container = creditsContainerRef.current;
      if (!content || !container) return;
      if (!videoDuration || !contentHeight || !containerHeight) return;

      const progress = Math.min(video.currentTime / videoDuration, 1);
      const distance = contentHeight + containerHeight;
      const offset = containerHeight - progress * distance;
      content.style.transform = `translateY(${offset}px)`;
    };

    const startAnimation = () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      const tick = () => {
        updateScrollPosition();
        animationFrameRef.current = requestAnimationFrame(tick);
      };
      animationFrameRef.current = requestAnimationFrame(tick);
    };

    const stopAnimation = () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };

    const handleEnded = () => {
      stopAnimation();
      setStage('EPILOGUE');
    };

    video.addEventListener('play', startAnimation);
    video.addEventListener('pause', stopAnimation);
    video.addEventListener('ended', handleEnded);

    if (!video.paused) {
      startAnimation();
    } else {
      updateScrollPosition();
    }

    return () => {
      video.removeEventListener('play', startAnimation);
      video.removeEventListener('pause', stopAnimation);
      video.removeEventListener('ended', handleEnded);
      stopAnimation();
    };
  }, [stage, songSession, videoDuration, contentHeight, containerHeight]);

  return (
    <div className="fixed inset-0 z-[500] bg-stone-950/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-fade-in">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center z-20"
      >
        <i className="fas fa-times"></i>
      </button>
      {stage === 'INTRO' && (
        <div
          className={`pointer-events-none absolute inset-0 bg-black transition-opacity duration-1000 z-30 ${
            isIntroFading ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {stage === 'INTRO' && (
        <div className="relative overflow-hidden w-full max-w-4xl rounded-[2rem] border border-amber-50/60 bg-gradient-to-br from-[#f7f1e4] via-[#f4ecd9] to-[#efe5cf] p-1 shadow-[0_38px_95px_rgba(0,0,0,0.55)] intro-card-float">
          <div className="relative overflow-hidden rounded-[1.7rem] border border-amber-950/10 bg-[#fbf6ea]/95 px-6 py-6 md:px-12 md:py-8">
            <div className="pointer-events-none absolute -left-24 -top-24 h-56 w-56 rounded-full bg-amber-300/20 blur-3xl" />
            <div className="pointer-events-none absolute -right-20 -bottom-24 h-56 w-56 rounded-full bg-red-300/15 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 opacity-[0.08] intro-paper-grain" />

            <div className="relative z-10 mb-4 flex items-center justify-start gap-4">
              <span className="inline-flex items-center rounded-full border border-red-900/25 bg-red-50/60 px-4 py-1 text-[11px] font-bold tracking-[0.2em] text-red-900">
                文脉终章
              </span>
            </div>

            <div className="relative z-10 mx-auto max-w-3xl text-center">
              <h2 className="font-serif text-3xl font-black text-red-950 md:text-4xl">修行圆满 · 文脉永续</h2>
              <div className="mx-auto my-5 h-px w-40 bg-gradient-to-r from-transparent via-red-900/45 to-transparent" />
              <p className="text-stone-700 leading-[2.15] whitespace-pre-line text-center text-base md:text-[1.06rem]">
                你踏遍七处地标，集齐七十正气，修得一身文脉。
                东吴门的百年沧桑、钟楼的声声回响、银杏路的金黄落叶、精正楼的哥特尖券…… 每一处足迹，都化作你心中的一粒种子。
                {'\n\n'}
                翻开修行日记，那些与先贤对话、与历史擦肩的瞬间，已成永恒。
                而今，修行已满，文脉在胸。
              </p>
            </div>

            <div className="relative z-10 mt-5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-300/55">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-900 via-amber-700 to-amber-500 transition-all duration-1000"
                  style={{ width: `${((INTRO_DURATION_SECONDS - introCountdown) / INTRO_DURATION_SECONDS) * 100}%` }}
                />
              </div>
              <p className="mt-2 text-center text-xs font-semibold tracking-[0.12em] text-stone-500">
                即将进入校歌篇章
              </p>
            </div>
          </div>
        </div>
      )}

      {stage === 'SONG' && (
        <div className="relative w-full h-full rounded-3xl overflow-hidden border border-white/20">
          <video
            ref={videoRef}
            key={songSession}
            autoPlay
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          >
            <source src="picture/others/苏州大学校歌（青春版).mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/75 to-black/80"></div>

          <div className="relative z-10 h-full px-6 md:px-8 py-6 md:py-8">
            <div className="h-full grid grid-cols-1 lg:grid-cols-[2fr_auto_3fr] gap-6 lg:gap-8">
              <section className="flex items-center justify-center lg:justify-end">
                <div className="w-full max-w-xl text-center text-amber-50 space-y-4">
                  <h3 className="text-xl md:text-2xl font-black tracking-wider">东吴歌</h3>
                  <p className="text-sm md:text-base leading-loose whitespace-pre-line">{SCHOOL_SONG_LYRICS}</p>
                </div>
              </section>

              <div className="hidden lg:flex items-center justify-center">
                <div className="h-[84%] w-px bg-gradient-to-b from-transparent via-amber-200/85 to-transparent shadow-[0_0_14px_rgba(251,191,36,0.45)]" />
              </div>

              <section ref={creditsContainerRef} className="relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-black to-transparent z-10 pointer-events-none"></div>
                <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none"></div>
                <div
                  ref={creditsContentRef}
                  className="px-1 md:px-2 pb-20 will-change-transform"
                  style={{ transform: `translateY(${containerHeight}px)` }}
                >
                  <div className="space-y-10">
                    {LANDMARK_CREDITS.map((credit) => (
                      <article key={credit.title} className="space-y-4">
                        <h5 className="text-amber-100 text-base md:text-lg font-black tracking-wide">
                          {`【${credit.title}】`}
                        </h5>
                        <p className="credits-body text-amber-50/95 text-sm md:text-base leading-8 whitespace-pre-line">
                          {credit.description}
                        </p>
                        {credit.images.length > 0 && (
                          <div
                            className={`grid gap-3 ${
                              credit.images.length === 3 ? 'grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
                            }`}
                          >
                            {credit.images.map((imageName) => (
                              <figure
                                key={`${credit.title}-${imageName}`}
                                className="overflow-hidden rounded-lg border border-amber-100/20 bg-black/25"
                              >
                                <div className="relative w-full aspect-[3/2]">
                                  <img
                                    src={buildCreditImageSrc(imageName)}
                                    alt={`${credit.title}图片`}
                                    className="absolute inset-0 h-full w-full object-cover"
                                    loading="lazy"
                                    draggable={false}
                                  />
                                </div>
                              </figure>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>

          <button
            onClick={() => setStage('EPILOGUE')}
            className="absolute bottom-4 right-4 z-10 px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-black"
          >
            跳过校歌
          </button>
        </div>
      )}

      {stage === 'EPILOGUE' && (
        <div className="w-full max-w-3xl bg-[#fdf6e3] rounded-3xl border-4 border-white/80 shadow-[0_30px_80px_rgba(0,0,0,0.5)] p-6 md:p-10 space-y-6">
          <p className="text-lg md:text-2xl font-black text-red-950 text-center">
            “养天地正气，法古今完人。”
          </p>
          <p className="text-stone-700 leading-loose whitespace-pre-line text-center">
            {`这十个字，从东吴门背，到钟楼之巅，百年间激励了无数求索者。
今天，它也刻进了你的修行之路。
曲终人不散，文脉永流传。 愿你带着这份正气与记忆，继续前行。
再见，苏大学子。 再见，东吴文脉的传承者。`}
          </p>
          <div className="text-center text-red-900 font-black text-lg md:text-xl">
            恭喜你完成“文脉苏大”修行之旅
          </div>
          <button
            onClick={onClose}
            className="group relative mx-auto block w-auto min-w-[220px] overflow-hidden rounded-2xl px-10 py-3.5 font-black text-white shadow-[0_14px_28px_rgba(127,29,29,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_rgba(127,29,29,0.42)] active:translate-y-0"
          >
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#7f1d1d] via-[#9f1239] to-[#b91c1c]" />
            <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent opacity-80" />
            <span className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(circle_at_20%_30%,rgba(254,242,242,0.22),transparent_38%),radial-gradient(circle_at_80%_70%,rgba(253,224,71,0.14),transparent_42%)]" />
            <span className="relative z-10 tracking-widest">返回校园</span>
          </button>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.35s ease-out forwards;
        }

        @keyframes intro-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .intro-card-float {
          animation: intro-float 5s ease-in-out infinite;
        }

        .intro-paper-grain {
          background-image:
            radial-gradient(rgba(120, 53, 15, 0.26) 0.45px, transparent 0.45px),
            radial-gradient(rgba(127, 29, 29, 0.2) 0.4px, transparent 0.4px);
          background-position: 0 0, 12px 12px;
          background-size: 24px 24px;
        }

        .credits-body {
          text-align: justify;
          text-justify: inter-ideograph;
          text-align-last: left;
        }
      `}</style>
    </div>
  );
};

export default CultivationEnding;



