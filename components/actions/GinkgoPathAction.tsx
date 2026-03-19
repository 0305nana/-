import React, { useState, useEffect, useRef } from 'react';
import { RoleType } from '../../types';

interface GinkgoPathActionProps {
  role?: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
}

type GameStage = 'INVITATION' | 'PLAYING' | 'SUCCESS' | 'FAIL';

interface FallingLeaf {
  id: number;
  left: number;
  delay: number;
  size: number;
  drift: number;
  duration: number;
  rotateStart: number;
  rotateEnd: number;
  image: string;
}

const GINKGO_LEAF_IMAGES = [
  '/picture/others/yinxinglu/银杏树叶1.png',
  '/picture/others/yinxinglu/银杏树叶2.png',
  '/picture/others/yinxinglu/银杏树叶3.png',
  '/picture/others/yinxinglu/银杏树叶4.png',
  '/picture/others/yinxinglu/银杏树叶5.png',
  '/picture/others/yinxinglu/银杏树叶6.png',
  '/picture/others/yinxinglu/银杏树叶7.png',
  '/picture/others/yinxinglu/银杏树叶8.png',
];

const GINKGO_ICON_IMAGE = '/picture/others/yinxinglu/%E9%93%B6%E6%9D%8F%E6%A0%91%E5%8F%B6%E5%9B%BE%E6%A0%87.png';

