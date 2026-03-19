import React, { useState, useEffect, useRef } from 'react';
import { RoleType } from '../../types';

interface ClockTowerActionProps {
  role: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onPublicComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
  userNickname?: string;
}

type ExplorePointId = 'FOUNDATION' | 'BELL' | 'ARCHITECTURE' | 'TIME' | 'SOUND';

interface ExplorePoint {
  id: ExplorePointId;
  title: string;
  subtitle: string;
  icon: string;
  images: string[];
  content: string[];
}

// 图片和音频路径
const IMAGE_BASE = '/picture/others/zhonglou/';
const AUDIO_BASE = '/picture/others/zhonglou/';

const explorePoints: ExplorePoint[] = [
  {
    id: 'FOUNDATION',
    title: '初建',
    subtitle: '林乐知与林堂',
    icon: 'fa-helmet-safety',
    images: [
      `${IMAGE_BASE}林乐知头像.jpg`,
      `${IMAGE_BASE}1903年正在建设中的林堂.jpg`,
      `${IMAGE_BASE}1903年的钟楼.jpg`,
    ],
    content: [
      '1901年，东吴大学在天赐庄正式成立。两年后，一座宏伟的西式建筑拔地而起，1903年竣工，1905年投入使用。它被命名为“林堂”（Allen Hall），以纪念东吴大学最重要的创办人之一——林乐知（Young John Allen）。',
      '林乐知，美国监理会传教士，1860年来华，在中国生活47年。他创办《万国公报》，翻译西学著作，1882年在上海创办中西书院，后促成宫巷中西书院与博习书院合并，奠定东吴大学之基。1907年他在上海去世，被清政府授予五品顶戴。',
      '林堂建成时是苏州地区规模最大的西式建筑，最初作为图书馆、礼堂和教室使用。三层灰砖墙面，红色瓦楞铁皮屋顶，方形钟楼高耸，从此成为校园的核心。彼时钟楼尚未有钟，但“林堂”之名，已是第一声鸣响。'
    ]
  },
  {
    id: 'BELL',
    title: '钟魂',
    subtitle: '陈霆锐捐赠四面钟',
    icon: 'fa-bell',
    images: [
      `${IMAGE_BASE}陈霆锐头像.jpg`,
      `${IMAGE_BASE}如今钟楼时钟的四面表盘.png`,
      `${IMAGE_BASE}早期林堂钟楼的西北面观，可见北面一侧有钟表，其余面为花窗.png`,
    ],
    content: [
      '1934年，东吴大学收到一份特殊的礼物——1920级校友陈霆锐博士与夫人捐赠的一套四面报时钟，安装在林堂顶部。',
      '这套钟的独特之处在于：表盘上没有数字，而是铸有汉字。据时任校长杨永清记载，四面分别刻着十六字：\n北向：笃学力行\n东向：明德新民\n南向：自强不息\n西向：达才成德',
      '捐赠人陈霆锐，苏州吴县人，东吴大学法学院毕业，后获美国密歇根大学法学博士，曾任东吴大学比较法学教授、台湾东吴大学法学院首任院长。他将这十六字铸于钟上，让每一次抬首望钟的人，都能看见这些嘱托。',
      '如今，钟盘上的汉字大多已模糊或丢失。南向仅存一个“不”字残迹（“自强不息”之“不”），北向尚可辨“篤”字一角。它们是岁月侵蚀，还是曾遭人为损毁？至今仍是未解之谜。'
    ]
  },
  {
    id: 'ARCHITECTURE',
    title: '筑影',
    subtitle: '中西合璧的建筑艺术',
    icon: 'fa-ruler-combined',
    images: [
      `${IMAGE_BASE}钟楼的花窗.jpg`,
      `${IMAGE_BASE}钟楼的石窗.jpg`,
      `${IMAGE_BASE}钟楼上的雕花.jpg`,
      `${IMAGE_BASE}钟楼钢笔画.jpg`,
    ],
    content: [
      '林堂由英国设计师操刀，采用砖木混合结构，主体三层，局部六层（含钟楼），总高24米，建筑面积约3150平方米。平面呈“∏”形对称布局，北向伸出弧形两翼，南向面对中心草坪。',
      '建筑外立面以红砖与青砖混合砌筑，石灰砂浆勾凸圆缝，形成丰富的色彩肌理。北立面底层设有露天走廊，六根花岗石罗马式古典石柱支撑拱券，典雅庄重。南立面每层有阳台，西首二层有一处可容纳400人的小礼堂，内部按美国教堂风格装饰，玫瑰窗、花式窗棂精巧繁复。',
      '楼内设施当年堪称豪华：家具全部从美国进口，照明使用乙炔气灯，还安装了当时罕见的供水电动机和水泵。这些细节，见证了东吴大学在近代中国高等教育史上的特殊地位。'
    ]
  },
  {
    id: 'TIME',
    title: '拾光',
    subtitle: '从图书馆到行政楼',
    icon: 'fa-hourglass-half',
    images: [
      `${IMAGE_BASE}钟楼内部.jpg`,
      `${IMAGE_BASE}钟楼礼堂的内部装修.jpg`,
      `${IMAGE_BASE}钟楼的木窗户.jpg`,
    ],
    content: [
      '一百多年来，林堂的功能几经变迁。建校之初，它集图书馆、礼堂、教室于一体，是师生最常出入的地方。西首二层的小礼堂曾举办无数重要集会，南向草坪则成为学子读书休憩的乐园。',
      '1950年代后，随着校园扩展，林堂逐渐转为行政办公用房。但内部的木地板、老楼梯、供水电机等原始构件仍保存良好，仿佛凝固了时光。',
      '2023年，钟楼启动首次全面修缮，更换屋顶、加固结构、修复外立面，同年9月重新启用。如今，它作为苏州大学行政办公楼，继续见证着一代代学子的成长。'
    ]
  },
  {
    id: 'SOUND',
    title: '今声',
    subtitle: '百年文物与今日钟声',
    icon: 'fa-volume-high',
    images: [
      `${IMAGE_BASE}现代钟楼照片.jpg`,
      `${IMAGE_BASE}钟楼仰拍.jpg`,
    ],
    content: [
      '林堂不仅是一座建筑，更是一段活态的历史。它先后被列为：',
      '苏州市文物保护单位\n江苏省文物保护单位\n全国重点文物保护单位（2013年）\n第四批中国20世纪建筑遗产（2019年）',
      '虽然塔尖和部分烟囱早年损毁，但主体结构完好。2023年的修缮坚持“修旧如旧”，尽可能保留原始构件。',
      '如今，每天从早晨7点到晚上9点，钟声准时响起，提醒师生惜时奋进。这套1934年安装的四面钟，已经整整报时九十年。',
      '点击下方按钮，聆听今日钟楼的钟声——'
    ]
  }
];

