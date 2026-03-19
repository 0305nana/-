import React, { useEffect, useMemo, useState } from 'react';
import {
  getArtifactDescription,
  getArtifactDisplayName,
  getArtifactImage,
  getArtifactLocation,
} from '../artifactImages';

interface ArtifactDetailsProps {
  inventory: string[];
  initialItem?: string | null;
  onClose: () => void;
}

const ArtifactDetails: React.FC<ArtifactDetailsProps> = ({ inventory, initialItem, onClose }) => {
  const ownedArtifacts = useMemo(() => {
    const seen = new Set<string>();
    return inventory.filter((item) => {
      if (seen.has(item)) return false;
      seen.add(item);
      return true;
    });
  }, [inventory]);

  const nextInitial = useMemo(() => {
    if (initialItem && ownedArtifacts.includes(initialItem)) return initialItem;
    return ownedArtifacts[0] || null;
  }, [initialItem, ownedArtifacts]);

  const [activeItem, setActiveItem] = useState<string | null>(nextInitial);

  useEffect(() => {
    setActiveItem(nextInitial);
  }, [nextInitial]);

  const activeImage = activeItem ? getArtifactImage(activeItem) : null;
  const activeName = activeItem ? getArtifactDisplayName(activeItem) : '';
  const activeLocation = activeItem ? getArtifactLocation(activeItem) : '';
  const activeDescription = activeItem ? getArtifactDescription(activeItem) : '';

  return (
    <div className="fixed inset-0 z-[1300] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-[1020px] max-h-[82vh] rounded-[2rem] overflow-hidden border-[3px] border-[#6f4627] shadow-[0_35px_70px_rgba(0,0,0,0.5)] flex flex-col bg-gradient-to-b from-[#d8b489] via-[#cda274] to-[#b98555]">
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 w-44 h-11 rounded-t-2xl rounded-b-md bg-gradient-to-b from-[#8f5d3a] to-[#774a2d] border-2 border-[#5b3721] shadow-[0_10px_20px_rgba(0,0,0,0.35)] pointer-events-none">
          <div className="absolute left-1/2 top-1.5 -translate-x-1/2 w-10 h-6 rounded-md border-2 border-[#dfc19e] bg-[#6f4228]"></div>
        </div>

        <div className="px-5 md:px-6 py-3 border-b border-[#8b5a34]/35 bg-[#f6e8d6]/70 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-[#4a2b1a] tracking-wide">文脉背包</h3>
            <p className="text-xs text-[#7b4b2a]/80 mt-0.5">已收藏：{ownedArtifacts.length} 件法宝</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#f4dfc7] text-[#7a2e23] border border-[#d6b593] hover:bg-[#f8ead8] transition-colors flex items-center justify-center shadow-sm"
            aria-label="关闭法宝详情"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        {ownedArtifacts.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center px-6 bg-[#f7ead8]/70">
            <div className="w-20 h-20 rounded-2xl bg-[#e8ccb0] text-[#875737] flex items-center justify-center mb-4 border border-[#d0aa82]">
              <i className="fas fa-box-open text-3xl"></i>
            </div>
            <p className="text-[#4b2f1c] font-black text-lg">背包还是空的</p>
            <p className="text-sm text-[#6f4a31] mt-2">继续探索校园地标，法宝会收入你的背包主仓。</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[280px,1fr]">
            <aside className="min-h-0 bg-[#c59669]/65 border-r border-[#8b5a34]/35 p-4 md:p-5">
              <div className="mb-3 px-1">
                <p className="text-[11px] tracking-[0.25em] font-black text-[#5b3722]/80 uppercase">Backpack Slots</p>
              </div>
              <div className="h-[280px] md:h-[420px] overflow-y-auto custom-scrollbar pr-1">
                <div className="space-y-2">
                  {ownedArtifacts.map((item) => {
                    const itemImage = getArtifactImage(item);
                    const selected = item === activeItem;
                    return (
                      <button
                        key={item}
                        onClick={() => setActiveItem(item)}
                        className={`w-full px-2.5 py-2 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                          selected
                            ? 'bg-[#7b2f24] text-[#fff7ef] border-[#7b2f24] shadow-[0_8px_18px_rgba(80,22,13,0.35)]'
                            : 'bg-[#f7e9d8]/90 border-[#d8b694] text-[#4a2b1a] hover:border-[#9f6d45] hover:bg-[#faefdf]'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-lg overflow-hidden shrink-0 border ${
                            selected ? 'bg-white/15 border-white/20' : 'bg-[#f3dfc7] border-[#d9b58f]'
                          }`}
                        >
                          {itemImage ? (
                            <img src={itemImage} alt={item} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <i className="fas fa-scroll text-sm"></i>
                            </div>
                          )}
                        </div>
                        <span className="text-xs font-bold leading-tight line-clamp-2">{getArtifactDisplayName(item)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            <section className="relative min-h-0 bg-[#f6e8d6]/75 p-4 md:p-5 overflow-y-auto custom-scrollbar lg:flex lg:items-center">
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-3 text-[#a87853]/45">
                <span className="h-px w-16 bg-[#c9a886]/65"></span>
                <i className="fas fa-book-open text-[10px]"></i>
                <span className="h-px w-16 bg-[#c9a886]/65"></span>
              </div>

              <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center text-[#a87853]/45">
                <div className="flex items-center gap-2">
                  <span className="h-px w-8 bg-[#c9a886]/65"></span>
                  <span className="text-[10px] tracking-[0.18em] uppercase">文脉留痕</span>
                  <span className="h-px w-8 bg-[#c9a886]/65"></span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-[#c9a886]/70"></span>
                  <span className="w-1 h-1 rounded-full bg-[#c9a886]/55"></span>
                  <span className="w-1 h-1 rounded-full bg-[#c9a886]/40"></span>
                </div>
              </div>

              {activeItem && (
                <div className="space-y-4 w-full relative z-10">
                  <div className="flex flex-col md:flex-row gap-4 items-start">
                    <div className="w-full max-w-[280px] md:w-56 md:shrink-0 aspect-square rounded-2xl overflow-hidden border-2 border-[#d8b794] bg-[#fff7ee] shadow-[inset_0_2px_8px_rgba(103,63,39,0.12)]">
                      {activeImage ? (
                        <img src={activeImage} alt={activeName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#b68f67]">
                          <i className="fas fa-scroll text-5xl"></i>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-4 md:pt-1">
                      <div>
                        <p className="text-[11px] font-black tracking-[0.2em] text-[#99613d]/80 uppercase">Main Compartment</p>
                        <h4 className="text-2xl md:text-3xl font-black text-[#4b2b1b] mt-2">{activeName}</h4>
                        <p className="text-base text-[#935d3b]/85 mt-1.5">获得地点：{activeLocation}</p>
                      </div>

                      <div className="rounded-2xl border border-[#dbb896] bg-[#fff5e8] p-4 shadow-sm">
                        <p className="text-xs text-[#7a3d2d] font-black mb-2 tracking-widest uppercase">法宝说明</p>
                        <p className="text-sm text-[#5a4333] leading-relaxed whitespace-pre-line">{activeDescription}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtifactDetails;