const GinkgoPathAction: React.FC<GinkgoPathActionProps> = ({ onComplete, onCancel }) => {
  const [stage, setStage] = useState<GameStage>('INVITATION');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [leaves, setLeaves] = useState<FallingLeaf[]>([]);
  
  // 用于生成唯一叶片ID
  const leafIdCounter = useRef(0);
  
  // 音频 Refs
  const clickAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);

  const totalNeeded = 5;

  // 1. 初始化音效与背景音
  useEffect(() => {
    // 树叶点击音效 (保留原来的点击反馈)
    clickAudioRef.current = new Audio('/picture/others/ginkgo/leaf-snap.mp3'); 
    
    // 背景环境音：银杏路树叶落下声音
    bgmAudioRef.current = new Audio('/picture/others/yinxinglu/树叶落下声音.MP3');
    bgmAudioRef.current.loop = true; // 设置循环播放

    // 组件卸载时清理并停止音乐
    return () => {
      if (bgmAudioRef.current) {
        bgmAudioRef.current.pause();
        bgmAudioRef.current.src = '';
      }
    };
  }, []);

  // 播放点击音效
  const playSnapSound = () => {
    if (clickAudioRef.current) {
      clickAudioRef.current.currentTime = 0;
      clickAudioRef.current.play().catch(() => {});
    }
  };

  // 停止背景音乐
  const stopBGM = () => {
    if (bgmAudioRef.current) {
      bgmAudioRef.current.pause();
    }
  };

  // 2. 游戏倒计时与结算逻辑
  useEffect(() => {
    if (stage === 'PLAYING') {
      if (timeLeft > 0 && score < totalNeeded) {
        const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
        return () => clearTimeout(timer);
      } else if (score >= totalNeeded) {
        stopBGM(); // 成功时停止背景音
        setStage('SUCCESS');
      } else if (timeLeft <= 0) {
        stopBGM(); // 失败时停止背景音
        setStage('FAIL');
      }
    }
  }, [timeLeft, score, stage]);

  // 3. 动态生成飘落的叶片
  useEffect(() => {
    if (stage === 'PLAYING' && timeLeft > 0 && score < totalNeeded) {
      // 最后 5 秒加快刷新频率，避免尾段出现“无叶可点”的空窗
      const spawnInterval = timeLeft <= 5 ? 420 : 700;
      const maxLeaves = timeLeft <= 5 ? 10 : 8;
      const generator = setInterval(() => {
        setLeaves((prev) => {
          if (prev.length >= maxLeaves) return prev;
          leafIdCounter.current += 1;
          return [
            ...prev,
            {
              id: leafIdCounter.current,
              left: 8 + Math.random() * 84,
              delay: Math.random() * 0.5,
              size: 36 + Math.random() * 36,
              drift: 10 + Math.random() * 26,
              duration: 3.1 + Math.random() * 1.9,
              rotateStart: -24 + Math.random() * 48,
              rotateEnd: 180 + Math.random() * 160,
              image: GINKGO_LEAF_IMAGES[Math.floor(Math.random() * GINKGO_LEAF_IMAGES.length)],
            }
          ];
        });
      }, spawnInterval);
      return () => clearInterval(generator);
    }
  }, [stage, timeLeft, score]);

  // 点击叶片
  const handleLeafClick = (id: number) => {
    playSnapSound();
    setScore((s) => s + 1);
    setLeaves((prev) => prev.filter((leaf) => leaf.id !== id));
  };

  // 动画落地后自动移除，防止“看不见但占位”导致后续不再刷叶
  const handleLeafAnimationEnd = (id: number) => {
    setLeaves((prev) => prev.filter((leaf) => leaf.id !== id));
  };

  // 开始游戏并播放背景音
  const handleStart = () => {
    setScore(0);
    setTimeLeft(15);
    setLeaves([]);
    setStage('PLAYING');
    
    // 播放背景音效
    if (bgmAudioRef.current) {
      bgmAudioRef.current.currentTime = 0;
      bgmAudioRef.current.play().catch(e => console.log('BGM Play failed:', e));
    }
  };

  // 处理主动退出/取消
  const handleCancelAction = () => {
    stopBGM();
    onCancel();
  };

  // 领取奖励
  const handleClaimReward = () => {
    stopBGM();
    onComplete(
      '银杏书笺',
      '一枚塑封的银杏叶标本书签，叶片完整金黄，下方系着红色丝线。书签背面印有一行小字：“某年某月某日，于苏大银杏路拾得。”'
    );
  };

  return (
    <div className="absolute inset-0 z-[200] bg-stone-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      
      {/* 阶段一：邀请函 */}
      {stage === 'INVITATION' && (
        <div className="relative w-full max-w-md bg-[#F4EEDF] p-8 md:p-12 shadow-2xl rounded-sm border-2 border-[#DCD3C0] animate-fade-in overflow-hidden">
          {/* 背景修饰 */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'multiply' }}></div>
          <div className="absolute -top-10 -right-10 text-9xl text-[#DCD3C0] opacity-20"><i className="fas fa-leaf"></i></div>
          <div className="absolute bottom-10 left-4 w-12 h-12 border border-[#8B3A3A]/20 rounded-full"></div>
          
          <div className="relative z-10 flex flex-col items-center">
            <span className="text-[#8B3A3A] font-bold tracking-[0.3em] text-xs mb-6 border-b border-[#8B3A3A]/30 pb-2">「银杏拾光」雅集</span>
            
            <div className="text-stone-700 font-serif text-lg leading-[2.5] text-center mb-10 space-y-2">
              <p>银杏金黄时，故人踏叶来。</p>
              <p>百年银杏路，今为君而开。</p>
              <br/>
              <p className="text-sm">诚邀您参与拾叶雅集，</p>
              <p className="text-sm text-[#8B3A3A] font-bold">在十五息间，拾取五片落叶。</p>
              <p className="text-sm">所得秋光，可入诗、入画、入心怀。</p>
            </div>

            <div className="w-full flex justify-end mb-10">
              <span className="text-stone-500 font-serif text-xs italic">— 苏大文脉 · 银杏路</span>
            </div>

            <div className="flex gap-4">
              <button onClick={handleCancelAction} className="px-6 py-2 text-stone-500 hover:bg-stone-200 transition-colors rounded-sm text-sm">
                谢绝
              </button>
              <button 
                onClick={handleStart}
                className="px-8 py-2 bg-[#8B3A3A] text-white font-serif tracking-widest rounded-sm shadow-md hover:bg-[#6b2c2c] hover:shadow-lg transition-all hover:-translate-y-0.5"
              >
                欣然前往
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 阶段二：互动游戏 */}
      {stage === 'PLAYING' && (
        <div className="relative w-full h-full max-w-4xl bg-stone-900 rounded-xl overflow-hidden shadow-2xl border-4 border-stone-800 animate-fade-in">
          {/* 实景背景 */}
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-80"
            style={{ backgroundImage: 'url(/picture/others/yinxinglu/银杏路.jpg)' }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none"></div>

          {/* 顶部状态栏 */}
          <div className="absolute top-6 left-0 w-full px-8 flex justify-between items-center z-20">
            <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 flex flex-col items-center">
              <span className="text-white/60 text-[10px] tracking-wider mb-1">倒计时</span>
              <span className={`font-mono text-2xl font-black ${timeLeft <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}>
                {timeLeft}<span className="text-sm">s</span>
              </span>
            </div>
            
            <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 flex flex-col items-center">
              <span className="text-white/60 text-[10px] tracking-wider mb-1">已拾取</span>
              <span className="font-mono text-2xl font-black text-amber-400">
                {score} <span className="text-white/40 text-sm">/ {totalNeeded}</span>
              </span>
            </div>
          </div>

          <div className="absolute top-24 w-full text-center z-10 pointer-events-none">
            <p className="text-white/70 font-serif tracking-widest text-sm drop-shadow-md">点击飘落的银杏，留住百年秋光</p>
          </div>

          {/* 飘落的叶片容器 */}
          <div className="absolute inset-0 z-10 overflow-hidden">
            {leaves.map((leaf) => (
              <button
                key={leaf.id}
                className="absolute animate-leaf-fall focus:outline-none"
                style={{ 
                  left: `${leaf.left}%`, 
                  top: '-12%',
                  width: `${leaf.size}px`,
                  height: `${leaf.size}px`,
                  animationDelay: `${leaf.delay}s`,
                  animationDuration: `${leaf.duration}s`,
                  ['--leaf-drift' as string]: `${leaf.drift}px`,
                  ['--leaf-rotate-start' as string]: `${leaf.rotateStart}deg`,
                  ['--leaf-rotate-end' as string]: `${leaf.rotateEnd}deg`,
                }}
                onClick={() => handleLeafClick(leaf.id)}
                onAnimationEnd={() => handleLeafAnimationEnd(leaf.id)}
              >
                <img
                  src={leaf.image}
                  alt="银杏叶"
                  className="w-full h-full object-contain drop-shadow-[0_5px_15px_rgba(251,191,36,0.45)] transform hover:scale-125 transition-transform select-none pointer-events-none"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 阶段三：结算面板 (成功/失败) */}
      {(stage === 'SUCCESS' || stage === 'FAIL') && (
        <div className="relative w-full max-w-sm bg-[#F9F7F1] p-8 shadow-2xl rounded-sm border-2 border-[#DCD3C0] animate-dialog-pop flex flex-col items-center text-center">
          
          {stage === 'SUCCESS' ? (
            <>
              <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mb-6 shadow-inner border border-amber-200 relative overflow-hidden">
                <div className="absolute inset-0 animate-ping-slow bg-amber-400/20 rounded-full"></div>
                <img
                  src={GINKGO_ICON_IMAGE}
                  alt="银杏树叶图标"
                  className="w-full h-full object-cover relative z-10"
                  draggable={false}
                />
              </div>
              <h3 className="text-2xl font-black text-stone-800 font-serif mb-4">秋光满袖</h3>
              <p className="text-stone-600 font-serif leading-relaxed mb-8">
                “五叶齐收，秋光满袖。<br/>你的银杏书笺已备好。”
              </p>
              <button 
                onClick={handleClaimReward}
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-[#8B3A3A] text-white rounded-full font-bold tracking-widest hover:shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <i className="fas fa-envelope-open-text"></i> 收下「银杏书笺」
              </button>
            </>
          ) : (
            <>
              <div className="w-20 h-20 bg-stone-200 rounded-full flex items-center justify-center mb-6 shadow-inner border border-stone-300 overflow-hidden">
                <img
                  src={GINKGO_ICON_IMAGE}
                  alt="银杏树叶图标"
                  className="w-full h-full object-cover grayscale"
                  draggable={false}
                />
              </div>
              <h3 className="text-2xl font-black text-stone-800 font-serif mb-4">稍纵即逝</h3>
              <p className="text-stone-600 font-serif leading-relaxed mb-8">
                “风过叶落，稍纵即逝。<br/>仅拾得 {score} 片，可要再试一次？”
              </p>
              <div className="w-full flex flex-col gap-3">
                <button 
                  onClick={handleStart}
                  className="w-full py-3 bg-[#8B3A3A] text-white rounded-full font-bold tracking-widest hover:bg-[#6b2c2c] transition-colors"
                >
                  <i className="fas fa-redo mr-2"></i> 再试一次
                </button>
                <button 
                  onClick={handleCancelAction}
                  className="w-full py-3 text-stone-500 hover:bg-stone-200 rounded-full font-bold tracking-widest transition-colors"
                >
                  暂且作罢
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* 动画样式 */}
      <style>{`
        @keyframes fade-in { 
          from { opacity: 0; } 
          to { opacity: 1; } 
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }

        @keyframes dialog-pop {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-dialog-pop { animation: dialog-pop 0.4s ease-out forwards; }

        /* 逼真的落叶动画：下落 + 左右摇摆 + 自身旋转 */
        @keyframes leaf-fall {
          0% { transform: translateY(0) translateX(0) rotate(var(--leaf-rotate-start, 0deg)); opacity: 0; }
          10% { opacity: 1; }
          25% { transform: translateY(22vh) translateX(calc(var(--leaf-drift, 16px) * -1)) rotate(calc(var(--leaf-rotate-start, 0deg) + 60deg)); }
          50% { transform: translateY(52vh) translateX(var(--leaf-drift, 16px)) rotate(calc(var(--leaf-rotate-start, 0deg) + 120deg)); }
          75% { transform: translateY(82vh) translateX(calc(var(--leaf-drift, 16px) * -0.7)) rotate(calc(var(--leaf-rotate-start, 0deg) + 180deg)); opacity: 1; }
          100% { transform: translateY(112vh) translateX(calc(var(--leaf-drift, 16px) * 0.4)) rotate(var(--leaf-rotate-end, 240deg)); opacity: 0; }
        }
        .animate-leaf-fall { 
          animation: leaf-fall linear forwards; 
          will-change: transform, opacity;
        }

        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 1; }
          75%, 100% { transform: scale(2); opacity: 0; }
        }
        .animate-ping-slow { animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
      `}</style>
    </div>
  );
};

export default GinkgoPathAction;
