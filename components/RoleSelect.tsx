
import React from 'react';
import { RoleType } from '../types';
import { ROLES_METADATA } from '../constants';

interface RoleSelectProps {
  onSelect: (role: RoleType) => void;
}

const RoleSelect: React.FC<RoleSelectProps> = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-[#fdf6e3] py-4 px-4 relative overflow-hidden">
      {/* 基础背景纹理 */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] opacity-60 pointer-events-none fixed"></div>
      
      {/* 侧边装饰：竖排书法文字 */}
      <div className="hidden lg:block absolute left-12 top-1/2 -translate-y-1/2 select-none opacity-20 pointer-events-none">
        <div className="flex flex-col items-center">
          <div className="text-5xl font-black text-red-900 writing-vertical py-4 border-y border-red-900/30">养天地正气</div>
          <div className="mt-8 w-12 h-12 border-2 border-red-900 flex items-center justify-center text-red-900 font-black text-xl">正</div>
        </div>
      </div>
      <div className="hidden lg:block absolute right-12 top-1/2 -translate-y-1/2 select-none opacity-20 pointer-events-none">
        <div className="flex flex-col items-center">
          <div className="text-5xl font-black text-red-900 writing-vertical py-4 border-y border-red-900/30">法古今完人</div>
          <div className="mt-8 w-12 h-12 border-2 border-red-900 rounded-full flex items-center justify-center text-red-900 font-black text-xl">完</div>
        </div>
      </div>

      {/* 动态飘落的枫叶装饰物 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div 
            key={i} 
            className="maple-leaf absolute bg-orange-800/25 w-4 h-4"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-10%`,
              animation: `fall ${7 + Math.random() * 6}s linear infinite`,
              animationDelay: `${Math.random() * 5}s`,
              transform: `rotate(${Math.random() * 360}deg)`
            }}
          />
        ))}
      </div>

      {/* 顶部标题区 */}
      <div className="relative z-10 text-center mb-4 animate-fade-in shrink-0 -mt-4 md:-mt-8">
        <div className="flex items-center justify-center gap-4 mb-1">
          <div className="h-px w-8 bg-red-800/30"></div>
          <span className="text-red-800 text-[9px] md:text-[10px] font-black tracking-widest uppercase">Select Your Path</span>
          <div className="h-px w-8 bg-red-800/30"></div>
        </div>
        <h2 className="text-3xl md:text-4xl font-black text-red-950 mb-1 drop-shadow-sm">选择修行身份</h2>
        <div className="w-12 h-0.5 bg-red-800 mx-auto rounded-full mb-2 shadow-sm"></div>
        <p className="text-red-900/60 text-[10px] md:text-xs font-medium tracking-[0.1em] italic">
          “ 身份决定了您在校园漫步时的姿态与心境 ”
        </p>
      </div>

      {/* 核心内容区 */}
      <div className="relative z-10 p-1">
        {/* 四角传统云纹装饰 */}
        <div className="absolute -top-6 -left-6 w-12 h-12 border-t-2 border-l-2 border-red-800/20 pointer-events-none"></div>
        <div className="absolute -bottom-6 -right-6 w-12 h-12 border-b-2 border-r-2 border-red-800/20 pointer-events-none"></div>

        <div className="grid grid-cols-3 gap-3 md:gap-5 max-w-3xl w-full px-2">
          {Object.entries(ROLES_METADATA).map(([role, meta], index) => (
            <button 
              key={role}
              onClick={() => onSelect(role as RoleType)}
              className="group relative bg-white rounded-xl md:rounded-[1.5rem] overflow-hidden shadow-[0_12px_30px_rgba(153,27,27,0.08)] border-2 border-red-50 hover:border-red-800 transition-all duration-500 hover:-translate-y-2 animate-elegant-entrance"
              style={{ animationDelay: `${index * 120}ms` }}
            >
              {/* 角色立绘容器 */}
              <div className="aspect-[5/6] relative overflow-hidden bg-stone-100">
                <img 
                  src={meta.image} 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                  alt={meta.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`;
                  }}
                />
                
                {/* 动态微光扫过效果 */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>

                {/* 底部信息遮罩 */}
                <div className="absolute inset-0 bg-gradient-to-t from-red-950/90 via-red-950/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
                
                <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 text-left">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 group-hover:animate-pulse"></div>
                    <h3 className="text-xs md:text-lg font-black text-white leading-none">{meta.name}</h3>
                  </div>
                  <p className="text-white/70 text-[7px] md:text-[10px] leading-tight line-clamp-1 md:line-clamp-2 opacity-0 md:opacity-80 group-hover:opacity-100 transition-opacity">
                    {meta.desc}
                  </p>
                </div>
              </div>

              {/* 选中装饰框 */}
              <div className="absolute inset-0 border-2 border-amber-400/0 group-hover:border-amber-400/40 transition-colors pointer-events-none"></div>

              {/* 选中指示器 */}
              <div className="absolute top-2 right-2 md:top-3 md:right-3 w-6 h-6 md:w-8 md:h-8 border-2 border-white/50 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-50 group-hover:scale-100">
                <div className="bg-red-800 text-white text-[8px] md:text-[10px] font-black px-1 leading-none py-0.5">选定</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <style>{`
        .writing-vertical {
          writing-mode: vertical-rl;
          text-orientation: upright;
          letter-spacing: 0.5em;
        }

        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-15px); filter: blur(4px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        
        @keyframes elegant-entrance {
          from { 
            opacity: 0; 
            transform: translateY(40px) scale(0.95); 
            filter: blur(12px);
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
            filter: blur(0);
          }
        }

        @keyframes fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }

        .animate-fade-in { animation: fade-in 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
        .animate-elegant-entrance { 
          opacity: 0;
          animation: elegant-entrance 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; 
        }
        
        .maple-leaf {
          clip-path: polygon(50% 0%, 65% 20%, 95% 20%, 80% 45%, 100% 70%, 70% 70%, 50% 100%, 30% 70%, 0% 70%, 20% 45%, 5% 20%, 35% 20%);
        }
      `}</style>
    </div>
  );
};

export default RoleSelect;
