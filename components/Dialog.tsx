import React, { useState } from 'react';
import { DialogContent, DialogOption, RoleType } from '../types';
import SpecialAction from './SpecialAction';

interface DialogProps {
  markerId: string;
  content: DialogContent;
  role: RoleType;
  onOptionClick: (points?: { integrity?: number; erudition?: number }, fragmentId?: string) => void;
  onLaunchStandaloneAction?: (markerId: string) => void;
  onSpecialComplete: (item: string, feedback: string) => void;
  onPublicComplete: (item: string, feedback: string) => void;
  onClose: () => void;
  nickname?: string;
}

const Dialog: React.FC<DialogProps> = ({
  markerId,
  content,
  role,
  onOptionClick,
  onLaunchStandaloneAction,
  onSpecialComplete,
  onPublicComplete,
  onClose,
  nickname,
}) => {
  const [showSpecial, setShowSpecial] = useState(false);

  const dialogText = Array.isArray(content.text)
    ? content.text
    : (content.text[role] || content.text.default || []);

  const options = Array.isArray(content.options)
    ? content.options
    : (content.options?.[role] || content.options?.default || []);

  const avatarImage = content.npcImage
    ? content.npcImage
    : `https://api.dicebear.com/7.x/initials/svg?seed=${content.npcName || 'Area'}`;

  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-[4px] transition-all duration-500">
      <div className="w-full max-w-md animate-dialog-pop">
        <div className="flex justify-start -mb-10 ml-8 relative z-10">
          <div className="w-20 h-20 rounded-full border-4 border-white shadow-2xl bg-white overflow-hidden ring-4 ring-red-800/10">
            <img
              src={avatarImage}
              className="w-full h-full object-cover"
              alt={content.npcName || 'Interaction Area'}
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${content.npcName || 'Area'}`;
              }}
            />
          </div>
        </div>

        <div className="bg-[#fdf6e3] rounded-[2.5rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] overflow-hidden border-t-8 border-red-800 p-8 pt-14 relative">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <i className="fas fa-quote-right text-8xl text-red-900"></i>
          </div>

          <div className="mb-4">
            <span className="text-[10px] font-black tracking-[0.2em] text-red-800 bg-red-100/50 px-2.5 py-1 rounded border border-red-200 uppercase">
              {content.title}
            </span>
          </div>

          {content.npcName && (
            <h2 className="text-xl font-black text-gray-900 mb-5 border-b border-red-100 pb-2">{content.npcName}</h2>
          )}

          <div className={`space-y-4 mb-10 min-h-[120px] ${!content.npcName ? 'mt-4' : ''}`}>
            {dialogText.map((t, idx) => (
              <p key={idx} className="text-base text-gray-800 leading-relaxed indent-8 font-medium italic">
                {t}
              </p>
            ))}
          </div>

          <div className="space-y-3">
            {options.map((opt: DialogOption, idx: number) => (
              <button
                key={idx}
                onClick={() => {
                  if (opt.isSpecialAction) {
                    if (markerId === 'bell-tower' && onLaunchStandaloneAction) {
                      onLaunchStandaloneAction(markerId);
                      return;
                    }
                    setShowSpecial(true);
                  } else {
                    onOptionClick(opt.points, opt.fragmentId);
                  }
                }}
                className="w-full py-4 px-5 bg-white border-2 border-red-800/10 text-red-950 text-sm font-black rounded-2xl hover:bg-red-800 hover:text-white hover:border-red-800 transition-all text-left flex justify-between items-center group shadow-sm active:scale-95"
              >
                <span>{opt.text}</span>
                <div className="flex items-center gap-2">
                  {opt.points?.integrity && (
                    <span className="text-[9px] bg-red-50 text-red-700 px-1.5 py-0.5 rounded border border-red-200 group-hover:bg-red-700 group-hover:text-white">
                      正气+{opt.points.integrity}
                    </span>
                  )}
                  {opt.points?.erudition && (
                    <span className="text-[9px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-200 group-hover:bg-blue-700 group-hover:text-white">
                      博学+{opt.points.erudition}
                    </span>
                  )}
                  <i className={`fas ${opt.isSpecialAction ? 'fa-wand-sparkles' : 'fa-chevron-right'} text-xs opacity-40 group-hover:translate-x-1 transition-transform`}></i>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="mt-8 w-full text-center text-[10px] text-gray-400 uppercase tracking-widest font-bold hover:text-gray-600 transition-colors"
          >
            稍后再议 (退出)
          </button>
        </div>
      </div>

      {showSpecial && (
        <SpecialAction
          markerId={markerId}
          role={role}
          nickname={nickname}
          onComplete={(item, feedback) => {
            setShowSpecial(false);
            onSpecialComplete(item, feedback);
          }}
          onPublicComplete={(item, feedback) => {
            onPublicComplete(item, feedback);
          }}
          onCancel={() => setShowSpecial(false)}
        />
      )}

      <style>{`
        @keyframes dialog-pop {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-dialog-pop { animation: dialog-pop 0.5s cubic-bezier(0.17, 0.67, 0.2, 1.01) forwards; }
      `}</style>
    </div>
  );
};

export default Dialog;

