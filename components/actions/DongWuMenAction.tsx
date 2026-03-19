import React, { useState, useEffect, useRef } from 'react';
import { RoleType } from '../../types';

interface DongWuMenActionProps {
  role: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onPublicComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
  userNickname?: string;
}

type ExplorePoint = 'ORIGIN' | 'HISTORY' | 'CALLIGRAPHY' | 'LANDSCAPE' | 'MEMORY';

interface ExploreDataNode {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  images: string[];
  content: string[];
}

const IMAGE_BASE = '/picture/others/dongwumen/';

const exploreData: Record<ExplorePoint, ExploreDataNode> = {
  ORIGIN: {
    id: 'ORIGIN',
    title: '门之初',
    subtitle: '1900年的东吴门',
    icon: 'fa-scroll',
    images: [`${IMAGE_BASE}1900年的东吴门（东吴大学堂）.jpg`],
    content: [
      '1900年，东吴大学初建时的校门十分朴素。从这张1900年的老照片可以看到，最初的校门只是四根门柱，柱顶有半球形装饰，三开间，中间较宽行车，两边较窄行人。门柱上挂着牌子，依稀可见“学堂重地 闲人莫入”字样。',
      '当时，校门两侧已有日新楼和辅房，紧贴道路。校门外就是天赐庄路，路对面是景海女校（今红楼所在地）。沿着天赐庄路可走到内城河边。'
    ]
  },
  HISTORY: {
    id: 'HISTORY',
    title: '门之变',
    subtitle: '校门变迁史',
    icon: 'fa-arrow-right-arrow-left',
    images: [
      `${IMAGE_BASE}东吴大学鸟瞰图（东吴门已用红圈圈出）.png`,
      `${IMAGE_BASE}1921的东吴门.jpg`,
      `${IMAGE_BASE}1935的东吴门.jpg`,
      `${IMAGE_BASE}1948的东吴门.jpg`
    ],
    content: [
      '东吴门的百年，是一部“变身记”：',
      '1925年前后：校区扩建，校门重新设计。1921级毕业生捐款重建，新校门为西式风格，装饰精美，顶部有圆弧山墙。校门位置向内退至辅房一线，门前留出小广场。',
      '1929年前后：校门顶部圆弧山墙被拆除，风格趋向简约。',
      '1935年：两侧门洞加宽，方便行人出入。同时，门柱背面镌刻校训“养天地正气，法古今完人”（由首任中国籍校长杨永清题写）。门外广场又加了一道门，可见原设计有不便之处。',
      '1937年抗战爆发：日军占领东吴校园，将校门拆除，改到天赐庄路上，变成坐东朝西。',
      '1948年：抗战胜利后，1928级校友募资重建校门。新校门去除繁杂装饰，更具现代风格，位置也回到了最初的轴线。这就是我们今天看到的东吴门。'
    ]
  },
  CALLIGRAPHY: {
    id: 'CALLIGRAPHY',
    title: '门之字',
    subtitle: '翁同龢与杨永清',
    icon: 'fa-paint-brush',
    images: [
      `${IMAGE_BASE}苏州东吴大学大门（集翁同龢所书颜体）.jpg`,
      `${IMAGE_BASE}杨永清题写的校训（复印件）.jpg`,
      `${IMAGE_BASE}杨永清肖像.jpg`,
      `${IMAGE_BASE}东吴门背后校训.jpg`
    ],
    content: [
      '校门正面“东吴大学”四字，是集翁同龢所书颜体字拼成。翁同龢乃晚清军机大臣、两朝帝师，书法雄浑有力，集字而成，亦显庄严。',
      '校门背面校训“养天地正气，法古今完人”，由东吴大学首任中国籍校长杨永清亲笔题写。这十个字后来成为苏州大学校训，激励着一代代学子。',
      '杨永清（1889-1953），字惠庆，东吴大学第一位中国校长，著名外交家、教育家。'
    ]
  },
  LANDSCAPE: {
    id: 'LANDSCAPE',
    title: '门之境',
    subtitle: '从边界到景观',
    icon: 'fa-camera-retro',
    images: [`${IMAGE_BASE}绿树掩映中的东吴门.jpg`],
    content: [
      '东吴门最初是校园的正门，门外是天赐庄路，路对面是景海女校。过去沿着天赐庄路可走到内城河边。',
      '随着校园扩展，天赐庄路部分路段并入校园内部，成为今天的石子街（校内道路）。东吴门也不再是校园边界，而成为校园内的标志性景观。',
      '如今，穿过校门，中轴线上钟楼、精正楼等建筑群依次展开，犹如一座建筑博览会。校门前常有师生、游客驻足留影，成为苏大出镜率最高的地标。'
    ]
  },
  MEMORY: {
    id: 'MEMORY',
    title: '门之忆',
    subtitle: '老照片里的故事',
    icon: 'fa-images',
    images: [`${IMAGE_BASE}东吴门.jpg`], 
    content: [
      '东吴门见证了无数东吴人的青春。不同时期的老照片，记录了校门的点点滴滴，也映照着时代的变迁。',
      '校友们回忆：入学第一天，从这道门走进校园；毕业时，全班在门前合影；离校多年后，再回母校，总要到门前站一会儿……',
    ]
  }
};

