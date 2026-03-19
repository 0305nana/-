
import React from 'react';
import { GameState, EraType } from '../types';
import { ROLES_METADATA } from '../constants';
import { getArtifactImage } from '../artifactImages';

/**
 * 左侧 HUD 组件：展示角色状态与修行任务
 */
export const Left: React.FC<{ 
  gameState: GameState; 
  onAvatarClick: () => void;
  onExitRequest: () => void;
  onArtifactClick: (item?: string) => void;
}> = ({ gameState, onAvatarClick, onExitRequest, onArtifactClick }) => {
  const currentRole = gameState.role ? ROLES_METADATA[gameState.role] : null;

  return (
    <div className="flex flex-col h-full">
      {/* 角色头像与基本信息 */}
      <div className="text-center mb-8">
        <div className="relative inline-block">
          <button 
            onClick={onAvatarClick}
            className="w-24 h-24 rounded-full border-4 border-red-800 shadow-xl overflow-hidden active:scale-95 transition-transform bg-white ring-4 ring-red-800/10"
          >
            <img 
              src={currentRole?.image || ""} 
              className="w-full h-full object-cover" 
              alt="角色头像"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${gameState.role}`;
              }}
            />
          </button>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-800 text-white text-[10px] px-3 py-1 rounded-full font-black shadow-lg whitespace-nowrap">
            {currentRole?.name || "未知身份"}
          </div>
        </div>
        <h2 className="mt-6 text-xl font-black text-red-950">{gameState.nickname}</h2>
      </div>

      <div className="space-y-8">
        {/* 正气值进度条 */}
        <div className="bg-white/50 rounded-2xl p-4 border border-red-800/10 shadow-inner">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-black text-red-800 flex items-center gap-1">
              <i className="fas fa-scroll"></i> 正气修为
            </span>
            <span className="text-xs font-bold text-red-900">{gameState.integrityPoints} / 70</span>
          </div>
          <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-red-600 to-red-800 transition-all duration-1000" 
              style={{ width: `${Math.min((gameState.integrityPoints / 70) * 100, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* 道具栏展示 */}
        <div className="bg-white/30 rounded-2xl p-4 border border-red-800/5">
          <h3 className="text-[10px] text-red-800 font-black uppercase tracking-widest mb-3">法宝道具</h3>
          <div className="grid grid-cols-4 gap-2">
             {gameState.inventory.length > 0 ? gameState.inventory.map(item => {
               const itemImage = getArtifactImage(item);
               return (
               <button
                 key={item}
                 onClick={() => onArtifactClick(item)}
                 className="w-8 h-8 rounded-lg bg-red-800/10 flex items-center justify-center text-red-800 shadow-inner group relative overflow-hidden active:scale-95 transition-transform"
                 aria-label={`查看法宝详情：${item}`}
               >
                 {itemImage ? (
                   <img
                     src={itemImage}
                     alt={item}
                     className="w-full h-full object-cover"
                   />
                 ) : (
                   <i className="fas fa-scroll text-[10px]"></i>
                 )}
                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[8px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap mb-1 transition-opacity">{item}</div>
               </button>
               );
             }) : (
               <div className="col-span-4 text-[8px] text-gray-400 text-center py-2">尚无所得</div>
             )}
          </div>
          <button
            onClick={() => onArtifactClick()}
            className="mt-3 w-full py-2 rounded-lg border border-red-800/20 text-red-800 text-[10px] font-black hover:bg-red-50 transition-colors"
          >
            查看法宝详情
          </button>
        </div>

        {/* 修行任务追踪器 */}
        <div className="relative p-4 bg-white/40 rounded-xl border-l-4 border-red-800 shadow-sm transition-all">
          <h3 className="text-[10px] text-red-800 font-black uppercase tracking-widest mb-2">当前修行</h3>
          <p className="text-sm font-bold text-gray-700 leading-tight">
            {gameState.currentTask}
          </p>
        </div>
      </div>

      <div className="mt-auto space-y-4">
        <button 
          onClick={onExitRequest}
          className="w-full py-3 rounded-xl border-2 border-red-800/20 text-red-800 text-xs font-black flex items-center justify-center gap-2 hover:bg-red-50 hover:border-red-800/40 transition-all"
        >
          <i className="fas fa-sign-out-alt"></i>
          退出游戏
        </button>
      </div>
    </div>
  );
};

/**
 * 右侧 HUD 组件：提供时空切换与系统功能入口
 */
export const Right: React.FC<{ 
  gameState: GameState; 
  onEraChange: (era: EraType) => void;
  onDiaryClick: () => void;
  onEndCultivationClick: () => void;
  diaryUnlocked: boolean;
  endCultivationUnlocked: boolean;
  diaryProgressText: string;
}> = ({ gameState, onEraChange, onDiaryClick, onEndCultivationClick, diaryUnlocked, endCultivationUnlocked, diaryProgressText }) => {
  const eraOptions = [
    {
      era: EraType.ERA_1900,
      title: '1900 · 东吴',
      subtitle: '褪银底片',
      icon: 'fa-camera-retro',
      swatch: 'linear-gradient(135deg, #6a4c36, #b38a62)',
    },
    {
      era: EraType.ERA_1952,
      title: '1952 · 苏师院',
      subtitle: '档案胶片',
      icon: 'fa-film',
      swatch: 'linear-gradient(135deg, #836245, #d0a97a)',
    },
    {
      era: EraType.ERA_MODERN,
      title: '现在 · 苏大',
      subtitle: '高清校景',
      icon: 'fa-star',
      swatch: 'linear-gradient(135deg, #5f85b7, #9fd1ff)',
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <h3 className="text-[10px] text-red-800 font-black uppercase tracking-widest mb-6 text-center">时空刻度尺</h3>
      
      <div className="flex flex-col gap-3 mb-12">
        {eraOptions.map(({ era, title, subtitle, icon, swatch }) => (
          <button
            key={era}
            onClick={() => onEraChange(era)}
            className={`w-full px-3 py-3 rounded-xl transition-all border-2 flex items-center justify-between gap-3 ${
              gameState.currentEra === era 
              ? 'bg-red-800 text-white border-red-800 shadow-lg scale-[1.02]' 
              : 'bg-white text-gray-500 border-gray-100 hover:border-red-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                gameState.currentEra === era ? 'bg-white/20' : 'bg-red-50'
              }`}>
                <i className={`fas ${icon} text-sm ${gameState.currentEra === era ? 'text-white' : 'text-red-800'}`}></i>
              </div>
              <div className="text-left min-w-0">
                <p className={`text-xs font-black leading-tight ${gameState.currentEra === era ? 'text-white' : 'text-red-900'}`}>{title}</p>
                <p className={`text-[10px] leading-tight mt-0.5 ${gameState.currentEra === era ? 'text-red-100' : 'text-gray-400'}`}>
                  {subtitle}
                </p>
              </div>
            </div>
            <span
              className={`w-5 h-5 rounded-full border ${gameState.currentEra === era ? 'border-white/60' : 'border-red-100'}`}
              style={{ background: swatch }}
            ></span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] text-red-800 font-black uppercase tracking-widest mb-4 text-center">修行系统</h3>

        <button
          onClick={onDiaryClick}
          className={`w-full p-4 rounded-2xl shadow-sm border-2 flex items-center gap-4 transition-all active:scale-95 group ${
            diaryUnlocked
              ? 'bg-white border-red-200 hover:border-red-500'
              : 'bg-gray-100 border-gray-200 hover:border-gray-300'
          }`}
        >
          <div
            className={`w-12 h-12 rounded-lg flex items-center justify-center shadow-inner overflow-hidden relative ${
              diaryUnlocked ? 'bg-red-50' : 'bg-gray-200'
            }`}
          >
            <img
              src="/picture/others/CultivationDiary/修行日记.png"
              alt="修行日记"
              className={`w-full h-full object-cover ${diaryUnlocked ? '' : 'grayscale opacity-70'}`}
            />
            {!diaryUnlocked && (
              <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-gray-700/85 text-white text-[9px] flex items-center justify-center">
                <i className="fas fa-lock"></i>
              </span>
            )}
          </div>
          <div className="text-left">
            <p className={`text-sm font-black leading-tight ${diaryUnlocked ? 'text-red-900' : 'text-gray-700'}`}>
              修行日记
              {diaryUnlocked && <span className="block text-xs mt-0.5">（已解锁）</span>}
            </p>
            <p className="text-[10px] text-gray-500">
              {diaryUnlocked ? '查看当前角色修行记录' : `解锁进度：${diaryProgressText}`}
            </p>
          </div>
        </button>

        {endCultivationUnlocked ? (
          <button
            onClick={onEndCultivationClick}
            className="w-full bg-white p-4 rounded-2xl shadow-sm border-2 border-amber-100 flex items-center gap-4 hover:border-amber-400 transition-all active:scale-95 group"
          >
            <div className="w-12 h-12 rounded-lg bg-amber-50 flex items-center justify-center shadow-inner group-hover:bg-amber-100 overflow-hidden">
              <img
                src="/picture/others/CultivationEnding/%E4%BF%AE%E8%A1%8C%E9%A1%BF%E6%82%9F%E5%9B%BE%E6%A0%87.png"
                alt="修行顿悟图标"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                draggable={false}
              />
            </div>
            <div className="text-left">
              <p className="text-sm font-black text-gray-800">修行顿悟</p>
              <p className="text-[10px] text-gray-400">进入文脉终章</p>
            </div>
          </button>
        ) : (
          <div className="w-full bg-gray-100 p-4 rounded-2xl shadow-sm border-2 border-gray-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center shadow-inner overflow-hidden">
              <img
                src="/picture/others/CultivationEnding/%E4%BF%AE%E8%A1%8C%E9%A1%BF%E6%82%9F%E5%9B%BE%E6%A0%87.png"
                alt="修行顿悟图标"
                className="w-full h-full object-cover grayscale opacity-60"
                draggable={false}
              />
            </div>
            <div className="text-left">
              <p className="text-sm font-black text-gray-700">修行顿悟</p>
              <p className="text-[10px] text-gray-500">
                {diaryUnlocked ? '请完整浏览修行日记后解锁' : '修行日记未解锁'}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto text-center py-6 border-t border-red-800/10">
        <p className="text-[10px] font-bold text-red-900/40 leading-loose italic tracking-[0.2em]">
          养天地正气 <br/> 法古今完人
        </p>
      </div>
    </div>
  );
};

export default { Left, Right };

