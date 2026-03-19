
import React from 'react';
import { FRAGMENTS_DATA } from '../constants';

interface GalleryProps {
  unlockedIds: string[];
  onClose: () => void;
}

const Gallery: React.FC<GalleryProps> = ({ unlockedIds, onClose }) => {
  return (
    <div className="absolute inset-0 z-[110] bg-red-950/70 backdrop-blur-lg flex items-center justify-center p-6">
      <div className="bg-[#fdf6e3] w-full max-w-md max-h-[85vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl border-2 border-white/50 relative">
        {/* Decorative corner */}
        <div className="absolute top-0 right-0 w-24 h-24 opacity-10 pointer-events-none">
          <i className="fas fa-seedling text-8xl text-red-900"></i>
        </div>

        <div className="p-7 border-b border-red-100 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')]">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-black text-red-950">天赐文脉图鉴</h2>
              <p className="text-[10px] text-red-800/70 font-black tracking-[0.2em] uppercase mt-1">Tiancizhuang Heritage</p>
            </div>
            <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/50 flex items-center justify-center text-red-900 shadow-inner hover:bg-white transition-colors">
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-red-50/30">
          {Object.entries(FRAGMENTS_DATA).map(([id, info]) => {
            const isUnlocked = unlockedIds.includes(id);
            return (
              <div 
                key={id}
                className={`group p-4 rounded-2xl border-2 transition-all duration-500 ${isUnlocked ? 'bg-white border-red-200 shadow-md translate-y-0' : 'bg-gray-200/50 border-gray-300 grayscale opacity-60 translate-y-2'}`}
              >
                <div className="flex gap-4 items-start">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-inner transition-transform group-hover:rotate-6 ${isUnlocked ? 'bg-red-800 text-amber-100' : 'bg-gray-300 text-gray-500'}`}>
                    <i className={`fas ${isUnlocked ? 'fa-medal' : 'fa-lock'}`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-black text-base truncate ${isUnlocked ? 'text-red-950' : 'text-gray-500'}`}>{isUnlocked ? info.title : '未解之谜'}</h3>
                    <p className={`text-[11px] mt-1 leading-relaxed ${isUnlocked ? 'text-gray-600' : 'text-gray-400 font-medium'}`}>
                      {isUnlocked ? info.desc : '于校园中寻觅，解锁更多关于这片土地的记忆。'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="p-5 bg-red-900 text-white flex justify-between items-center shadow-inner">
          <div className="flex flex-col">
            <span className="text-[10px] opacity-70 font-bold uppercase">收集进度</span>
            <span className="text-xl font-black">{unlockedIds.length} / {Object.keys(FRAGMENTS_DATA).length}</span>
          </div>
          <div className="flex gap-1">
            {[...Array(Object.keys(FRAGMENTS_DATA).length)].map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i < unlockedIds.length ? 'bg-amber-400' : 'bg-white/20'}`}></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Gallery;