// 拼字游戏组件（增强版：无原文提示，每正确一字显示一字，加英文校训，完成后有特效展示）
const PuzzleGame: React.FC<{ onClose: () => void; onComplete: () => void }> = ({ onClose, onComplete }) => {
  const motto = ['养', '天', '地', '正', '气', '法', '古', '今', '完', '人'];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false); // 是否展示成功特效

  // 当完成拼字时，进入成功展示状态
  useEffect(() => {
    if (currentIdx === motto.length && !showSuccess) {
      setShowSuccess(true);
    }
  }, [currentIdx, motto.length, showSuccess]);

  // 成功展示2秒后自动完成并关闭
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => {
        onComplete();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess, onComplete]);

  const handleCharClick = (char: string, idx: number) => {
    // 已进入成功状态则不再响应点击
    if (showSuccess) return;
    // 只有点击正确的下一个字才有效
    if (idx === currentIdx) {
      setCurrentIdx(prev => prev + 1);
    }
  };

  // 已揭示的字
  const revealed = motto.slice(0, currentIdx);

  // 如果展示成功，显示特效界面
  if (showSuccess) {
    return (
      <div className="absolute inset-0 z-[400] bg-gradient-to-br from-black via-[#1a0f0a] to-black flex flex-col items-center justify-center p-6 animate-fade-in">
        <div className="text-center relative">
          {/* 闪光特效背景 */}
          <div className="absolute inset-0 -m-20 bg-[#8B3A3A] opacity-0 blur-3xl animate-pulse-slow"></div>
          <div className="absolute inset-0 -m-10 bg-amber-400 opacity-0 blur-2xl animate-pulse-slower"></div>
          
          <div className="relative z-10">
            <h2 className="text-white/60 text-xs tracking-[0.5em] mb-6 animate-bounce-subtle">校训已成 · 正气长存</h2>
            
            {/* 中文校训（带逗号） */}
            <div className="text-5xl md:text-7xl font-black text-white mb-6 drop-shadow-[0_0_15px_rgba(255,215,0,0.5)] animate-glow">
  <div className="flex justify-center gap-2">
    <span className="animate-float-1">养</span>
    <span className="animate-float-2">天</span>
    <span className="animate-float-3">地</span>
    <span className="animate-float-4">正</span>
    <span className="animate-float-5">气</span>
  </div>
  <div className="flex justify-center gap-2 mt-2">
    <span className="animate-float-6">法</span>
    <span className="animate-float-7">古</span>
    <span className="animate-float-8">今</span>
    <span className="animate-float-9">完</span>
    <span className="animate-float-10">人</span>
  </div>
</div>
            
            {/* 英文校训 */}
            <div className="text-amber-400/90 text-lg md:text-2xl font-serif italic tracking-widest mb-12 animate-pulse-slow drop-shadow">
              “Unto a full grown man”
            </div>
            
            <div className="text-white/40 text-xs tracking-widest animate-fade-in-up">正气凝聚 · 片刻即成</div>
          </div>
        </div>
        
        {/* 手动关闭按钮（小字） */}
        <button 
          onClick={onComplete} 
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/20 hover:text-white/60 text-xs uppercase tracking-widest transition-colors"
        >
          点击直接完成
        </button>
      </div>
    );
  }

  // 正常游戏界面
  return (
    <div className="absolute inset-0 z-[400] bg-black/90 flex flex-col items-center justify-center p-6 backdrop-blur-xl">
      <div className="text-center mb-8">
        <h2 className="text-white/60 text-xs tracking-[0.5em] mb-4">校训修行 · 东吴门篇</h2>
        {/* 英文校训展示 */}
        <div className="text-amber-400/80 text-sm md:text-base font-serif italic tracking-widest mb-6">
          “Unto a full grown man”
        </div>
        {/* 空白格区域：显示已揭示的字，其余为下划线框，并在第五个字后插入逗号 */}
        <div className="flex justify-center items-center gap-1 md:gap-2 mb-6">
          {motto.map((char, i) => {
            // 在第五个字（索引4）后面插入逗号分隔符
            return (
              <React.Fragment key={i}>
                <div
                  className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-xl md:text-2xl font-black border-b-2 
                    ${i < currentIdx ? 'text-amber-400 border-amber-400' : 'text-transparent border-white/30'}`}
                >
                  {i < currentIdx ? char : '_'}
                </div>
                {i === 4 && <span className="text-white/70 text-xl md:text-2xl font-black mx-1">，</span>}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* 打乱顺序的按钮 */}
      <div className="grid grid-cols-4 gap-4 max-w-xs">
        {motto.slice().sort(() => Math.random() - 0.5).map((char, i) => (
          <button
            key={i}
            onClick={() => handleCharClick(char, motto.indexOf(char))}
            className="w-16 h-16 bg-white/10 rounded-2xl border border-white/20 text-white text-xl font-black active:bg-amber-600 transition-colors"
          >
            {char}
          </button>
        ))}
      </div>

      <button onClick={onClose} className="mt-20 text-white/40 text-xs uppercase font-bold tracking-widest">放弃挑战</button>
    </div>
  );
};

const DongWuMenAction: React.FC<DongWuMenActionProps> = ({ onComplete, onCancel }) => {
  const [exploredPoints, setExploredPoints] = useState<ExplorePoint[]>([]);
  const [activePoint, setActivePoint] = useState<ExplorePoint | null>(null);
  const [showPuzzle, setShowPuzzle] = useState(false);

  const detailScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [activePoint]);

  const isAllExplored = exploredPoints.length === Object.keys(exploreData).length;

  const handlePointClick = (id: ExplorePoint) => {
    if (!exploredPoints.includes(id)) {
      setExploredPoints(prev => [...prev, id]);
    }
    setActivePoint(id);
  };

  const activeData = activePoint ? exploreData[activePoint] : null;

  // 拼图完成处理
  const handlePuzzleComplete = () => {
    setShowPuzzle(false);
  };

  // 渲染详情内容 —— 独立图文排版设计
  const renderDetailContent = (point: ExplorePoint, data: ExploreDataNode) => {
    switch (point) {
      case 'ORIGIN':
        return (
          <div className="space-y-8 max-w-2xl mx-auto">
            {/* 门之初：图片放大置于顶部中心 */}
            <div className="relative rounded-sm overflow-hidden border-[8px] border-white shadow-[0_10px_20px_rgba(0,0,0,0.08)] bg-stone-100 group transform transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl z-10">
              <img 
                src={data.images[0]} 
                alt="1900年东吴门" 
                className="w-full h-auto object-cover sepia-[.4] contrast-[0.9] group-hover:sepia-0 group-hover:contrast-100 transition-all duration-700"
                onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
              />
              <div className="absolute bottom-3 right-3 opacity-60 pointer-events-none flex items-center gap-1 bg-white/70 px-2 py-0.5 rounded shadow-sm">
                <i className="fas fa-camera-retro text-[10px] text-[#8B3A3A]"></i>
                <span className="font-serif text-[10px] text-stone-800 tracking-wider">1900 ARCHIVE</span>
              </div>
            </div>
            
            {/* 文字区块置于下方，单栏排版 */}
            <div className="space-y-6 text-stone-700 leading-loose font-serif relative z-10 pt-2 px-4">
              <div className="absolute -top-10 -left-6 text-8xl text-[#DCD3C0] font-serif opacity-30 select-none z-0">"</div>
              <p className="first-letter:text-5xl first-letter:font-black first-letter:text-[#8B3A3A] first-letter:mr-2 first-letter:float-left first-letter:mt-1 first-letter:leading-none text-justify relative z-10">
                {data.content[0]}
              </p>
              <div className="pl-5 border-l-2 border-[#8B3A3A]/40 relative">
                <div className="absolute -left-[5px] top-2 w-2 h-2 bg-[#8B3A3A]/40 rotate-45"></div>
                <p className="text-[15px] italic text-stone-600 text-justify">{data.content[1]}</p>
              </div>
            </div>
          </div>
        );

      case 'HISTORY':
        return (
          <div className="space-y-4 mt-4 ml-2 md:ml-8 max-w-2xl mx-auto">
            <div className="relative pl-8 md:pl-10 border-l-2 border-[#DCD3C0] pb-8">
              {data.content.map((para, idx) => {
                const yearMatch = para.match(/^(19\d{2}|1948|1937|1935|1929|1925)年(前后)?(抗战爆发)?：?/);
                
                let imgSrc = null;
                let imgLabel = '';
                if (idx === 0) {
                  imgSrc = data.images[0]; 
                  imgLabel = '1920s 东吴大学鸟瞰图';
                } else if (para.includes('1925')) {
                  imgSrc = data.images[1]; 
                  imgLabel = '1921级校友捐建的西式校门';
                } else if (para.includes('1935')) {
                  imgSrc = data.images[2]; 
                  imgLabel = '1935年 扩宽后的校门';
                } else if (para.includes('1948')) {
                  imgSrc = data.images[3]; 
                  imgLabel = '1948年 重建后的东吴门';
                }

                return (
                  <div key={idx} className="relative group mb-14 last:mb-0">
                    {idx === 0 ? (
                      <div className="absolute -left-[43px] md:-left-[51px] top-1 w-5 h-5 border-[3px] border-[#8B3A3A] rounded-full bg-[#F9F7F1]"></div>
                    ) : (
                      <div className="absolute -left-[40px] md:-left-[48px] top-1.5 w-3.5 h-3.5 bg-[#8B3A3A] rounded-full ring-[4px] ring-[#F9F7F1] transition-transform group-hover:scale-125"></div>
                    )}

                    <div className="mb-5 text-justify pr-2">
                      {yearMatch ? (
                        <>
                          <span className="font-black text-[#8B3A3A] text-2xl md:text-3xl block mb-2 tracking-widest font-serif drop-shadow-sm">
                            {yearMatch[0].replace('：', '')}
                          </span>
                          <p className="text-stone-700 leading-relaxed font-serif text-[15px] md:text-base opacity-95">
                            {para.replace(yearMatch[0], '')}
                          </p>
                        </>
                      ) : (
                        <p className="text-stone-800 font-serif font-bold text-xl tracking-widest mb-4">
                          {para}
                        </p>
                      )}
                    </div>

                    {imgSrc && (
                      <div className="relative mt-4 w-full bg-white p-3 pb-10 shadow-[0_8px_25px_rgba(0,0,0,0.06)] border border-[#EBE3D5] transform transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(139,58,58,0.1)] group-hover:border-[#DCD3C0] z-10">
                        <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                        <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                        
                        <div className="overflow-hidden bg-stone-100 flex items-center justify-center relative">
                           <img 
                             src={imgSrc} 
                             alt={imgLabel} 
                             className="w-full h-auto object-cover sepia-[.3] contrast-[0.95] group-hover:sepia-0 group-hover:contrast-100 transition-all duration-700"
                             onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
                           />
                        </div>
                        
                        <div className="absolute bottom-3 left-0 w-full flex justify-center items-center gap-2">
                          <i className="fas fa-history text-[#8B3A3A]/40 text-[10px]"></i>
                          <div className="text-center text-[12px] text-[#8B3A3A] font-serif tracking-[0.15em] font-bold opacity-90">
                            {imgLabel}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'CALLIGRAPHY':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
            {/* 组1：集翁同龢字 */}
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="md:w-5/12">
                <div className="relative bg-white p-2 shadow-md border border-[#EBE3D5] transform rotate-1 hover:rotate-0 transition-all duration-300">
                  <img src={data.images[0]} alt="集翁同龢字" className="w-full h-auto object-contain sepia-[.2]" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
                </div>
              </div>
              <div className="md:w-7/12">
                <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify relative p-5 bg-[#F4F1E8] border border-[#E2D5C3] rounded-sm">
                  <i className="fas fa-quote-left absolute top-3 left-3 text-[#DCD3C0] opacity-50 text-xl"></i>
                  <span className="relative z-10 block pl-6">{data.content[0]}</span>
                </p>
              </div>
            </div>

            {/* 优雅的分割线 */}
            <div className="flex items-center justify-center opacity-40">
               <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#8B3A3A] to-transparent"></div>
               <div className="w-2 h-2 rotate-45 bg-[#8B3A3A] mx-3"></div>
               <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#8B3A3A] to-transparent"></div>
            </div>

            {/* 组2：杨永清人物介绍 (排在校训前面，行距与其它段落统一) */}
            <div className="flex flex-col md:flex-row gap-6 items-center bg-[#F4F1E8] p-6 border border-[#E2D5C3] rounded-sm shadow-sm relative">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8B3A3A]/80 rounded-l-sm"></div>
              
              <div className="md:w-1/3 shrink-0 flex justify-center">
                <div className="relative w-32 h-32 md:w-36 md:h-36">
                  <div className="absolute inset-0 border border-[#8B3A3A] rounded-full translate-x-1.5 translate-y-1.5 opacity-30"></div>
                  <div className="border-[4px] border-white shadow-md bg-stone-100 rounded-full overflow-hidden w-full h-full relative z-10">
                    <img 
                      src={data.images[2]} 
                      alt="杨永清肖像" 
                      className="w-full h-full object-cover object-top sepia-[.3] contrast-[0.95]" 
                      onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} 
                    />
                  </div>
                </div>
              </div>
              
              <div className="md:w-2/3 flex flex-col justify-center pl-2">
                <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify">
                  {data.content[2]}
                </p>
                <div className="mt-4 text-right text-[11px] text-stone-500 tracking-widest uppercase font-medium">
                  — SuDa Archive —
                </div>
              </div>
            </div>

            {/* 组3：校训介绍及图片档案 */}
            <div className="relative pt-2">
              {/* 先介绍校训背景文字 */}
              <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify px-2 md:px-4 mb-8">
                {data.content[1]}
              </p>
              
              {/* 再展示复印件与校门实拍 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="relative bg-white p-3 pb-8 shadow-[0_6px_15px_rgba(0,0,0,0.05)] border border-[#EBE3D5] transform hover:-translate-y-1 transition-transform duration-300">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                  <img src={data.images[1]} alt="校训复印件" className="w-full h-auto object-contain sepia-[.15]" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
                  <div className="absolute bottom-2 left-0 w-full text-center text-[11px] text-stone-500 font-serif tracking-widest">杨永清题校训 · 复印件</div>
                </div>
                
                <div className="relative bg-white p-3 pb-8 shadow-[0_6px_15px_rgba(0,0,0,0.05)] border border-[#EBE3D5] mt-4 md:mt-0 transform hover:-translate-y-1 transition-transform duration-300">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                  <img src={data.images[3]} alt="东吴门背后校训" className="w-full h-auto object-contain sepia-[.15]" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
                  <div className="absolute bottom-2 left-0 w-full text-center text-[11px] text-stone-500 font-serif tracking-widest">东吴门背面 · 养天地正气</div>
                </div>
              </div>
            </div>

            {/* 新增：拼字游戏触发按钮 */}
            <div className="flex justify-center pt-4">
              <button
                onClick={() => setShowPuzzle(true)}
                className="group relative px-8 py-4 bg-[#8B3A3A] text-white font-serif font-bold tracking-widest overflow-hidden shadow-lg transition-all hover:shadow-2xl hover:scale-105"
              >
                <span className="absolute inset-0 bg-white/10 transform -skew-x-12 -translate-x-full group-hover:translate-x-0 transition-transform duration-500"></span>
                <span className="relative flex items-center gap-3">
                  <i className="fas fa-puzzle-piece text-amber-200"></i>
                  挑战拼字 · 拼校训
                  <i className="fas fa-gem text-amber-200"></i>
                </span>
              </button>
            </div>
          </div>
        );

      case 'LANDSCAPE':
        return (
          <div className="space-y-8">
            <div className="relative rounded-sm overflow-hidden border-[8px] border-white shadow-[0_10px_30px_rgba(0,0,0,0.1)] bg-stone-100 group">
              <img 
                src={data.images[0]} 
                alt="绿树掩映中的东吴门" 
                className="w-full h-72 md:h-96 object-cover object-bottom sepia-[.1] transition-transform duration-1000 group-hover:scale-105"
                onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none"></div>
              <div className="absolute bottom-6 left-6 right-6 text-white drop-shadow-md z-10">
                <p className="text-2xl font-serif tracking-[0.2em] font-medium border-l-4 border-[#8B3A3A] pl-4">“从边界到景观”</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {data.content.map((para, idx) => (
                <div key={idx} className="bg-white px-5 py-6 rounded-sm border border-[#EBE3D5] shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(139,58,58,0.08)] transition-all duration-300 relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#8B3A3A]/20 to-transparent"></div>
                  <div className="text-[#DCD3C0] font-serif text-3xl absolute top-2 right-3 opacity-30">0{idx + 1}</div>
                  <p className="text-[14px] text-stone-600 font-serif leading-[2] text-justify relative z-10 pt-2">{para}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'MEMORY':
        return (
          <div className="space-y-10">
            <div className="relative w-4/5 max-w-sm mx-auto transform rotate-2 hover:rotate-0 transition-all duration-500 z-10">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-white/60 backdrop-blur-md shadow-sm -rotate-3 z-20"></div>
              <div className="bg-white p-3 pb-12 shadow-[0_15px_35px_rgba(0,0,0,0.1)] border border-[#EBE3D5] relative z-10">
                <img 
                  src={data.images[0]} 
                  alt="光影百年东吴门" 
                  className="w-full h-64 object-cover sepia-[.4] contrast-[0.9]"
                  onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
                />
                <div className="absolute bottom-4 w-full left-0 flex justify-center items-center gap-2">
                  <i className="fas fa-clock text-[#8B3A3A]/40 text-xs"></i>
                  <span className="font-serif text-[#8B3A3A] tracking-[0.2em] text-xs font-bold opacity-80">光影百年</span>
                </div>
              </div>
            </div>
            
            <div className="relative px-6 py-8 bg-[#F4F1E8] border border-[#E2D5C3] rounded-sm mt-8">
              <div className="absolute -top-4 left-8 text-4xl text-[#8B3A3A] opacity-20"><i className="fas fa-quote-left"></i></div>
              <div className="columns-1 md:columns-2 gap-8 space-y-6">
                {data.content.map((para, idx) => (
                  <p key={idx} className="text-[15px] text-stone-700 leading-[2.2] font-serif break-inside-avoid text-justify">
                    {idx === 0 ? (
                      <span className="first-letter:text-3xl first-letter:text-[#8B3A3A] first-letter:font-black first-letter:mr-1">{para}</span>
                    ) : (
                      para
                    )}
                  </p>
                ))}
              </div>
              <div className="text-center text-stone-400 text-xs tracking-widest pt-6 mt-6 border-t border-[#DCD3C0] uppercase">
                — 百年校门，几代青春 —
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
      <div className="absolute inset-0 bg-stone-900/70 backdrop-blur-md flex items-center justify-center z-[200] p-4 md:p-8">
        <div className="bg-[#fdf6e3] w-full max-w-4xl h-full md:h-[85vh] rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] border-4 border-white flex flex-col relative overflow-hidden animate-dialog-pop"
             style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'multiply' }}>
          
          {/* 顶部图片：适当减少高度以给下方选项区留出更多空间 */}
          <div className="relative w-full h-32 md:h-40 flex-shrink-0">
            <div 
              className="absolute inset-0 bg-cover bg-center object-cover"
              style={{ backgroundImage: `url(${IMAGE_BASE}东吴门正面1.jpg)` }}
            ></div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#fdf6e3]"></div>
            <div className="absolute bottom-4 left-8 flex flex-col">
              <div className="flex items-end gap-3 mb-2">
                <h2 className="text-4xl md:text-5xl font-black font-serif text-stone-800 drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)] tracking-widest">东吴门</h2>
                <div className="w-8 h-8 rounded-sm border-2 border-[#8B3A3A] flex items-center justify-center bg-white/80 shadow-sm rotate-3">
                  <span className="text-[#8B3A3A] font-black text-xs font-serif writing-vertical-lr tracking-tighter">百廿</span>
                </div>
              </div>
            </div>
          </div>

          {/* 引语部分：稍微减小上下 padding 挤出一点空间 */}
          <div className="px-8 py-2 md:py-3 bg-white/60 border-b border-[#e6d5b8] flex-shrink-0 relative z-10 shadow-sm">
            <div className="border-l-4 border-[#8B3A3A] pl-4">
              <p className="text-sm md:text-base text-stone-700 font-serif italic leading-relaxed">
                “穿过这道门，便走进了百廿东吴的时光长廊。门里门外，皆是故事；百年变迁，尽在眼前。”
              </p>
            </div>
          </div>

          {/* 选项交互区域：增加了 py-4 md:py-8 内边距，拉开上下间距 */}
          <div className="flex-1 flex flex-col items-center justify-center w-full px-2 md:px-6 py-4 md:py-8">
            <div className="w-full flex flex-row justify-around items-center">
              {(Object.keys(exploreData) as ExplorePoint[]).map((key) => {
                const item = exploreData[key];
                const isExplored = exploredPoints.includes(key);
                return (
                  <button
                    key={key}
                    onClick={() => handlePointClick(key)}
                    className={`relative w-[18%] min-h-[160px] md:min-h-[220px] rounded-sm transition-all duration-500 flex flex-col items-center pt-6 pb-4 border shadow-sm group hover:-translate-y-2 hover:shadow-xl shrink-0 ${
                      isExplored ? 'bg-[#F9F5E9] border-[#8B3A3A]/40' : 'bg-white border-[#DCD3C0] hover:border-[#8B3A3A]/60'
                    }`}
                  >
                    <div className={`absolute top-0 inset-x-0 h-1 transition-all duration-300 ${isExplored ? 'bg-[#8B3A3A]' : 'bg-transparent group-hover:bg-[#8B3A3A]/50'}`}></div>
                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full border flex items-center justify-center mb-4 transition-colors duration-500 shrink-0 ${
                      isExplored ? 'border-[#8B3A3A] text-[#8B3A3A] bg-[#8B3A3A]/5 shadow-inner' : 'border-stone-300 text-stone-400 group-hover:text-stone-600'
                    }`}>
                      <i className={`fas ${item.icon} text-sm md:text-base`}></i>
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                      <span 
                        className={`font-serif font-bold text-xs md:text-lg transition-colors duration-500 whitespace-nowrap shrink-0 ${isExplored ? 'text-[#8B3A3A]' : 'text-stone-600'}`}
                        style={{ writingMode: 'vertical-lr', letterSpacing: '0.3em' }}
                      >
                        {item.title}
                      </span>
                    </div>
                    {isExplored && (
                      <div className="absolute bottom-2 opacity-40 text-[#8B3A3A] animate-fade-in shrink-0">
                        <i className="fas fa-stamp text-[10px]"></i>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 md:p-5 bg-stone-50 border-t border-[#e6d5b8] flex items-center justify-between flex-shrink-0">
            <div className="text-xs md:text-sm font-bold text-stone-500 tracking-wider">
              百年拾遗：{exploredPoints.length} / 5
            </div>
            <div className="flex gap-3">
              {isAllExplored ? (
                <div className="text-center animate-fade-in flex flex-col items-center">
                  <button
                    onClick={() => onComplete('东吴门印记', '一枚仿古门券（门票）样式的小卡片，正面印有东吴门简图，背面记录你探索过的五个维度。')}
                    className="px-6 md:px-8 py-2 md:py-3 bg-gradient-to-r from-amber-700 to-[#8B3A3A] text-white rounded-full font-black text-sm md:text-lg shadow-[0_10px_30px_rgba(139,58,58,0.5)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3 border border-amber-500/50 whitespace-nowrap"
                  >
                    <i className="fas fa-ticket-alt"></i> 获得「东吴门印记」
                  </button>
                </div>
              ) : (
                <button
                  onClick={onCancel}
                  className="px-6 py-2 bg-stone-200 text-stone-600 hover:bg-stone-300 rounded-full font-bold transition-all shadow-sm whitespace-nowrap"
                >
                  暂罢探索
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {activeData && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-3xl bg-[#F9F7F1] rounded-sm shadow-2xl relative flex flex-col border border-[#E2D5C3] max-h-[90vh] md:max-h-[85vh] overflow-hidden">
            
            <div className="h-1.5 w-full bg-gradient-to-r from-[#8B3A3A]/70 via-[#8B3A3A] to-[#8B3A3A]/70 shrink-0"></div>
            
            <button
              onClick={() => setActivePoint(null)}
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
                      <i className="fas fa-bookmark mr-2 opacity-70"></i>东吴档案
                    </span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black text-stone-800 font-serif tracking-widest mb-2">
                    {activeData.title}
                  </h3>
                  <p className="text-sm md:text-base text-stone-500 tracking-[0.15em] font-medium italic mt-2">
                    {activeData.subtitle}
                  </p>
                </div>
              </div>

              {renderDetailContent(activePoint!, activeData)}
            </div>

            <div className="p-5 bg-gradient-to-t from-[#F0EBE0] to-[#F9F7F1] border-t border-[#E2D5C3]/60 flex justify-center shrink-0">
               <button 
                 onClick={() => setActivePoint(null)}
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

      {/* 拼字游戏弹窗 */}
      {showPuzzle && (
        <PuzzleGame
          onClose={() => setShowPuzzle(false)}
          onComplete={handlePuzzleComplete}
        />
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

        /* 新增特效动画 */
        @keyframes pulse-slow {
          0%, 100% { opacity: 0; transform: scale(1); }
          50% { opacity: 0.3; transform: scale(1.1); }
        }
        @keyframes pulse-slower {
          0%, 100% { opacity: 0; transform: scale(1); }
          50% { opacity: 0.2; transform: scale(1.2); }
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
          100% { transform: translateY(0px); }
        }
        @keyframes glow {
          0% { filter: drop-shadow(0 0 5px #FFD700); }
          50% { filter: drop-shadow(0 0 20px #FFD700) drop-shadow(0 0 30px #8B3A3A); }
          100% { filter: drop-shadow(0 0 5px #FFD700); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
        .animate-pulse-slow { animation: pulse-slow 3s infinite; }
        .animate-pulse-slower { animation: pulse-slower 4s infinite; }
        .animate-glow { animation: glow 2s infinite; }
        .animate-float-1 { animation: float 2.2s ease-in-out infinite; }
        .animate-float-2 { animation: float 2.5s ease-in-out infinite 0.1s; }
        .animate-float-3 { animation: float 2.1s ease-in-out infinite 0.2s; }
        .animate-float-4 { animation: float 2.4s ease-in-out infinite 0.3s; }
        .animate-float-5 { animation: float 2.3s ease-in-out infinite 0.4s; }
        .animate-float-6 { animation: float 2.6s ease-in-out infinite 0.5s; }
        .animate-float-7 { animation: float 2.0s ease-in-out infinite 0.6s; }
        .animate-float-8 { animation: float 2.7s ease-in-out infinite 0.7s; }
        .animate-float-9 { animation: float 2.2s ease-in-out infinite 0.8s; }
        .animate-float-10 { animation: float 2.4s ease-in-out infinite 0.9s; }
        .animate-float-comma { animation: float 2.3s ease-in-out infinite 0.45s; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out; }
        .animate-bounce-subtle { animation: bounce-subtle 2s infinite; }
      `}</style>
    </>
  );
};

export default DongWuMenAction;
