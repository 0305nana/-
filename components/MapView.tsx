
import React, { useState, useRef, useEffect } from 'react';
import { GameState, RoleType, GameMarker, EraType } from '../types';
import { SUDA_MARKERS, ROLES_METADATA } from '../constants';

interface MapViewProps {
  gameState: GameState;
  onVisit: (id: string) => void;
}

interface EraVisualPreset {
  title: string;
  subtitle: string;
  mapFilter: string;
  tintBackground: string;
  tintOpacity: number;
  tintBlendMode: React.CSSProperties['mixBlendMode'];
  textureBackground: string;
  textureOpacity: number;
  vignetteOpacity: number;
}

const ERA_VISUAL_PRESETS: Record<EraType, EraVisualPreset> = {
  [EraType.ERA_1900]: {
    title: '1900 · 东吴底片',
    subtitle: '褪银感老照片滤镜',
    mapFilter: 'grayscale(0.95) sepia(0.72) contrast(1.18) brightness(0.9) saturate(0.78)',
    tintBackground: 'linear-gradient(135deg, rgba(82,60,36,0.85), rgba(184,144,96,0.45))',
    tintOpacity: 0.26,
    tintBlendMode: 'multiply',
    textureBackground:
      'radial-gradient(circle at 1px 1px, rgba(70,52,35,0.35) 1px, transparent 0)',
    textureOpacity: 0.2,
    vignetteOpacity: 0.33,
  },
  [EraType.ERA_1952]: {
    title: '1952 · 档案胶片',
    subtitle: '暖色纪实胶片滤镜',
    mapFilter: 'sepia(0.42) contrast(1.15) brightness(0.94) saturate(0.93) hue-rotate(-8deg)',
    tintBackground: 'linear-gradient(160deg, rgba(110,78,44,0.55), rgba(236,202,147,0.28))',
    tintOpacity: 0.22,
    tintBlendMode: 'multiply',
    textureBackground:
      'repeating-linear-gradient(0deg, rgba(130,96,58,0.12), rgba(130,96,58,0.12) 1px, transparent 1px, transparent 3px)',
    textureOpacity: 0.18,
    vignetteOpacity: 0.22,
  },
  [EraType.ERA_MODERN]: {
    title: '现在 · 高清校景',
    subtitle: '清晰自然校景滤镜',
    mapFilter: 'saturate(1.08) contrast(1.05) brightness(1.01)',
    tintBackground: 'linear-gradient(145deg, rgba(210,232,255,0.2), rgba(255,255,255,0))',
    tintOpacity: 0.15,
    tintBlendMode: 'soft-light',
    textureBackground:
      'radial-gradient(circle at 1px 1px, rgba(180,206,230,0.22) 1px, transparent 0)',
    textureOpacity: 0.08,
    vignetteOpacity: 0.1,
  },
};