const placeholderImage = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100%25\' height=\'100%25\' viewBox=\'0 0 100 100\'%3E%3Crect width=\'100\' height=\'100\' fill=\'%23f0f0f0\'/%3E%3Ctext x=\'10\' y=\'55\' font-family=\'Arial\' font-size=\'12\' fill=\'%23999\'%3E暂无图片%3C/text%3E%3C/svg%3E';

const ClockTowerAction: React.FC<ClockTowerActionProps> = ({
  onComplete,
  onCancel,
  onPublicComplete
}) => {
  const [exploredPoints, setExploredPoints] = useState<ExplorePointId[]>([]);
  const [activePoint, setActivePoint] = useState<ExplorePoint | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  
  // 奖励弹窗状态
  const [showReward, setShowReward] = useState(false);
  const [hasAutoTriggered, setHasAutoTriggered] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const detailScrollRef = useRef<HTMLDivElement>(null);

  const isAllExplored = exploredPoints.length === explorePoints.length;

  useEffect(() => {
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [activePoint]);

  // 集齐后自动弹出奖励界面
  useEffect(() => {
    if (isAllExplored && activePoint === null && !hasAutoTriggered) {
      const timer = setTimeout(() => {
        setShowReward(true);
        setHasAutoTriggered(true); // 标记已触发，防止重复触发
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAllExplored, activePoint, hasAutoTriggered]);

  const handlePointClick = (point: ExplorePoint) => {
    if (!exploredPoints.includes(point.id)) {
      setExploredPoints(prev => [...prev, point.id]);
    }
    setActivePoint(point);
  };

  const handleCloseDetail = () => {
    setActivePoint(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setAudioError(false);
    }
  };

  const handlePlayAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(`${AUDIO_BASE}天赐庄钟楼钟声.MP3`);
      audioRef.current.onended = () => setIsPlaying(false);
      audioRef.current.onerror = () => {
        setAudioError(true);
        setIsPlaying(false);
      };
    }
    if (isPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setAudioError(false);
    } else {
      audioRef.current.play().catch(() => {
        setAudioError(true);
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = placeholderImage;
  };

  // ==========================================
  // 核心修改：确认收下奖励并自动返回
  // ==========================================
  const handleRewardConfirm = () => {
    // 1. 如果还在放音乐，停止它
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    // 2. 调用 onComplete 向上层系统记录获得的道具
    onComplete('钟声记忆', '一枚仿古铜钟造型的书签，正面铸有“自强不息”四字（取自钟盘残字），背面刻着：“1934-2024，钟声九十年，依旧为你而鸣。”');
    // 3. 同时调用 onCancel() 强制关闭/卸载当前的钟楼探索界面
    onCancel();
  };

  // ==========================================
  // 各门类专属图文排版设计（统一为“东吴档案”复古馆藏风）
  // ==========================================
  const renderDetailContent = (point: ExplorePoint) => {
    switch (point.id) {
      case 'FOUNDATION':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row gap-6 items-center bg-[#F4F1E8] p-6 border border-[#E2D5C3] rounded-sm shadow-sm relative">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8B3A3A]/80 rounded-l-sm"></div>
              <div className="md:w-1/3 shrink-0 flex justify-center">
                <div className="relative w-32 h-32 md:w-36 md:h-36">
                  <div className="absolute inset-0 border border-[#8B3A3A] rounded-full translate-x-1.5 translate-y-1.5 opacity-30"></div>
                  <div className="border-[4px] border-white shadow-md bg-stone-100 rounded-full overflow-hidden w-full h-full relative z-10">
                    <img 
                      src={point.images[0]} 
                      alt="林乐知" 
                      className="w-full h-full object-cover object-top sepia-[.3] contrast-[0.95]" 
                      onError={handleImageError} 
                    />
                  </div>
                </div>
              </div>
              <div className="md:w-2/3 flex flex-col justify-center pl-2">
                <p className="text-[15px] italic text-stone-600 text-justify leading-relaxed">
                  {point.content[1]}
                </p>
                <div className="mt-4 text-right text-[11px] text-stone-500 tracking-widest uppercase font-medium">
                  — Allen Hall —
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center opacity-40">
               <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#8B3A3A] to-transparent"></div>
               <div className="w-2 h-2 rotate-45 bg-[#8B3A3A] mx-3"></div>
               <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#8B3A3A] to-transparent"></div>
            </div>

            <div className="relative pt-2">
               <div className="space-y-6 text-stone-700 leading-loose font-serif relative z-10 px-2 md:px-4 mb-8">
                <div className="absolute -top-6 -left-2 text-6xl text-[#DCD3C0] font-serif opacity-30 select-none z-0">"</div>
                <p className="first-letter:text-4xl first-letter:font-black first-letter:text-[#8B3A3A] first-letter:mr-2 first-letter:float-left first-letter:mt-1 first-letter:leading-none text-justify relative z-10">
                  {point.content[0]}
                </p>
                <p className="text-[15px] text-justify">{point.content[2]}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="relative bg-white p-3 pb-8 shadow-[0_6px_15px_rgba(0,0,0,0.05)] border border-[#EBE3D5] transform hover:-translate-y-1 transition-transform duration-300">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="h-48 overflow-hidden flex items-center justify-center bg-stone-100">
                     <img src={point.images[1]} alt="建设中" className="max-h-full max-w-full object-contain sepia-[.2]" onError={handleImageError} />
                  </div>
                  <div className="absolute bottom-2 left-0 w-full text-center text-[11px] text-stone-500 font-serif tracking-widest">1903年 建设中的林堂</div>
                </div>
                
                <div className="relative bg-white p-3 pb-8 shadow-[0_6px_15px_rgba(0,0,0,0.05)] border border-[#EBE3D5] mt-4 md:mt-0 transform hover:-translate-y-1 transition-transform duration-300">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="h-48 overflow-hidden flex items-center justify-center bg-stone-100">
                     <img src={point.images[2]} alt="1903钟楼" className="max-h-full max-w-full object-contain sepia-[.2]" onError={handleImageError} />
                  </div>
                  <div className="absolute bottom-2 left-0 w-full text-center text-[11px] text-stone-500 font-serif tracking-widest">1903年 建成时的钟楼</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'BELL':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row gap-6 items-center bg-[#F4F1E8] p-6 border border-[#E2D5C3] rounded-sm shadow-sm relative">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8B3A3A]/80 rounded-l-sm"></div>
              <div className="md:w-1/3 shrink-0 flex justify-center">
                <div className="relative w-32 h-32 md:w-36 md:h-36">
                  <div className="absolute inset-0 border border-[#8B3A3A] rounded-full translate-x-1.5 translate-y-1.5 opacity-30"></div>
                  <div className="border-[4px] border-white shadow-md bg-stone-100 rounded-full overflow-hidden w-full h-full relative z-10">
                    <img src={point.images[0]} alt="陈霆锐" className="w-full h-full object-cover object-top sepia-[.3] contrast-[0.95]" onError={handleImageError} />
                  </div>
                </div>
              </div>
              <div className="md:w-2/3 flex flex-col justify-center pl-2">
                <p className="text-[15px] italic text-stone-600 text-justify leading-relaxed">
                  {point.content[2]}
                </p>
                <div className="mt-4 text-right text-[11px] text-stone-500 tracking-widest uppercase font-medium">
                  — 校友捐赠 —
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center opacity-40">
               <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#8B3A3A] to-transparent"></div>
               <div className="w-2 h-2 rotate-45 bg-[#8B3A3A] mx-3"></div>
               <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#8B3A3A] to-transparent"></div>
            </div>

            <div className="relative pt-2">
              <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify px-2 md:px-4 mb-6">
                {point.content[0]}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="relative bg-white p-3 pb-8 shadow-[0_6px_15px_rgba(0,0,0,0.05)] border border-[#EBE3D5] transform hover:-translate-y-1 transition-transform duration-300">
                   <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                   <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                   <div className="h-40 overflow-hidden flex items-center justify-center bg-stone-100">
                     <img src={point.images[1]} alt="如今钟盘" className="w-full h-auto object-cover sepia-[.15]" onError={handleImageError} />
                   </div>
                   <div className="absolute bottom-2 left-0 w-full text-center text-[11px] text-stone-500 font-serif tracking-widest">如今斑驳的钟盘残迹</div>
                </div>
                
                <div className="relative bg-white p-3 pb-8 shadow-[0_6px_15px_rgba(0,0,0,0.05)] border border-[#EBE3D5] mt-4 md:mt-0 transform hover:-translate-y-1 transition-transform duration-300">
                   <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                   <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                   <div className="h-40 overflow-hidden flex items-center justify-center bg-stone-100">
                     <img src={point.images[2]} alt="早期钟楼" className="max-h-full max-w-full object-contain sepia-[.15]" onError={handleImageError} />
                   </div>
                   <div className="absolute bottom-2 left-0 w-full text-center text-[11px] text-stone-500 font-serif tracking-widest">早期林堂钟楼面观</div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-sm border border-[#E2D5C3] shadow-sm mb-4">
                 <p className="text-stone-700 mb-4 font-serif text-[15px]">{point.content[1].split('：\n')[0]}：</p>
                 <div className="grid grid-cols-2 gap-4 text-center">
                   {['北向：笃学力行', '东向：明德新民', '南向：自强不息', '西向：达才成德'].map((text, i) => (
                     <div key={i} className="bg-[#F9F7F1] p-2 border border-[#EBE3D5] text-stone-600 font-serif text-sm tracking-widest shadow-inner">{text}</div>
                   ))}
                 </div>
              </div>
              <p className="text-stone-700 font-serif text-[15px] px-2 leading-relaxed opacity-90">{point.content[3]}</p>
            </div>
          </div>
        );

      case 'ARCHITECTURE':
        return (
          <div className="space-y-8 mt-4 ml-2 md:ml-8 max-w-2xl mx-auto">
             <div className="relative pl-8 md:pl-10 border-l-2 border-[#DCD3C0] pb-4 space-y-12">
               <div className="relative group">
                  <div className="absolute -left-[43px] md:-left-[51px] top-1 w-5 h-5 border-[3px] border-[#8B3A3A] rounded-full bg-[#F9F7F1]"></div>
                  <h4 className="font-black text-[#8B3A3A] text-xl mb-2 tracking-widest font-serif drop-shadow-sm">宏大规制</h4>
                  <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify">{point.content[0]}</p>
                  
                  <div className="relative mt-6 max-w-sm bg-white p-2 pb-8 shadow-[0_8px_25px_rgba(0,0,0,0.06)] border border-[#EBE3D5] transform transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(139,58,58,0.1)] group-hover:border-[#DCD3C0] z-10">
                     <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                     <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                     <img src={point.images[3]} alt="钟楼钢笔画" className="w-full h-auto object-contain sepia-[.3] mix-blend-multiply" onError={handleImageError} />
                     <div className="absolute bottom-2 left-0 w-full flex justify-center items-center gap-2">
                       <i className="fas fa-pen-nib text-[#8B3A3A]/40 text-[10px]"></i>
                       <div className="text-center text-[10px] text-[#8B3A3A] font-serif tracking-[0.15em] font-bold opacity-90">早期手绘图样</div>
                     </div>
                  </div>
               </div>

               <div className="relative group">
                  <div className="absolute -left-[40px] md:-left-[48px] top-1.5 w-3.5 h-3.5 bg-[#8B3A3A] rounded-full ring-[4px] ring-[#F9F7F1] transition-transform group-hover:scale-125"></div>
                  <h4 className="font-black text-[#8B3A3A] text-xl mb-2 tracking-widest font-serif drop-shadow-sm">中西合璧</h4>
                  <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify mb-6">{point.content[1]}</p>
                  
                  <div className="grid grid-cols-3 gap-4">
                     {point.images.slice(0,3).map((src, idx) => (
                       <div key={idx} className="relative bg-white p-1 pb-6 shadow-md border border-[#EBE3D5] hover:scale-105 transition-transform duration-300">
                          <div className="h-24 overflow-hidden bg-stone-100 flex items-center justify-center">
                            <img src={src} alt="细部" className="max-h-full max-w-full object-contain sepia-[.1]" onError={handleImageError} />
                          </div>
                          <div className="absolute bottom-1 left-0 w-full text-center text-[10px] text-stone-500 font-serif tracking-widest">
                            {idx === 0 ? '精致花窗' : idx === 1 ? '古朴石窗' : '古典雕花'}
                          </div>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="relative group">
                  <div className="absolute -left-[40px] md:-left-[48px] top-1.5 w-3.5 h-3.5 bg-[#8B3A3A] rounded-full ring-[4px] ring-[#F9F7F1] transition-transform group-hover:scale-125"></div>
                  <h4 className="font-black text-[#8B3A3A] text-xl mb-2 tracking-widest font-serif drop-shadow-sm">时代印记</h4>
                  <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify">{point.content[2]}</p>
               </div>
             </div>
          </div>
        );

      case 'TIME':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
            <div className="relative pl-8 md:pl-10 border-l-2 border-[#DCD3C0] pb-4 space-y-10">
               {point.content.map((para, idx) => (
                 <div key={idx} className="relative group">
                    {idx === 0 ? (
                      <div className="absolute -left-[43px] md:-left-[51px] top-1 w-5 h-5 border-[3px] border-[#8B3A3A] rounded-full bg-[#F9F7F1]"></div>
                    ) : (
                      <div className="absolute -left-[40px] md:-left-[48px] top-1.5 w-3.5 h-3.5 bg-[#8B3A3A] rounded-full ring-[4px] ring-[#F9F7F1] transition-transform group-hover:scale-125"></div>
                    )}
                    <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify pr-2">
                       {para}
                    </p>
                 </div>
               ))}
            </div>

            <div className="relative px-6 py-8 bg-[#F4F1E8] border border-[#E2D5C3] rounded-sm mt-8">
              <div className="absolute -top-4 left-8 text-4xl text-[#8B3A3A] opacity-20"><i className="fas fa-camera-retro"></i></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {point.images.map((src, idx) => (
                   <div key={idx} className="relative bg-white p-2 pb-8 shadow-[0_8px_20px_rgba(0,0,0,0.06)] border border-[#EBE3D5] transform hover:-translate-y-1 transition-all duration-500 hover:shadow-xl">
                      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-[#DCD3C0] opacity-80"></div>
                      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-[#DCD3C0] opacity-80"></div>
                      <div className="h-32 overflow-hidden bg-stone-100 flex items-center justify-center">
                         <img src={src} alt="内部拾光" className="w-full h-full object-cover sepia-[.2] contrast-[0.9]" onError={handleImageError} />
                      </div>
                      <div className="absolute bottom-2 left-0 w-full text-center text-[10px] text-stone-500 font-serif tracking-widest uppercase">
                         Interior 0{idx + 1}
                      </div>
                   </div>
                ))}
              </div>
              <div className="text-center text-stone-400 text-xs tracking-widest pt-6 mt-6 border-t border-[#DCD3C0] uppercase">
                — 凝固在林堂内的时光 —
              </div>
            </div>
          </div>
        );

      case 'SOUND':
        return (
          <div className="space-y-10 max-w-3xl mx-auto">
             <div className="relative rounded-sm overflow-hidden border-[8px] border-white shadow-[0_10px_30px_rgba(0,0,0,0.1)] bg-stone-100 group">
               <img 
                 src={point.images[0]} 
                 alt="现代钟楼" 
                 className="w-full h-64 md:h-80 object-cover object-bottom sepia-[.1] transition-transform duration-1000 group-hover:scale-105"
                 onError={handleImageError}
               />
               <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none"></div>
               <div className="absolute bottom-6 left-6 right-6 text-white drop-shadow-md z-10">
                 <p className="text-2xl font-serif tracking-[0.2em] font-medium border-l-4 border-[#8B3A3A] pl-4">百廿林堂</p>
               </div>
             </div>

             <div className="flex flex-col md:flex-row gap-8">
               <div className="md:w-2/3 space-y-6">
                 <p className="text-stone-700 font-serif text-[15px] leading-relaxed text-justify">{point.content[0]}</p>
                 <div className="bg-[#F9F7F1] p-5 border border-[#EBE3D5] shadow-inner font-serif text-[14px] text-stone-600 space-y-2 relative">
                   <div className="absolute top-0 left-0 w-1 h-full bg-[#8B3A3A]/60"></div>
                   {point.content[1].split('\n').map((line, i) => (
                     <div key={i} className="pl-2 tracking-wide flex items-center gap-2">
                       <i className="fas fa-medal text-amber-600/50 text-[10px]"></i> {line}
                     </div>
                   ))}
                 </div>
                 <p className="text-stone-600 italic text-[14px] leading-relaxed text-justify">{point.content[2]}</p>
                 <p className="text-stone-700 font-serif text-[15px] leading-relaxed text-justify">{point.content[3]}</p>
               </div>
               
               <div className="md:w-1/3 flex flex-col items-center justify-center bg-white p-6 border border-[#EBE3D5] shadow-md rounded-sm gap-8 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-16 h-16 bg-[#8B3A3A]/5 rounded-bl-full"></div>
                 
                 <div className="relative w-full aspect-square border-[4px] border-[#fdfaf3] shadow-sm transform rotate-2">
                    <img src={point.images[1]} alt="钟楼仰拍" className="w-full h-full object-cover sepia-[.2]" onError={handleImageError}/>
                 </div>

                 <div className="flex flex-col items-center w-full z-10">
                   <p className="text-stone-500 font-serif text-xs mb-4 tracking-widest">{point.content[4]}</p>
                   <button
                     onClick={handlePlayAudio}
                     className={`relative w-20 h-20 rounded-full text-white shadow-xl transition-all duration-300 flex items-center justify-center group ${
                       audioError ? 'bg-stone-400 cursor-not-allowed' : 'bg-[#8B3A3A] hover:bg-[#6b2c2c] hover:scale-105'
                     }`}
                     disabled={audioError}
                   >
                     {audioError ? (
                       <i className="fas fa-exclamation-triangle text-2xl"></i>
                     ) : (
                       <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} text-2xl ml-${isPlaying ? '0' : '1'}`}></i>
                     )}
                     
                     {isPlaying && !audioError && (
                        <>
                          <span className="absolute inset-0 rounded-full animate-ping-slow bg-[#8B3A3A]/40 border border-[#8B3A3A]/20"></span>
                          <span className="absolute inset-[-10px] rounded-full animate-ping-slow bg-[#8B3A3A]/20 border border-[#8B3A3A]/10" style={{ animationDelay: '0.5s' }}></span>
                        </>
                     )}
                   </button>
                   <span className="text-[10px] text-stone-400 mt-4 tracking-widest font-mono uppercase">
                     {audioError ? 'Audio Failed' : (isPlaying ? 'Now Playing...' : 'Play Bell Sound')}
                   </span>
                 </div>
               </div>
             </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* 主界面 */}
      <div className="absolute inset-0 bg-stone-900/70 backdrop-blur-md flex items-center justify-center z-[200] p-4 md:p-8">
        <div className="bg-[#fdf6e3] w-full max-w-3xl h-[92vh] md:h-[90vh] rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] border-4 border-white flex flex-col relative overflow-hidden animate-dialog-pop"
             style={{ 
               backgroundImage: `url(${IMAGE_BASE}选项背景.jpg)`, 
               backgroundRepeat: 'no-repeat',
               backgroundPosition: 'center center',
               backgroundSize: 'cover'
             }}>
          <button
            onClick={onCancel}
            className="absolute top-3 right-3 md:top-4 md:right-4 z-30 w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/70 text-stone-600 hover:text-[#8B3A3A] hover:bg-white shadow-md border border-white/80 transition-all"
            aria-label="退出钟楼探索"
            title="退出"
          >
            <i className="fas fa-times"></i>
          </button>
          
          <div className="relative w-full h-32 md:h-40 flex-shrink-0">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${IMAGE_BASE}现代钟楼照片.jpg)` }}
            ></div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#fdf6e3]"></div>
            <div className="absolute bottom-4 left-8 flex flex-col">
              <div className="flex items-end gap-3 mb-2">
                <h2 className="text-4xl md:text-5xl font-black font-serif text-stone-800 drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)] tracking-widest">钟楼</h2>
                <div className="w-8 h-8 rounded-sm border-2 border-[#8B3A3A] flex items-center justify-center bg-white/80 shadow-sm rotate-3">
                  <span className="text-[#8B3A3A] font-black text-xs font-serif writing-vertical-lr tracking-tighter">林堂</span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-8 py-2 md:py-3 bg-white/60 border-b border-[#e6d5b8] flex-shrink-0 relative z-10 shadow-sm">
            <div className="border-l-4 border-[#8B3A3A] pl-4">
              <p className="text-sm md:text-base text-stone-700 font-serif italic leading-relaxed">
                “钟声回荡百廿载，林堂静立阅沧桑。这座灰砖红瓦的建筑，藏着东吴大学最深沉的记忆。”
              </p>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center w-full px-2 md:px-6 py-2 md:py-4">
            <div className="relative w-full max-w-sm aspect-square flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-[#8B3A3A]/20 pointer-events-none"></div>
              <div className="absolute inset-2 rounded-full border border-[#8B3A3A]/10 pointer-events-none"></div>
              
              {explorePoints.map((point, index) => {
                const angle = -90 + index * 72;
                const rad = (angle * Math.PI) / 180;
                const r = 0.35; 
                const left = 50 + r * 100 * Math.cos(rad);
                const top = 50 + r * 100 * Math.sin(rad);
                const isExplored = exploredPoints.includes(point.id);
                return (
                  <button
                    key={point.id}
                    onClick={() => handlePointClick(point)}
                    className={`absolute transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 md:w-16 md:h-16 rounded-full flex flex-col items-center justify-center transition-all duration-500 shadow-xl hover:scale-110 active:scale-95 z-20 ${
                      isExplored
                        ? 'bg-[#8B3A3A] text-white ring-4 ring-amber-300/60'
                        : 'bg-white text-stone-700 border-2 border-[#8B3A3A]/40 hover:border-[#8B3A3A] hover:bg-stone-50'
                    }`}
                    style={{ left: `${left}%`, top: `${top}%` }}
                  >
                    <i className={`fas ${point.icon} text-lg md:text-2xl mb-1`}></i>
                    <span className="text-[9px] md:text-xs font-bold font-serif whitespace-nowrap">{point.title}</span>
                    {isExplored && (
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-amber-300 text-[10px]">
                        <i className="fas fa-check-circle"></i>
                      </div>
                    )}
                  </button>
                );
              })}
              
              <div className="absolute inset-[30%] bg-white/40 backdrop-blur-sm rounded-full flex items-center justify-center border-4 border-[#8B3A3A]/10 shadow-inner p-4 z-10">
                <img src={`${IMAGE_BASE}现代钟楼照片.jpg`} alt="钟楼剪影" className="w-full h-full object-cover rounded-full sepia-[.5] opacity-80" />
              </div>
            </div>
            <div className="text-xs md:text-sm text-stone-600 mt-6 font-serif bg-white/60 px-4 py-1 rounded-full backdrop-blur-sm shadow-sm relative z-10">轻触圆点，聆听百年回响</div>
          </div>

          <div className="p-3 md:p-4 bg-stone-50/90 border-t border-[#e6d5b8] flex items-center justify-between flex-shrink-0 relative z-10 backdrop-blur-sm rounded-b-3xl">
            <div className="text-xs md:text-sm font-bold text-stone-600 tracking-wider">
              钟声回响：{exploredPoints.length} / 5
            </div>
            <div className="flex gap-3">
              {isAllExplored ? (
                <button
                  onClick={() => setShowReward(true)}
                  className="px-5 md:px-6 py-1.5 md:py-2 bg-gradient-to-r from-amber-700 to-[#8B3A3A] text-white rounded-full font-black text-xs md:text-sm shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border border-amber-500/50"
                >
                  <i className="fas fa-gift animate-bounce"></i> 查阅奖励
                </button>
              ) : (
                <button
                  onClick={onCancel}
                  className="px-5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-stone-800 rounded-full font-bold text-xs transition-all shadow-sm border border-stone-200"
                >
                  暂别钟楼
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 详情弹窗 */}
      {activePoint && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-3xl bg-[#F9F7F1] rounded-sm shadow-2xl relative flex flex-col border border-[#E2D5C3] max-h-[90vh] md:max-h-[85vh] overflow-hidden">
            
            <div className="h-1.5 w-full bg-gradient-to-r from-[#8B3A3A]/70 via-[#8B3A3A] to-[#8B3A3A]/70 shrink-0"></div>
            
            <button
              onClick={handleCloseDetail}
              className="absolute top-5 right-5 text-stone-400 hover:text-[#8B3A3A] z-30 w-10 h-10 flex items-center justify-center bg-transparent rounded-full transition-all hover:bg-[#8B3A3A]/10 hover:rotate-90"
            >
              <i className="fas fa-times text-xl"></i>
            </button>

            <div ref={detailScrollRef} className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar relative z-10">
              
              <div className="flex flex-col items-center mb-10 relative">
                <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#DCD3C0] to-transparent -z-10"></div>
                <div className="bg-[#F9F7F1] px-6 text-center">
                  <div className="inline-flex items-center justify-center mb-4">
                    <span className="text-xs font-serif font-bold tracking-[0.2em] text-[#8B3A3A] border border-[#8B3A3A] px-3 py-1 shadow-sm">
                      <i className="fas fa-bookmark mr-2 opacity-70"></i>钟楼档案
                    </span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black text-stone-800 font-serif tracking-widest mb-2">
                    {activePoint.title}
                  </h3>
                  <p className="text-sm md:text-base text-stone-500 tracking-[0.15em] font-medium italic mt-2">
                    {activePoint.subtitle}
                  </p>
                </div>
              </div>
              
              {renderDetailContent(activePoint)}
            </div>

            <div className="p-5 bg-gradient-to-t from-[#F0EBE0] to-[#F9F7F1] border-t border-[#E2D5C3]/60 flex justify-center shrink-0">
               <button 
                 onClick={handleCloseDetail}
                 className="group relative px-10 py-3 bg-transparent border-2 border-[#8B3A3A] text-[#8B3A3A] font-serif font-bold tracking-widest overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(139,58,58,0.2)]"
               >
                 <div className="absolute inset-0 w-0 bg-[#8B3A3A] transition-all duration-500 ease-out group-hover:w-full -z-10"></div>
                 <span className="flex items-center gap-2 group-hover:text-white transition-colors duration-300">
                   <i className="fas fa-feather-alt text-sm"></i> 
                   阅毕合卷
                 </span>
               </button>
            </div>
          </div>
        </div>
      )}

      {/* 获得道具专属反馈全屏弹窗 (层级最高 z-[500]) */}
      {showReward && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#F9F7F1] w-full max-w-md rounded-lg shadow-2xl relative flex flex-col items-center p-8 border-2 border-[#DCD3C0] animate-dialog-pop overflow-hidden">
            
            <button
              onClick={() => setShowReward(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-[#8B3A3A] transition-colors z-20"
            >
              <i className="fas fa-times text-lg"></i>
            </button>

            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden flex justify-center items-center opacity-20">
              <div className="w-64 h-64 bg-amber-400 rounded-full blur-[80px]"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center w-full">
              <span className="text-amber-600 font-bold tracking-widest text-sm mb-2 border-b border-amber-300 pb-1">探索完成</span>
              <h3 className="text-3xl font-black text-stone-800 font-serif mb-6">获得专属纪念</h3>
              
              <div className="w-24 h-24 bg-white rounded-full shadow-inner border-4 border-[#EBE3D5] flex items-center justify-center mb-6 relative group">
                <div className="absolute inset-0 bg-[#8B3A3A] opacity-5 rounded-full"></div>
                <i className="fas fa-bell text-5xl text-[#8B3A3A] drop-shadow-md group-hover:rotate-12 transition-transform duration-300"></i>
              </div>
              
              <h4 className="text-xl font-bold text-[#8B3A3A] font-serif mb-3 tracking-wider">「钟声记忆」书签</h4>
              
              <div className="w-full bg-white/80 p-5 rounded text-sm text-stone-600 leading-relaxed text-justify border border-stone-200 shadow-sm mb-8 relative">
                <i className="fas fa-quote-left absolute top-2 left-2 text-[#EBE3D5] text-xl opacity-50"></i>
                <span className="relative z-10 pl-4 block">
                  一枚仿古铜钟造型的书签，正面铸有“自强不息”四字（取自钟盘残字），背面刻着：“1934-2024，钟声九十年，依旧为你而鸣。”
                </span>
              </div>

              {/* 调用提取出的 handleRewardConfirm：保存数据并自动退出组件 */}
              <button
                onClick={handleRewardConfirm}
                className="w-full py-3 bg-gradient-to-r from-[#8B3A3A] to-[#6b2c2c] text-white rounded-full font-bold tracking-widest hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex justify-center items-center gap-2"
              >
                <i className="fas fa-check-circle"></i> 收下纪念并返回
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #DCD3C0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #8B3A3A; }
        
        @keyframes dialog-pop {
          from { opacity: 0; transform: scale(0.98) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-dialog-pop { animation: dialog-pop 0.4s ease-out forwards; }

        @keyframes fade-in { 
          from { opacity: 0; transform: translateY(10px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }

        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 1; }
          75%, 100% { transform: scale(2); opacity: 0; }
        }
        .animate-ping-slow { animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
      `}</style>
    </>
  );
};

export default ClockTowerAction;
