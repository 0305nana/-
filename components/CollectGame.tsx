
import React, { useState, useEffect } from 'react';

const CollectGame: React.FC<{ onClose: () => void; onComplete: () => void }> = ({ onClose, onComplete }) => {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const totalNeeded = 5;

  useEffect(() => {
    if (timeLeft > 0 && score < totalNeeded) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (score >= totalNeeded) {
      onComplete();
    }
  }, [timeLeft, score]);

  return (
    <div className="absolute inset-0 z-[200] bg-amber-950/90 flex flex-col items-center justify-center p-6 backdrop-blur-xl">
      <div className="absolute top-12 flex justify-between w-full px-10">
        <div className="text-white">
          <p className="text-[10px] opacity-60">剩余时间</p>
          <p className="text-2xl font-black">{timeLeft}s</p>
        </div>
        <div className="text-white text-right">
          <p className="text-[10px] opacity-60">已集灵气</p>
          <p className="text-2xl font-black text-amber-400">{score}/{totalNeeded}</p>
        </div>
      </div>

      <div className="relative w-full h-[60vh] overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <button
            key={i}
            className="absolute animate-float-random p-4"
            style={{ 
              left: `${Math.random() * 80}%`, 
              top: `${Math.random() * 80}%`,
              animationDelay: `${i * 0.5}s`
            }}
            onClick={() => setScore(s => s + 1)}
          >
            <i className="fas fa-leaf text-4xl text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]"></i>
          </button>
        ))}
      </div>

      <p className="text-amber-100/60 text-[10px] font-bold mt-10">在叶片消失前迅速点击，感悟自然之正气</p>
      
      <style>{`
        @keyframes float-random {
          0%, 100% { transform: translate(0, 0) rotate(0); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translate(20px, 40px) rotate(45deg); opacity: 0; }
        }
        .animate-float-random { animation: float-random 3s infinite ease-in-out; }
      `}</style>
    </div>
  );
};

export default CollectGame;
