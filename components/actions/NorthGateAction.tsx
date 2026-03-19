
import React, { useState, useRef, useEffect } from 'react';
import { RoleType } from '../../types';

interface ActionProps {
  role: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
  nickname?: string; // 添加可选属性
}

const NorthGateAction: React.FC<ActionProps> = ({ role, onComplete, onCancel }) => {
  const [inputValue, setInputValue] = useState('');
  const [isWriting, setIsWriting] = useState(false);

  // 画家专属状态
  const [cropPos, setCropPos] = useState({ x: 50, y: 50 }); // 百分比坐标
  const [isCaptured, setIsCaptured] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMapClick = (e: React.MouseEvent) => {
    if (isCaptured || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCropPos({ 
      x: Math.max(10, Math.min(90, x)), 
      y: Math.max(15, Math.min(85, y)) 
    });
  };

  // 1. 东吴儒生：行礼
  if (role === RoleType.CONFUCIAN) {
    return (
      <div className="absolute inset-0 bg-red-900/40 backdrop-blur-md flex items-center justify-center z-[200] p-6">
        <div className="bg-[#fdf6e3] p-8 rounded-3xl border-4 border-white shadow-2xl text-center animate-scale-in max-w-sm w-full">
          <div className="relative w-40 h-40 mx-auto mb-6">
            <div className="absolute inset-0 bg-red-800/10 rounded-full animate-ping opacity-20"></div>
            <div className="relative w-full h-full rounded-full border-4 border-red-800/30 overflow-hidden shadow-inner bg-white">
              <img 
                src="picture/dongwu rusheng/xingli.jpg" 
                alt="行礼" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://api.dicebear.com/7.x/initials/svg?seed=XingLi";
                }}
              />
            </div>
          </div>
          <h3 className="text-2xl font-black text-red-950 mb-2">见方塔而正衣冠</h3>
          <p className="text-xs text-red-900/60 mb-8 italic">“不学礼，无以立。面对先贤留下的古迹，理当肃穆。”</p>
          <button 
            onClick={() => onComplete('竹简书签', '长揖及地，古礼犹存。你感受到五百载文脉在胸中涌动。')}
            className="w-full bg-red-800 text-white py-4 rounded-2xl font-black text-lg shadow-xl hover:bg-red-900 transition-all active:scale-95"
          >
            恭敬行礼
          </button>
        </div>
      </div>
    );
  }

  // 2. 红楼才女：填词
  if (role === RoleType.TALENTED) {
    return (
      <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center z-[200] p-6">
        <div className="bg-[#fdf6e3] w-full max-w-sm p-8 rounded-2xl border-[12px] border-double border-red-800/20 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')]"></div>
          <div className="relative text-center">
            <i className="fas fa-envelope-open-text text-amber-800 text-4xl mb-4"></i>
            <div className="font-serif text-lg text-red-950 leading-loose mb-6">
              新门初启路迢迢，红楼望里遥。<br/>
              问君曾记旧时约，诗稿可曾烧？
            </div>
            <input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="请续写下半阙..."
              className="w-full bg-transparent border-b-2 border-red-800/30 py-2 px-4 text-center focus:outline-none focus:border-red-800 font-serif mb-6"
            />
            <button 
              onClick={() => onComplete('半阕词笺', '一字一句皆心迹，你的才情已随这封信笺，飘向红楼的某个窗口。')}
              className="w-full bg-red-800 text-white py-3 rounded-xl font-black shadow-lg"
            >
              封存信笺
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. 科研先锋：观察
  if (role === RoleType.PIONEER) {
    return (
      <div className="absolute inset-0 bg-blue-950/40 flex items-center justify-center z-[200] p-6 animate-fade-in">
        <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] border-2 border-white/50">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner">
              <i className="fas fa-microscope text-2xl"></i>
            </div>
            <div>
              <h4 className="font-black text-gray-900 text-lg">理工实验大楼观测</h4>
              <p className="text-[10px] text-blue-500 font-bold tracking-wider uppercase">Science & Engineering Building</p>
            </div>
          </div>

          <div className="w-full aspect-video rounded-2xl overflow-hidden mb-6 border border-gray-100 shadow-md bg-blue-50">
            <img 
              src="picture/keyan xianfeng/ligong lou.png" 
              alt="理工实验大楼" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=800";
              }}
            />
          </div>

          <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 mb-8">
            <div className="flex items-center gap-2 mb-2">
              <i className="fas fa-award text-amber-500 text-xs"></i>
              <span className="text-[10px] font-black text-blue-900 uppercase tracking-tighter">荣誉背景</span>
            </div>
            <p className="text-[11px] text-blue-800 leading-relaxed font-medium">
              该大楼于 <span className="text-blue-600 font-black">2002年荣获鲁班奖</span>，是中国建筑工程质量的最高荣誉。目前是计算机科学与技术学院教学科研办公所在地。
            </p>
          </div>

          <button 
            onClick={() => onComplete('科研笔记：建筑物理', '鲁班奖的品质代表了严谨的工匠精神。数据已录入，观测报告完成。')}
            className="w-full py-4 bg-blue-900 text-white text-sm font-black rounded-2xl shadow-xl hover:bg-blue-800 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <i className="fas fa-clipboard-check"></i>
            录入观测数据
          </button>
        </div>
      </div>
    );
  }

  // 4. 文星词人：咏志
  if (role === RoleType.POET) {
    return (
      <div className="absolute inset-0 bg-amber-900/30 backdrop-blur-md flex items-center justify-center z-[200] p-6">
        {!isWriting ? (
          <div className="bg-[#fdf6e3] rounded-[3rem] p-8 max-w-sm w-full shadow-[0_35px_60px_-15px_rgba(0,0,0,0.6)] border-4 border-white relative overflow-hidden animate-dialog-pop text-center">
            <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-amber-800 via-amber-600 to-amber-800"></div>
            
            {/* 北大门实景展示 */}
            <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden mb-8 shadow-xl border-2 border-amber-100">
              <img 
                src="picture/landmarks/北大门.jpg" 
                alt="北大门" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=1000";
                }}
              />
            </div>
            
            <h3 className="text-2xl font-black text-amber-950 mb-3 tracking-tight">校门题咏</h3>
            <p className="text-sm text-amber-900/70 mb-10 leading-relaxed italic font-medium px-4">
              “新门纳古韵，宏图续长虹。<br/>
              跨入这道山门，君之胸中是否已有了锦绣诗篇？”
            </p>
            
            <button 
              onClick={() => setIsWriting(true)}
              className="w-full py-5 bg-amber-700 text-white rounded-2xl font-black text-lg shadow-[0_10px_25px_rgba(180,83,9,0.3)] hover:bg-amber-800 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <i className="fas fa-feather-pointed text-amber-200"></i>
              吟咏留墨
            </button>
          </div>
        ) : (
          <div className="bg-[#fdf6e3] rounded-[3.5rem] p-10 max-w-sm w-full shadow-[0_40px_80px_-15px_rgba(0,0,0,0.7)] border-4 border-white animate-scale-in relative overflow-hidden text-center">
            {/* 背景纹理 */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] pointer-events-none"></div>

            {/* 词人思考/挥毫图片 - 圆形形式呈现 */}
            <div className="relative w-36 h-36 mx-auto mb-8">
              <div className="absolute inset-0 bg-amber-600/10 rounded-full animate-pulse blur-xl"></div>
              <div className="relative w-full h-full rounded-full border-4 border-amber-700/20 overflow-hidden shadow-2xl bg-white p-1">
                <img 
                  src="picture/wenxing ciren/思考.jpg" 
                  alt="词人思考" 
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800";
                  }}
                />
              </div>
            </div>

            <h3 className="text-xl font-black text-amber-950 mb-6 tracking-wider">挥毫题志</h3>

            <div className="bg-amber-50/50 p-1 rounded-2xl border-2 border-amber-100/50 mb-8 shadow-inner">
              <p className="text-[11px] text-amber-800/60 mb-2 font-black uppercase tracking-[0.2em] mt-2">请挥毫赋词，续写东吴新韵：</p>
              <textarea 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="新门启宏图，古韵纳长风..."
                className="w-full h-36 bg-transparent rounded-xl p-4 text-amber-950 font-serif italic text-lg leading-relaxed focus:outline-none transition-all resize-none shadow-none border-none text-center"
              />
            </div>

            <div className="flex flex-col gap-3">
              <button 
                disabled={!inputValue.trim()}
                onClick={() => onComplete('初秋绝句', '灵感如泉，落笔成篇。这首新词将伴随校门，见证往后的百年岁月。')}
                className={`w-full py-4 rounded-2xl font-black text-lg text-white shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${!inputValue.trim() ? 'bg-stone-300 grayscale cursor-not-allowed' : 'bg-amber-700 hover:bg-amber-800 shadow-amber-800/20'}`}
              >
                <i className="fas fa-inkwell"></i>
                落笔成篇
              </button>
              <button 
                onClick={() => setIsWriting(false)}
                className="w-full py-3 text-amber-900/50 text-xs font-black uppercase tracking-widest hover:text-amber-800 transition-colors"
              >
                重整思绪
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 5. 苏大志愿者：指路
  if (role === RoleType.VOLUNTEER) {
    return (
      <div className="absolute inset-0 bg-red-950/40 flex items-center justify-center z-[200] p-6 animate-fade-in">
        <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] border-2 border-white/50">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 shadow-inner">
              <i className="fas fa-person-walking-luggage text-2xl"></i>
            </div>
            <div>
              <h4 className="font-black text-gray-900 text-lg">路人咨询</h4>
              <p className="text-xs text-gray-400 font-medium">“请问同学，文星阁怎么走？”</p>
            </div>
          </div>

          <div className="w-full aspect-square rounded-2xl overflow-hidden mb-6 border border-gray-100 shadow-md bg-stone-50">
            <img 
              src="picture/suda zhiyuanzhe/zhilu.jpg" 
              alt="指路示意图" 
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1521791136064-7986c2923216?auto=format&fit=crop&q=80&w=800";
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {['直行方塔', '前方左转', '就在附近', '带您前往'].map(opt => (
              <button 
                key={opt}
                onClick={() => onComplete('志愿者徽章', '一个微笑、一次指引，温暖便这样传递开来。')}
                className="py-4 bg-red-50 text-red-900 text-sm font-black rounded-2xl border border-red-100 hover:bg-red-800 hover:text-white hover:scale-[1.02] active:scale-95 transition-all duration-300 shadow-sm"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 6. 银杏画家：速写
  if (role === RoleType.PAINTER) {
    return (
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-md z-[200] flex items-center justify-center p-6">
        <div className="bg-[#fdf6e3] w-full max-w-lg rounded-[3rem] p-8 shadow-[0_35px_70px_rgba(0,0,0,0.5)] border-4 border-white flex flex-col relative overflow-hidden animate-dialog-pop">
           {/* 顶部标题 */}
           <div className="flex justify-between items-center mb-6">
             <div>
               <h3 className="text-2xl font-black text-stone-800">校园采风 · 北校门</h3>
               <p className="text-[10px] text-stone-400 font-black tracking-widest uppercase mt-1">Heritage Sketching at North Gate</p>
             </div>
             <div className="w-12 h-12 bg-white rounded-2xl shadow-inner flex items-center justify-center text-amber-600">
               <i className="fas fa-palette"></i>
             </div>
           </div>

           {/* 交互核心区：实景图 + 可移动截取框 */}
           <div className="relative w-full aspect-video bg-stone-200 rounded-2xl overflow-hidden shadow-inner cursor-crosshair border-2 border-stone-200" 
                ref={containerRef}
                onClick={handleMapClick}>
             <img 
               src="picture/landmarks/北大门.jpg" 
               className={`w-full h-full object-cover transition-all duration-500 ${isCaptured ? 'brightness-50 grayscale' : 'brightness-100'}`}
               alt="北大门实景"
               onError={(e) => {
                 (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=1000";
               }}
             />

             {/* 实时截取框 */}
             {!isCaptured && (
               <div 
                 className="absolute w-40 h-32 border-2 border-amber-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.4)] pointer-events-none transition-all duration-300 ease-out"
                 style={{ 
                   left: `${cropPos.x}%`, 
                   top: `${cropPos.y}%`,
                   transform: 'translate(-50%, -50%)'
                 }}
               >
                 <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-amber-400"></div>
                 <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-amber-400"></div>
                 <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-amber-400"></div>
                 <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-amber-400"></div>
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[8px] text-amber-200 font-bold uppercase tracking-widest opacity-60">Capture Area</div>
               </div>
             )}

             {/* 截取后的结果展示 */}
             {isCaptured && (
               <div className="absolute inset-0 flex items-center justify-center animate-scale-in">
                 <div className="w-56 h-44 bg-white p-2 rounded-lg shadow-2xl border-2 border-amber-200 relative overflow-hidden rotate-2">
                   <div 
                     className="w-full h-full bg-cover bg-no-repeat"
                     style={{ 
                       backgroundImage: 'url("picture/yinxing huajia/北校门水墨画.jpg")',
                       backgroundPosition: `${cropPos.x}% ${cropPos.y}%`,
                       backgroundSize: '350%' // 模拟局部截取效果
                     }}
                   ></div>
                   <div className="absolute bottom-2 right-4 text-[10px] font-serif text-stone-600 opacity-60 italic">— 墨韵截取 —</div>
                 </div>
               </div>
             )}
           </div>

           <div className="mt-8 space-y-4">
             {!isCaptured ? (
               <>
                 <p className="text-xs text-stone-500 italic text-center font-medium">点击画面以移动取景框，捕捉最令你心动的建筑线条。</p>
                 <button 
                  onClick={() => setIsCaptured(true)}
                  className="w-full bg-stone-800 text-white py-4 rounded-2xl font-black text-lg shadow-xl hover:bg-stone-950 active:scale-95 transition-all flex items-center justify-center gap-3"
                 >
                   <i className="fas fa-camera-retro"></i>
                   定格构图
                 </button>
               </>
             ) : (
               <>
                 <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 mb-2">
                   <p className="text-xs text-amber-900/70 leading-relaxed font-medium">
                     “此处的建筑比例恰到好处，水墨的晕染完美捕捉了北校门的庄严与现代。这幅局部速写将成为我今日修行中最珍贵的笔墨。”
                   </p>
                 </div>
                 <div className="flex gap-3">
                   <button 
                    onClick={() => setIsCaptured(false)}
                    className="flex-1 py-4 bg-white text-stone-600 rounded-2xl font-black border-2 border-stone-100 hover:bg-stone-50 active:scale-95 transition-all"
                   >
                     重新取景
                   </button>
                   <button 
                    onClick={() => onComplete('北校门水墨速写', '笔墨传神，形神兼备。你成功将北校门的建筑之美定格为永恒的水墨瞬间。')}
                    className="flex-[2] bg-amber-700 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-amber-800 active:scale-95 transition-all flex items-center justify-center gap-2"
                   >
                     <i className="fas fa-save"></i>
                     保存画卷
                   </button>
                 </div>
               </>
             )}
           </div>

           {/* 底部装饰按钮 */}
           <button 
             onClick={onCancel}
             className="mt-6 text-[10px] text-stone-400 font-bold uppercase tracking-widest hover:text-stone-600 transition-colors"
           >
             暂罢画笔
           </button>
        </div>
      </div>
    );
  }

  return null;
};

export default NorthGateAction;
