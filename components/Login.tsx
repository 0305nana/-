
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (nickname: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    
    setLoading(true);
    setTimeout(() => {
      onLogin(nickname);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-[#fdf6e3] relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-[30s] scale-100 animate-slow-zoom"
          style={{ backgroundImage: 'url("login%20beijing.jpg")' }}
        ></div>
        <div className="absolute inset-0 bg-white/5 backdrop-contrast-[1.05]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(253,246,227,0.4)_100%)] pointer-events-none"></div>
      </div>

      <div className="relative z-10 w-full max-w-lg p-6 text-center animate-fade-in flex flex-col items-center">
        <div className="mb-10">
          <h1 className="text-5xl font-black text-red-950 tracking-[0.4em] mb-4 drop-shadow-[0_2px_15px_rgba(255,255,255,1)]">文脉苏大</h1>
          <div className="flex items-center justify-center gap-4 mb-2">
            <span className="h-[1.5px] w-12 bg-gradient-to-r from-transparent to-red-800"></span>
            <p className="text-red-900 text-[11px] font-black tracking-[0.5em] uppercase drop-shadow-sm">Digital Cultural Heritage</p>
            <span className="h-[1.5px] w-12 bg-gradient-to-l from-transparent to-red-800"></span>
          </div>
        </div>

        <div className="bg-white/75 backdrop-blur-2xl rounded-[3rem] p-10 md:p-14 shadow-[0_40px_100px_rgba(153,27,27,0.12)] border border-white/90 relative overflow-hidden group w-full max-w-[420px]">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-800/40 to-transparent"></div>

          <div className="relative z-10">
            <p className="text-gray-900 text-lg mb-10 font-black leading-relaxed max-w-xs mx-auto italic drop-shadow-sm">
              “养天地正气，法古今完人”<br/>
              <span className="text-[12px] not-italic text-red-800/70 mt-4 block font-black tracking-widest uppercase">— 开启苏大文脉修行 —</span>
            </p>

            <form onSubmit={handleLogin} className="space-y-6 max-w-sm mx-auto">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="在此输入您的雅号"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full bg-white/90 border-2 border-red-100 rounded-2xl py-4 px-6 text-center text-lg text-red-950 font-black placeholder:text-gray-300 focus:border-red-800 focus:outline-none transition-all shadow-lg"
                  required
                />
              </div>

              <button 
                type="submit"
                disabled={loading || !nickname}
                className={`w-full py-4 rounded-2xl bg-red-800 text-white font-black tracking-[0.5em] text-sm shadow-2xl hover:bg-red-900 active:scale-95 transition-all flex items-center justify-center gap-3 ${loading || !nickname ? 'opacity-40 grayscale cursor-not-allowed' : 'hover:shadow-red-800/40'}`}
              >
                {loading ? (
                  <i className="fas fa-feather-pointed animate-pulse"></i>
                ) : (
                  <i className="fas fa-scroll-old text-amber-300"></i>
                )}
                {loading ? '卷轴铺展中...' : '开启修行'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(30px); filter: blur(10px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        @keyframes slow-zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
        .animate-fade-in { animation: fade-in 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slow-zoom { animation: slow-zoom 45s linear alternate infinite; }
      `}</style>
    </div>
  );
};

export default Login;