const MapView: React.FC<MapViewProps> = ({ gameState, onVisit }) => {
  // 修改初始位置为北校门左侧 (x: 40.00)
  const [charPos, setCharPos] = useState({ x: 40.00, y: 5.52 }); 
  const [targetId, setTargetId] = useState<string | null>(null);
  const [isEraTransitioning, setIsEraTransitioning] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const CAMPUS_MAP_URL = "suda_map.jpg"; 
  const eraVisual = ERA_VISUAL_PRESETS[gameState.currentEra];

  // 根据 Y 坐标对地标进行排序（从上到下）
  const sortedMarkers = [...SUDA_MARKERS].sort((a, b) => a.y - b.y);

  // 核心逻辑：判断地标是否解锁
  const isMarkerUnlocked = (markerId: string) => {
    // 找到当前地标在排序列表中的索引
    const currentIndex = sortedMarkers.findIndex(m => m.id === markerId);
    if (currentIndex === 0) return true; // 第一个地标（北校门）默认解锁

    // 检查排序列表中，当前地标之前的所有地标是否都已在 visitedMarkers 中
    for (let i = 0; i < currentIndex; i++) {
      if (!gameState.visitedMarkers.includes(sortedMarkers[i].id)) {
        return false;
      }
    }
    return true;
  };

  const handleMarkerClick = (marker: GameMarker, e: React.MouseEvent) => {
    e.stopPropagation(); 
    
    // 如果地标未解锁，则拦截交互
    if (!isMarkerUnlocked(marker.id)) {
      return; 
    }

    setTargetId(marker.id); 
    setCharPos({ x: marker.x, y: marker.y });
    setTimeout(() => {
      onVisit(marker.id);
    }, 600);
  };

  useEffect(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const mapHeight = container.scrollHeight;
      const targetY = (charPos.y / 100) * mapHeight;
      const centerY = container.clientHeight / 2;
      
      container.scrollTo({
        top: targetY - centerY,
        behavior: 'smooth'
      });
    }
  }, [charPos]);

  useEffect(() => {
    setIsEraTransitioning(true);
    const timer = window.setTimeout(() => setIsEraTransitioning(false), 550);
    return () => window.clearTimeout(timer);
  }, [gameState.currentEra]);

  // 获取当前角色的图片
  const currentRoleImage = gameState.role ? ROLES_METADATA[gameState.role].image : '';

  return (
    <div 
      ref={scrollContainerRef}
      className="relative w-full h-full overflow-y-auto overflow-x-hidden select-none bg-[#fdf6e3] scrollbar-hide"
    >
      <div className="relative w-full">
        <img 
          src={CAMPUS_MAP_URL} 
          alt="Campus Map"
          className="w-full h-auto block transition-all duration-1000"
          style={{ filter: eraVisual.mapFilter }}
          onLoad={() => {
            // 确保初次加载时定位正确
            setCharPos(prev => ({ ...prev }));
          }}
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1592595894029-10037384d336?auto=format&fit=crop&q=80&w=1000";
          }}
        />

        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700"
          style={{
            background: eraVisual.tintBackground,
            opacity: eraVisual.tintOpacity,
            mixBlendMode: eraVisual.tintBlendMode,
          }}
        ></div>
        <div
          className="absolute inset-0 pointer-events-none era-grain transition-opacity duration-700"
          style={{
            backgroundImage: eraVisual.textureBackground,
            backgroundSize: gameState.currentEra === EraType.ERA_1952 ? '100% 4px' : '10px 10px',
            opacity: eraVisual.textureOpacity,
          }}
        ></div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.72) 100%)',
            opacity: eraVisual.vignetteOpacity,
          }}
        ></div>
        <div className="absolute top-3 left-3 md:top-4 md:left-4 z-[30] pointer-events-none">
          <div className="px-3 py-2 rounded-xl bg-[#fffaf0]/80 backdrop-blur-[2px] border border-white/70 shadow-md">
            <p className="text-[10px] tracking-wider font-black text-red-900/80 uppercase">时空滤镜</p>
            <p className="text-xs md:text-sm font-black text-red-950 leading-tight">{eraVisual.title}</p>
            <p className="text-[10px] text-red-900/60 mt-0.5">{eraVisual.subtitle}</p>
          </div>
        </div>
        {isEraTransitioning && (
          <div className="absolute inset-0 pointer-events-none z-[25] era-flash"></div>
        )}

        {/* 地标锚点展示 */}
        {SUDA_MARKERS.map((marker: GameMarker) => {
          const unlocked = isMarkerUnlocked(marker.id);
          const isNextToUnlock = !unlocked && (sortedMarkers.findIndex(m => m.id === marker.id) > 0 && isMarkerUnlocked(sortedMarkers[sortedMarkers.findIndex(m => m.id === marker.id) - 1].id));
          const visited = gameState.visitedMarkers.includes(marker.id);

          return (
            <div 
              key={marker.id}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 z-10 
                ${!unlocked ? 'cursor-not-allowed grayscale opacity-60' : 'cursor-pointer group hover:z-[60]'}`}
              style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
              onClick={(e) => handleMarkerClick(marker, e)}
            >
              <div className={`${unlocked && !visited ? 'animate-bounce-slow' : ''} flex flex-col items-center relative`}>
                
                {/* 引导特效：如果是当前最该访问的地标（未解锁地标中的第一个） */}
                {(marker.id === 'north-gate' && !visited) || (unlocked && !visited) ? (
                  <div className="absolute inset-0 -m-4 rounded-full border-4 border-amber-400 animate-ping opacity-30"></div>
                ) : null}

                <div className={`w-12 h-12 rounded-full border-[3px] border-white shadow-[0_8px_20px_rgba(0,0,0,0.3)] flex items-center justify-center overflow-hidden relative transition-all duration-300 ease-out origin-center 
                  ${!unlocked ? 'bg-stone-400' : visited ? 'bg-stone-600' : 'bg-red-900 group-hover:scale-[1.33] group-active:scale-95'}`}>
                  {marker.imageUrl ? (
                    <img 
                      src={marker.imageUrl} 
                      alt={marker.name}
                      className={`w-full h-full object-cover transition-transform duration-500 ${unlocked ? 'group-hover:scale-110' : ''}`}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        const parent = target.parentElement;
                        if (parent && !parent.querySelector('.fallback-icon')) {
                          const icon = document.createElement('i');
                          icon.className = `fas ${marker.icon} text-white text-base fallback-icon`;
                          parent.appendChild(icon);
                        }
                      }}
                    />
                  ) : (
                    <i className={`fas ${marker.icon} text-white text-base`}></i>
                  )}
                  
                  {/* 锁定图标遮罩 */}
                  {!unlocked && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <i className="fas fa-lock text-white/70 text-xs"></i>
                    </div>
                  )}

                  {/* 已访问标识 */}
                  {visited && (
                    <div className="absolute inset-0 bg-red-900/20 flex items-center justify-center">
                      <i className="fas fa-check text-white text-[10px] drop-shadow-md"></i>
                    </div>
                  )}
                </div>

                <div className={`mt-2 px-2.5 py-0.5 font-black text-[10px] rounded-full shadow-lg transition-all duration-300 border border-white/20 whitespace-nowrap 
                  ${!unlocked ? 'bg-stone-500 text-stone-200' : visited ? 'bg-stone-700 text-white opacity-80' : 'bg-red-900 text-white opacity-90 group-hover:translate-y-3 group-hover:opacity-100 group-hover:text-[11px]'}`}>
                  {!unlocked ? '尚未解锁' : marker.name}
                </div>
              </div>
            </div>
          );
        })}

        {/* 角色形象：使用所选角色的立绘 */}
        <div 
          className="absolute z-[50] transition-all duration-1000 ease-in-out transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ left: `${charPos.x}%`, top: `${charPos.y}%` }}
        >
          <div className="w-16 h-16 bg-white p-1 rounded-full border-2 border-red-800 shadow-2xl overflow-hidden animate-float ring-4 ring-white/30">
            <img 
              src={currentRoleImage} 
              className="w-full h-full object-cover rounded-full"
              alt="Avatar"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${gameState.role}`;
              }}
            />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .animate-bounce-slow { animation: bounce-slow 3s infinite ease-in-out; }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float { animation: float 3s infinite ease-in-out; }
        @keyframes grain-shift {
          0% { transform: translate(0, 0); }
          25% { transform: translate(-1.5%, 1%); }
          50% { transform: translate(1%, -1%); }
          75% { transform: translate(1.5%, 1.5%); }
          100% { transform: translate(0, 0); }
        }
        .era-grain { animation: grain-shift 8s steps(8) infinite; }
        @keyframes era-flash {
          0% { opacity: 0; }
          25% { opacity: 0.32; }
          100% { opacity: 0; }
        }
        .era-flash {
          background: radial-gradient(circle at 50% 40%, rgba(255,250,230,0.8), rgba(255,255,255,0) 60%);
          animation: era-flash 0.55s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default MapView;
