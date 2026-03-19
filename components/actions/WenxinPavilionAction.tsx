import React, { useState, useRef, useEffect } from 'react';
import { RoleType } from '../../types';

interface ActionProps {
  role: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
  userNickname?: string; // 登录时输入的雅号
}

type Chapter = 'ORIGIN' | 'STRUCTURE' | 'INTERIOR' | 'DA-DIAN' | 'SAGES';
type ExclusiveStep = 
  | 'NONE' 
  | 'SCROLL' | 'INPUT' | 'RESULT' 
  | 'POEM_READ' | 'POEM_RESULT' 
  | 'SKETCH_DRAW' | 'SKETCH_TITLE' | 'SKETCH_RESULT'
  | 'TABLET_VIEW'      // 品匾
  | 'MOTION_SELECT'    // 摹韵选字
  | 'MOTION_RESULT'    // 细品结果
  | 'INVESTIGATION'   // 科研先锋勘察
  | 'VOLUNTEER_SERVICE'  // 志愿者服务
  | 'VOLUNTEER_RESULT';  // 志愿者服务结果展示   // 志愿者服务结果展示 

const WenxinPavilionAction: React.FC<ActionProps> = ({ role, onComplete, onCancel, userNickname}) => {
  const [currentChapter, setCurrentChapter] = useState<Chapter>('ORIGIN');
  const [exclusiveStep, setExclusiveStep] = useState<ExclusiveStep>('NONE');
  const [playerName, setPlayerName] = useState('');
  const [selectedPoemLine, setSelectedPoemLine] = useState('');
  const [poemError, setPoemError] = useState(false);
  const [wrongIndex, setWrongIndex] = useState<number | null>(null);
  const [selectedChar, setSelectedChar] = useState<string>(''); // 当前选中的字
  const [tastedChars, setTastedChars] = useState<string[]>([]); // 已品鉴过的字
  const [selectedVolunteerOption, setSelectedVolunteerOption] = useState<'A' | 'B' | 'C' | null>(null);
  // 科研先锋状态
  const [activeTab, setActiveTab] = useState<'CHRONOLOGY' | 'SPECS'>('CHRONOLOGY');
  
  // 画家专属状态
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [selectedTool, setSelectedTool] = useState<'INK' | 'COLOR' | 'FINE' | 'ERASER'>('INK');
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushSize, setBrushSize] = useState(6);
  const [washColor, setWashColor] = useState('#8b5e3c');
  const [showGuide, setShowGuide] = useState(true);
  const [guideOpacity, setGuideOpacity] = useState(26);
  const [showGuidePopover, setShowGuidePopover] = useState(false);
  const popoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [sketchTitleInput, setSketchTitleInput] = useState('');
  const [canvasDataUrl, setCanvasDataUrl] = useState<string | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const redoRef = useRef<ImageData[]>([]);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const movedRef = useRef(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [cursorPreview, setCursorPreview] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showCursorPreview, setShowCursorPreview] = useState(false);
  const [showSketchResultScrollHint, setShowSketchResultScrollHint] = useState(true);
  const actionRootRef = useRef<HTMLDivElement>(null);
  
  const IMAGE_BASE = 'picture/others/wenxingge/';
  const VOLUNTEER_IMAGE_BASE = 'picture/suda zhiyuanzhe/'; 
  const scholars = [
    '申时行', '文震孟', '陆元文', '徐元文', '韩菼', '彭定求', 
    '陆肯堂', '王世琛', '徐陶璋', '彭启丰', '钱棨', '陈初哲', '陆润庠'
  ];

  const poemOptions = [
    { text: '疎花映林莽', isCorrect: true },
    { text: '流水映书窗', isCorrect: false },
    { text: '竹影入秋凉', isCorrect: false }
  ];

  // 文脉流长四字数据
  const characters = [
    { char: '文', desc: '点如坠石，横若千里阵云' },
    { char: '脉', desc: '撇捺舒展，似水流绵长' },
    { char: '流', desc: '三点呼应，如清泉潺潺' },
    { char: '长', desc: '收笔沉着，有余韵不绝' }
  ];

  // 当进入品字详情时，自动将当前字加入已品列表（去重）
  useEffect(() => {
    if (exclusiveStep === 'MOTION_RESULT' && selectedChar && !tastedChars.includes(selectedChar)) {
      setTastedChars(prev => [...prev, selectedChar]);
    }
  }, [exclusiveStep, selectedChar, tastedChars]);

  useEffect(() => {
    if (exclusiveStep === 'SKETCH_RESULT') {
      setShowSketchResultScrollHint(true);
    }
  }, [exclusiveStep]);

  // 切换公共互动选项/章节时，阅读位置始终回到顶部
  useEffect(() => {
    const root = actionRootRef.current;
    if (!root) return;

    const raf = requestAnimationFrame(() => {
      const scrollables = root.querySelectorAll<HTMLElement>('[data-reading-scroll="true"]');
      scrollables.forEach((el) => {
        el.scrollTop = 0;
      });
    });

    return () => cancelAnimationFrame(raf);
  }, [currentChapter, exclusiveStep, activeTab, selectedVolunteerOption]);

  useEffect(() => {
    return () => {
      if (popoverTimeoutRef.current) clearTimeout(popoverTimeoutRef.current);
    };
  }, []);

  const syncHistoryState = () => {
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(redoRef.current.length > 0);
  };

  const captureSnapshot = (): ImageData | null => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return null;
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  };

  const restoreSnapshot = (snapshot: ImageData) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(snapshot, 0, 0);
  };

  const pushHistorySnapshot = () => {
    const snapshot = captureSnapshot();
    if (!snapshot) return;
    if (historyRef.current.length >= 30) {
      historyRef.current.shift();
    }
    historyRef.current.push(snapshot);
    redoRef.current = [];
    syncHistoryState();
  };

  const resolveBrushConfig = () => {
    switch (selectedTool) {
      case 'INK':
        return { width: Math.max(1, brushSize * 1.15), color: '#1f2937', alpha: 0.96, mode: 'source-over' as const };
      case 'COLOR':
        return { width: Math.max(3, brushSize * 2.2), color: washColor, alpha: 0.34, mode: 'source-over' as const };
      case 'FINE':
        return { width: Math.max(0.8, brushSize * 0.55), color: '#57534e', alpha: 1, mode: 'source-over' as const };
      case 'ERASER':
        return { width: Math.max(6, brushSize * 2.4), color: 'rgba(0,0,0,1)', alpha: 1, mode: 'destination-out' as const };
      default:
        return { width: brushSize, color: '#1f2937', alpha: 1, mode: 'source-over' as const };
    }
  };

  const applyBrushConfig = (ctx: CanvasRenderingContext2D) => {
    const config = resolveBrushConfig();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = config.width;
    ctx.strokeStyle = config.color;
    ctx.globalAlpha = config.alpha;
    ctx.globalCompositeOperation = config.mode;
  };

  // 精准初始化画布：解决 DPI 缩放导致的坐标偏移和模糊
  useEffect(() => {
    if (exclusiveStep !== 'SKETCH_DRAW' || !canvasRef.current) return;
    const canvas = canvasRef.current;

    const applyCanvasTransform = (ctx: CanvasRenderingContext2D, dpr: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
    };

    const resizeCanvas = (preserveContent: boolean) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = window.devicePixelRatio || 1;
      const targetWidth = Math.max(1, Math.floor(rect.width * dpr));
      const targetHeight = Math.max(1, Math.floor(rect.height * dpr));
      const sizeChanged = canvas.width !== targetWidth || canvas.height !== targetHeight;

      let backupCanvas: HTMLCanvasElement | null = null;
      if (preserveContent && sizeChanged && canvas.width > 0 && canvas.height > 0) {
        backupCanvas = document.createElement('canvas');
        backupCanvas.width = canvas.width;
        backupCanvas.height = canvas.height;
        const backupCtx = backupCanvas.getContext('2d');
        if (backupCtx) {
          backupCtx.drawImage(canvas, 0, 0);
        }
      }

      if (sizeChanged) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      applyCanvasTransform(ctx, dpr);

      if (!preserveContent) {
        ctx.clearRect(0, 0, rect.width, rect.height);
        historyRef.current = [];
        redoRef.current = [];
        syncHistoryState();

        if (canvasDataUrl) {
          const image = new Image();
          image.onload = () => {
            ctx.drawImage(image, 0, 0, rect.width, rect.height);
          };
          image.src = canvasDataUrl;
        }
      } else if (backupCanvas) {
        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.drawImage(backupCanvas, 0, 0, rect.width, rect.height);
        historyRef.current = [];
        redoRef.current = [];
        syncHistoryState();
      }
    };

    resizeCanvas(false);

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas(true);
    });
    resizeObserver.observe(canvas);

    return () => {
      resizeObserver.disconnect();
    };
  }, [exclusiveStep, canvasDataUrl]);

  const getClientPosition = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e) {
      return {
        clientX: e.touches[0].clientX,
        clientY: e.touches[0].clientY,
      };
    }
    return {
      clientX: e.clientX,
      clientY: e.clientY,
    };
  };

  const getCanvasCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const { clientX, clientY } = getClientPosition(e);

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const updateCursorPreview = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoordinates(e);
    setCursorPreview({ x, y });
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    pushHistorySnapshot();
    const { x, y } = getCanvasCoordinates(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      applyBrushConfig(ctx);
      ctx.beginPath();
      ctx.moveTo(x, y);
      lastPointRef.current = { x, y };
      movedRef.current = false;
    }
    // 防止触摸屏滚动
    if ('touches' in e) e.preventDefault();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCanvasCoordinates(e);
    applyBrushConfig(ctx);
    const lastPoint = lastPointRef.current;
    if (lastPoint) {
      const midX = (lastPoint.x + x) / 2;
      const midY = (lastPoint.y + y) / 2;
      ctx.quadraticCurveTo(lastPoint.x, lastPoint.y, midX, midY);
      ctx.stroke();
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    lastPointRef.current = { x, y };
    movedRef.current = true;
    if ('touches' in e) e.preventDefault();
  };

  const stopDrawing = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && lastPointRef.current && !movedRef.current) {
      applyBrushConfig(ctx);
      ctx.beginPath();
      ctx.arc(lastPointRef.current.x, lastPointRef.current.y, Math.max(1, ctx.lineWidth / 2), 0, Math.PI * 2);
      if (selectedTool === 'ERASER') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.fillStyle = ctx.strokeStyle as string;
      }
      ctx.fill();
    }
    if (ctx) {
      ctx.closePath();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    setIsDrawing(false);
    lastPointRef.current = null;
    movedRef.current = false;
  };

  const clearSketch = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushHistorySnapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleUndo = () => {
    if (historyRef.current.length === 0) return;
    const currentSnapshot = captureSnapshot();
    if (!currentSnapshot) return;
    const previous = historyRef.current.pop();
    if (!previous) return;
    redoRef.current.push(currentSnapshot);
    restoreSnapshot(previous);
    syncHistoryState();
  };

  const handleRedo = () => {
    if (redoRef.current.length === 0) return;
    const currentSnapshot = captureSnapshot();
    if (!currentSnapshot) return;
    const next = redoRef.current.pop();
    if (!next) return;
    historyRef.current.push(currentSnapshot);
    restoreSnapshot(next);
    syncHistoryState();
  };

  const handleCanvasMouseEnter = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setShowCursorPreview(true);
    updateCursorPreview(e);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    updateCursorPreview(e);
    draw(e);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setShowCursorPreview(true);
    updateCursorPreview(e);
    startDrawing(e);
  };

  const handleCanvasMouseLeave = () => {
    setShowCursorPreview(false);
    stopDrawing();
  };

  const handleSketchResultScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowSketchResultScrollHint(remaining > 24);
  };

  const finishDrawing = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const dpr = window.devicePixelRatio || 1;
      
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      
      if (tempCtx) {
        tempCtx.fillStyle = '#fcf8e8';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.drawImage(canvas, 0, 0);
        setCanvasDataUrl(tempCanvas.toDataURL('image/png'));
      }
      setExclusiveStep('SKETCH_TITLE');
    }
  };

  const renderExclusiveContent = () => {
    switch (exclusiveStep) {
      case 'SCROLL':
        return (
          <div className="absolute inset-0 bg-[#fff9e6] z-[250] flex flex-col items-center p-8 animate-fade-in">
            <div className="w-full h-full border-x-[12px] border-amber-800/20 relative flex flex-col overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]">
              <div className="absolute top-0 inset-x-0 h-8 bg-gradient-to-b from-amber-900/20 to-transparent"></div>
              <div className="flex-1 flex flex-col items-center justify-start text-center px-6 pt-12">
                <h3 className="text-xl font-black text-red-950 mb-8 tracking-widest">明清登科进士黄榜</h3>
                <div className="relative h-56 w-full overflow-hidden mb-6 rounded-xl bg-[#fcd34d] shadow-inner border-y-2 border-amber-400/30">
                  <div className="absolute inset-0 bg-gradient-to-b from-amber-400/20 via-transparent to-amber-400/20 z-10 pointer-events-none"></div>
                  <div className="animate-scroll-names space-y-6 py-8">
                    {[...scholars, ...scholars, ...scholars].map((name, i) => (
                      <p key={i} className="text-xl font-serif font-black text-red-950 tracking-[0.5em] drop-shadow-sm">{name}</p>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-red-900/70 leading-loose italic font-medium px-4">
                  “五百载文脉，三百七十四位先贤。<br/>你我虽未能同时，却可同游此地。”
                </p>
              </div>
              <div className="p-8 pb-12">
                <button 
                  onClick={() => setExclusiveStep('INPUT')}
                  className="w-full py-4 bg-red-900 text-amber-100 rounded-2xl font-black shadow-2xl hover:bg-red-950 transition-all flex items-center justify-center gap-3 active:scale-95"
                >
                  下笔并列
                  <i className="fas fa-feather-pointed"></i>
                </button>
              </div>
            </div>
          </div>
        );
      case 'INPUT':
        return (
          <div className="absolute inset-0 bg-[#fff9e6] z-[250] flex flex-col items-center justify-center p-10 animate-fade-in bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]">
             <div className="text-center mb-12">
               <span className="text-[11px] font-black tracking-[0.3em] text-red-800 bg-red-100/50 px-4 py-1.5 rounded-full border border-red-200 uppercase shadow-sm">题名记</span>
               <h3 className="text-2xl font-black text-red-950 mt-6 tracking-tight">请写下你的雅号</h3>
               <p className="text-xs text-red-900/50 mt-2 italic font-medium">“名列黄榜，与先贤共存这一方天地”</p>
             </div>
             <div className="w-full max-w-xs relative group">
               <div className="absolute inset-0 bg-red-900/5 rounded-2xl blur-xl group-focus-within:bg-red-900/10 transition-all duration-500"></div>
               <div className="relative bg-white/40 backdrop-blur-sm border-2 border-red-900/10 rounded-2xl p-1 shadow-inner focus-within:border-red-900/40 transition-all duration-300">
                 <input 
                  autoFocus
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="在此输入别号..."
                  className="w-full bg-transparent py-5 px-6 text-center text-2xl font-serif text-red-950 placeholder:text-gray-300 focus:outline-none"
                 />
                 <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-red-900/20 rounded-full group-focus-within:w-24 group-focus-within:bg-red-900/60 transition-all duration-500"></div>
               </div>
               <div className="mt-4 text-center">
                 <p className="text-[10px] text-gray-400 font-bold italic tracking-widest">“ 某年某月某日，由此游学 ”</p>
               </div>
             </div>
             <div className="mt-20 w-full max-w-xs space-y-4">
               <button 
                disabled={!playerName.trim()}
                onClick={() => setExclusiveStep('RESULT')}
                className={`w-full py-4 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center justify-center gap-3 ${!playerName.trim() ? 'bg-gray-200 text-gray-400 grayscale' : 'bg-red-900 text-white hover:bg-red-950 hover:scale-[1.02] active:scale-95'}`}
               >
                 确认录入
                 <i className="fas fa-inkwell"></i>
               </button>
               <button onClick={() => setExclusiveStep('SCROLL')} className="w-full py-2 text-xs text-red-900/40 font-bold uppercase tracking-widest hover:text-red-900 transition-colors">返回重阅</button>
             </div>
          </div>
        );
      case 'RESULT':
        return (
          <div className="absolute inset-0 bg-[#fff9e6] z-[260] flex flex-col items-center justify-center p-8 animate-fade-in bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]">
            <div className="w-full max-w-sm bg-white p-2 rounded-lg shadow-2xl border-4 border-amber-200/50 transform rotate-1 relative overflow-hidden">
               <div className="bg-[#fcf8e8] border border-amber-100 p-8 text-center space-y-8 relative">
                  <div className="absolute inset-0 opacity-5 pointer-events-none">
                    <i className="fas fa-dragon text-[200px] -ml-20 -mt-10"></i>
                  </div>
                  <h4 className="text-xs font-black tracking-[0.3em] text-amber-800/60 uppercase">登科名录 · 续页</h4>
                  <div className="w-full h-24 mb-4 opacity-50 px-4">
                    <img src={`${IMAGE_BASE}黄榜局部.jpg`} className="w-full h-full object-contain" alt="黄榜局部" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                  <div className="py-6 border-y-2 border-dashed border-red-900/10 animate-ink-spread">
                    <p className="text-3xl font-serif font-black text-red-950 tracking-[0.5em]">{playerName}</p>
                    <p className="text-[10px] text-red-800 mt-4 font-black">
                      {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}<br/>
                      游学至此，心向往之。
                    </p>
                  </div>
               </div>
            </div>
            <div className="mt-12 text-center space-y-6">
              <p className="text-sm text-red-900 font-medium italic leading-loose px-6">
                “榜上有名非虚愿，文脉传心是此间。<br/>你的名字，与三百七十四位先贤，同在这一方天地。”
              </p>
              <button 
                onClick={() => onComplete('登科名录（附名页）', `文脉传心，雅号入榜。你已在黄榜卷轴末尾留下墨宝，与历代先贤同载史册。`)}
                className="px-12 py-4 bg-red-900 text-white rounded-2xl font-black shadow-2xl hover:bg-red-950 active:scale-95 transition-all flex items-center gap-3 mx-auto"
              >
                收纳名录并完成修行
                <i className="fas fa-check-circle text-amber-400"></i>
              </button>
            </div>
          </div>
        );
      case 'POEM_READ':
        return (
          <div data-reading-scroll="true" className="absolute inset-0 bg-[#fdf6e3] z-[250] flex flex-col items-center animate-fade-in overflow-y-auto scrollbar-hide pt-4 pb-12">
            <div className="w-full max-w-md bg-white/40 border-x-4 border-amber-900/10 p-6 flex flex-col items-center bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] shadow-inner">
              <div className="mb-6 text-center">
                <span className="text-[11px] font-black tracking-widest text-amber-800 bg-amber-50 px-4 py-1 rounded-full border border-amber-200">唱和之礼</span>
                <h3 className="text-xl font-serif font-black text-stone-900 mt-4">吴廷和 ·《登文星阁》</h3>
              </div>
              <div className="w-full space-y-4 text-center font-serif text-lg leading-relaxed text-stone-800 px-4 mb-8">
                <p>吴地多嚣尘，兹地独轩敞。<br/>文峰占离位，卓立共瞻仰。</p>
                <p>层构凌青霄，登临见垲爽。<br/>
                   学舍绕清渠，<span className="border-b-2 border-red-800/40 text-red-900/20 px-4">______</span>。</p>
                <p>昔贤风流长，来者亦堪奖。<br/>披文见理奥，奇字互欣赏。</p>
                <p>庶为千载期，凭高结遐想。</p>
              </div>
              <div className={`w-full space-y-3 px-2 ${poemError ? 'animate-shake' : ''}`}>
                <p className="text-[11px] text-amber-900/50 text-center font-black uppercase tracking-widest mb-1">选择你认为最契合的词句补全诗境</p>
                <div className={`text-center h-8 flex items-center justify-center transition-all duration-300 ${poemError ? 'opacity-100' : 'opacity-0'}`}>
                  <span className="text-[11px] text-white font-black bg-red-800/90 px-4 py-1 rounded-full shadow-lg">
                    <i className="fas fa-brush mr-1.5"></i> 笔意稍偏，再加斟酌。
                  </span>
                </div>
                {poemOptions.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (opt.isCorrect) {
                        setSelectedPoemLine(opt.text);
                        setExclusiveStep('POEM_RESULT');
                        setPoemError(false);
                        setWrongIndex(null);
                      } else {
                        setPoemError(true);
                        setWrongIndex(i);
                        setTimeout(() => {
                          setPoemError(false);
                          setWrongIndex(null);
                        }, 1200);
                      }
                    }}
                    className={`w-full py-5 px-4 bg-white border-2 rounded-2xl font-serif font-black transition-all shadow-md active:scale-95 flex items-center justify-center text-center whitespace-normal break-words leading-tight ${
                      wrongIndex === i 
                      ? 'border-red-600 bg-red-50 text-red-900 animate-pulse' 
                      : 'border-amber-900/10 text-amber-950 hover:border-red-800 hover:text-red-900'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
                <div className="h-6"></div>
              </div>
            </div>
          </div>
        );
      case 'POEM_RESULT':
        return (
          <div className="absolute inset-0 bg-[#fdf6e3] z-[260] flex flex-col items-center justify-center p-8 animate-fade-in bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]">
            <div className="w-full max-w-sm bg-white p-8 rounded-3xl shadow-2xl border-4 border-amber-100 text-center space-y-8 animate-scale-in">
              <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <i className="fas fa-feather-pointed text-3xl"></i>
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-serif font-black text-stone-900">补全诗意</h4>
                <p className="text-sm text-stone-500 italic">“一句之补，与古人隔空唱和”</p>
              </div>
              <div className="bg-stone-50 p-6 rounded-2xl border border-stone-100 font-serif text-lg leading-loose text-stone-800">
                学舍绕清渠，<span className="text-red-900 font-black underline decoration-red-800/30 decoration-2 underline-offset-4">{selectedPoemLine}</span>。
              </div>
              <p className="text-sm text-red-900 leading-loose italic px-2">
                “文星之阁，不仅有进士之名，亦有诗家之韵。你的词心，已入吴廷和诗中天地。”
              </p>
              <button 
                onClick={() => onComplete('清诗补全笺', `文脉传心，雅韵共赏。你已成功补全古诗《登文星阁》，将名篇之灵气收纳为修行所得。`)}
                className="w-full py-4 bg-amber-800 text-white rounded-2xl font-black shadow-xl hover:bg-amber-900 transition-all flex items-center justify-center gap-2"
              >
                收纳诗笺并完成修行
                <i className="fas fa-check-circle text-amber-200"></i>
              </button>
            </div>
          </div>
        );
      case 'SKETCH_DRAW':
        return (
          <div className="absolute inset-0 bg-[#fdf6e3] z-[250] flex flex-col items-center animate-fade-in p-3 md:p-4 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] overflow-hidden">
            <div className="w-full max-w-4xl h-full flex flex-col items-center relative">
              <div className="w-full mb-2 md:mb-2 flex items-center justify-between gap-4 shrink-0">
                <div>
                  <span className="text-[10px] font-black tracking-widest text-stone-800 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">自由采风</span>
                  <h3 className="text-lg font-serif font-black text-stone-900 mt-1.5">执笔绘方塔</h3>
                  <p className="text-[10px] text-stone-500 mt-0.5 italic">“笔随心走，塔从手生”</p>
                </div>
                <div className="hidden md:flex items-center gap-2">
                  <button
                    onClick={handleUndo}
                    disabled={!canUndo}
                    className={`px-3 py-2 rounded-xl text-xs font-black border transition-all ${canUndo ? 'bg-white text-stone-700 border-stone-300 hover:border-red-800' : 'bg-stone-100 text-stone-300 border-stone-200 cursor-not-allowed'}`}
                    title="撤销"
                  >
                    <i className="fas fa-rotate-left mr-1"></i>撤销
                  </button>
                  <button
                    onClick={handleRedo}
                    disabled={!canRedo}
                    className={`px-3 py-2 rounded-xl text-xs font-black border transition-all ${canRedo ? 'bg-white text-stone-700 border-stone-300 hover:border-red-800' : 'bg-stone-100 text-stone-300 border-stone-200 cursor-not-allowed'}`}
                    title="重做"
                  >
                    <i className="fas fa-rotate-right mr-1"></i>重做
                  </button>
                </div>
              </div>

              <div 
                ref={canvasContainerRef}
                className="flex-1 min-h-0 w-full bg-[#fcf8e8] shadow-2xl relative overflow-hidden rounded-sm cursor-none"
              >
                <div className="absolute inset-0 border-y-[10px] border-stone-200 pointer-events-none"></div>
                <div
                  className="absolute inset-0 z-[5] pointer-events-none opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(97,63,36,0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(97,63,36,0.15) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                ></div>
                {showGuide && (
                  <img
                    src={`${IMAGE_BASE}文星阁远景.jpg`}
                    alt="方塔参考图"
                    className="absolute inset-0 w-full h-full object-contain z-10 pointer-events-none select-none"
                    style={{ opacity: guideOpacity / 100 }}
                  />
                )}

                <canvas 
                  ref={canvasRef}
                  className="w-full h-full block relative z-20 touch-none"
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseEnter={handleCanvasMouseEnter}
                  onMouseUp={stopDrawing}
                  onMouseLeave={handleCanvasMouseLeave}
                  onTouchStart={(e) => {
                    setShowCursorPreview(false);
                    startDrawing(e);
                  }}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  onTouchCancel={stopDrawing}
                />
                {showCursorPreview && (
                  <div
                    className="absolute z-30 pointer-events-none rounded-full"
                    style={{
                      left: cursorPreview.x,
                      top: cursorPreview.y,
                      width: resolveBrushConfig().width,
                      height: resolveBrushConfig().width,
                      transform: 'translate(-50%, -50%)',
                      border: `1.5px solid ${selectedTool === 'ERASER' ? 'rgba(17,24,39,0.7)' : resolveBrushConfig().color}`,
                      backgroundColor:
                        selectedTool === 'ERASER'
                          ? 'rgba(255,255,255,0.28)'
                          : 'rgba(255,255,255,0.05)',
                      boxShadow: '0 0 0 1px rgba(255,255,255,0.5)',
                    }}
                  ></div>
                )}

                <div className="absolute top-3 left-3 z-30 px-3 py-1.5 rounded-full bg-black/45 text-white text-[10px] font-bold tracking-wider">
                  当前工具：{
                    selectedTool === 'INK'
                      ? '墨笔'
                      : selectedTool === 'COLOR'
                        ? '淡彩'
                        : selectedTool === 'FINE'
                          ? '细勾'
                          : '橡皮'
                  } · 粗细 {brushSize}
                </div>
                
                <button 
                  onClick={finishDrawing}
                  className="absolute bottom-3 right-3 bg-amber-800 text-white px-4 md:px-5 py-1.5 md:py-2 rounded-xl font-black text-xs shadow-xl hover:bg-amber-900 active:scale-95 transition-all flex items-center gap-1.5 z-30"
                >
                  绘制完成
                  <i className="fas fa-check"></i>
                </button>
              </div>

              <div className="w-full mt-2 md:mt-2 p-3 md:p-3 bg-white/70 backdrop-blur-sm rounded-2xl shrink-0 border border-stone-200/70 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-2">
                    {([
                      { id: 'INK', icon: 'fa-paint-brush', label: '墨笔' },
                      { id: 'COLOR', icon: 'fa-palette', label: '淡彩' },
                      { id: 'FINE', icon: 'fa-feather', label: '细勾' },
                      { id: 'ERASER', icon: 'fa-eraser', label: '橡皮' }
                    ] as const).map((tool) => (
                      <button 
                        key={tool.id}
                        onClick={() => setSelectedTool(tool.id)}
                        className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl border transition-all ${
                          selectedTool === tool.id
                            ? 'text-red-900 border-red-200 bg-red-50 shadow-sm'
                          : 'text-stone-400 border-transparent hover:text-stone-700 hover:border-stone-200'
                        }`}
                      >
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center">
                          <i className={`fas ${tool.icon} text-sm`}></i>
                        </div>
                        <span className="text-[10px] font-black">{tool.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 md:hidden">
                    <button
                      onClick={handleUndo}
                      disabled={!canUndo}
                      className={`w-9 h-9 rounded-lg border transition-all ${canUndo ? 'bg-white text-stone-700 border-stone-300' : 'bg-stone-100 text-stone-300 border-stone-200 cursor-not-allowed'}`}
                      title="撤销"
                    >
                      <i className="fas fa-rotate-left"></i>
                    </button>
                    <button
                      onClick={handleRedo}
                      disabled={!canRedo}
                      className={`w-9 h-9 rounded-lg border transition-all ${canRedo ? 'bg-white text-stone-700 border-stone-300' : 'bg-stone-100 text-stone-300 border-stone-200 cursor-not-allowed'}`}
                      title="重做"
                    >
                      <i className="fas fa-rotate-right"></i>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr,auto] gap-3 items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-stone-600 whitespace-nowrap">笔刷粗细</span>
                    <input
                      type="range"
                      min={2}
                      max={18}
                      step={1}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="flex-1 accent-red-800"
                    />
                    <span className="text-[10px] font-black text-stone-700 w-8 text-center">{brushSize}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={clearSketch}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 text-stone-600 text-[11px] font-black hover:border-red-800 hover:text-red-800 transition-colors"
                      title="清空画布"
                    >
                      <i className="fas fa-trash-can mr-1"></i>重画
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[auto,1fr] gap-3 items-center">
                  <div
                    className="relative inline-flex"
                    onMouseEnter={() => {
                      if (popoverTimeoutRef.current) clearTimeout(popoverTimeoutRef.current);
                      setShowGuidePopover(true);
                    }}
                    onMouseLeave={() => {
                      popoverTimeoutRef.current = setTimeout(() => {
                        setShowGuidePopover(false);
                      }, 200);
                    }}
                  >
                    <button
                      onClick={() => setShowGuide((prev) => !prev)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-black border transition-all ${
                        showGuide
                          ? 'bg-amber-50 text-amber-900 border-amber-200'
                          : 'bg-white text-stone-500 border-stone-300'
                      }`}
                      onFocus={() => {
                        if (popoverTimeoutRef.current) clearTimeout(popoverTimeoutRef.current);
                        setShowGuidePopover(true);
                      }}
                      onBlur={() => {
                        popoverTimeoutRef.current = setTimeout(() => {
                          setShowGuidePopover(false);
                        }, 200);
                      }}
                    >
                      <i className={`fas ${showGuide ? 'fa-eye' : 'fa-eye-slash'} mr-1`}></i>
                      参考底图
                    </button>

                    {showGuidePopover && (
                      <div
                        className="absolute left-0 bottom-full mb-2 z-40 w-48 p-3 rounded-xl border border-amber-200 bg-white shadow-[0_14px_30px_rgba(0,0,0,0.2)]"
                        onMouseEnter={() => {
                          if (popoverTimeoutRef.current) clearTimeout(popoverTimeoutRef.current);
                          setShowGuidePopover(true);
                        }}
                        onMouseLeave={() => {
                          popoverTimeoutRef.current = setTimeout(() => {
                            setShowGuidePopover(false);
                          }, 200);
                        }}
                      >
                        <p className="text-[10px] font-black text-amber-900 mb-2 tracking-wide">底图透明度</p>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={10}
                            max={60}
                            step={1}
                            value={guideOpacity}
                            onChange={(e) => setGuideOpacity(Number(e.target.value))}
                            disabled={!showGuide}
                            className="flex-1 h-2 accent-amber-700 disabled:opacity-40"
                          />
                          <span className="text-xs font-black text-stone-700 w-8 text-center">{guideOpacity}%</span>
                        </div>
                        {!showGuide && (
                          <p className="text-[10px] text-stone-500 mt-2 leading-4">底图已隐藏，点击眼睛按钮可显示。</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="h-[34px] flex items-center overflow-hidden">
                    <div
                      className={`flex items-center gap-2 whitespace-nowrap overflow-x-auto md:overflow-visible transition-opacity ${
                        selectedTool === 'COLOR' ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                      }`}
                    >
                      <span className="text-[10px] font-black text-stone-600 whitespace-nowrap mr-1">{'\u6de1\u5f69\u989c\u8272'}</span>
                      {COLOR_SWATCHES.map((color) => (
                        <button
                          key={color}
                          onClick={() => setWashColor(color)}
                          className={`w-5 h-5 rounded-full border transition-all ${
                            washColor === color
                              ? 'border-stone-800 scale-110 ring-1 ring-stone-300'
                              : 'border-white shadow-sm hover:scale-105'
                          }`}
                          style={{ backgroundColor: color }}
                          aria-label={`\u9009\u62e9\u6de1\u5f69\u989c\u8272 ${color}`}
                        ></button>
                      ))}
                      <label className="inline-flex items-center gap-1 text-[10px] font-black text-stone-600 ml-1">
                        {'\u81ea\u9009'}
                        <input
                          type="color"
                          value={washColor}
                          onChange={(e) => setWashColor(e.target.value)}
                          className="w-6 h-6 border border-stone-300 rounded bg-transparent"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'SKETCH_TITLE':
        return (
          <div className="absolute inset-0 bg-[#fdf6e3] z-[260] flex flex-col items-center justify-center p-10 animate-fade-in bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] text-center">
            <div className="mb-12">
              <span className="text-[11px] font-black tracking-widest text-amber-800 bg-amber-50 px-4 py-1.5 rounded-full border border-amber-200 uppercase">文星题款</span>
              <h3 className="text-2xl font-black text-stone-900 mt-6 tracking-widest">请为画作亲笔题名</h3>
              <p className="text-xs text-stone-500 mt-2 italic font-medium">“墨迹初干，落款成真”</p>
            </div>

            <div className="w-full max-w-xs space-y-6">
              <div className="relative bg-white/60 p-1 border-2 border-stone-200 rounded-2xl shadow-inner focus-within:border-amber-800 transition-all">
                <input 
                  autoFocus
                  value={sketchTitleInput}
                  onChange={(e) => setSketchTitleInput(e.target.value)}
                  placeholder="在此输入题名..."
                  className="w-full bg-transparent py-5 px-6 text-center text-2xl font-serif text-stone-900 placeholder:text-stone-300 focus:outline-none"
                />
              </div>
              
              <button
                disabled={!sketchTitleInput.trim()}
                onClick={() => setExclusiveStep('SKETCH_RESULT')}
                className={`w-full py-4 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center justify-center gap-3 ${!sketchTitleInput.trim() ? 'bg-stone-200 text-stone-400 grayscale' : 'bg-stone-800 text-white hover:bg-stone-900 active:scale-95'}`}
              >
                盖印落款
                <i className="fas fa-stamp"></i>
              </button>
              
              <button 
                onClick={() => setExclusiveStep('SKETCH_DRAW')} 
                className="w-full py-2 text-xs text-stone-400 font-bold uppercase tracking-widest hover:text-stone-600 transition-colors"
              >
                返回修改画卷
              </button>
            </div>
          </div>
        );
      case 'SKETCH_RESULT':
        const displayName = userNickname || playerName || '东吴客'; // 优先使用登录昵称
        return (
          <div
            data-reading-scroll="true"
            className="absolute inset-0 bg-stone-900/60 backdrop-blur-xl z-[270] flex flex-col items-center justify-start p-4 md:p-8 animate-fade-in overflow-y-auto scrollbar-hide"
            onScroll={handleSketchResultScroll}
          >
            {/* 结果卡片 */}
            <div className="w-full max-w-md bg-[#fcf8e8] p-5 md:p-8 border-[12px] border-stone-200 shadow-[0_50px_100px_rgba(0,0,0,0.5)] relative text-center flex flex-col items-center animate-scale-in my-auto">
              {/* 画作展示区域 */}
              <div className="w-full aspect-[3/4] max-h-[50vh] bg-white rounded-sm shadow-inner mb-6 relative overflow-hidden border border-stone-100 flex items-center justify-center">
                {canvasDataUrl && (
                  <img src={canvasDataUrl} className="w-full h-full object-contain" alt="手绘作品" />
                )}
                {/* 题名 */}
                <div className="absolute top-6 left-6 writing-vertical-lr select-none h-auto max-h-[80%] overflow-visible">
                  <h4 className="font-serif text-2xl md:text-3xl text-stone-950 font-black leading-tight tracking-[0.2em] drop-shadow-sm">{sketchTitleInput}</h4>
                </div>
              </div>

              {/* 落款与印章区域 */}
              <div className="flex justify-between items-end w-full px-1 border-t border-stone-200/50 pt-4">
                <div className="text-left">
                  <p className="text-[10px] font-serif text-stone-500 italic leading-relaxed">
                    写生于天赐庄校区<br />
                    {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-serif text-stone-900 font-black tracking-widest">{displayName}</span>
                    <span className="text-[8px] text-stone-400 font-serif">写生遗墨</span>
                  </div>
                  <div className="w-auto min-w-[4rem] h-12 px-3 bg-red-800 shadow-lg flex items-center justify-center text-sm text-white font-serif transform rotate-3 border-2 border-red-700 select-none whitespace-nowrap">
                    <span className="leading-none">{displayName}印</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 底部反馈文本 */}
            <div className="mt-8 mb-4 text-center space-y-5 max-w-sm shrink-0">
              <p className="text-sm text-amber-50 drop-shadow-lg leading-loose italic font-medium px-4">
                “笔随心走，塔从手生。你已为这座四百年的文峰塔，留下一幅只属于你的肖像。”
              </p>
              <button 
                onClick={() => onComplete('手绘方塔图', `执笔绘塔，文气充沛。你亲手绘制的方塔肖像已被装裱收纳，见证了你与先贤跨越时空的艺术唱和。`)}
                className="w-full py-4 bg-amber-800 text-amber-50 rounded-2xl font-black shadow-[0_10px_30px_rgba(153,101,36,0.3)] hover:bg-amber-900 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                收纳画卷并完成修行
                <i className="fas fa-scroll"></i>
              </button>
            </div>

            {showSketchResultScrollHint && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex items-center gap-1 px-2 py-1 rounded-full bg-black/25 text-amber-50/95 text-[10px] font-black tracking-wide">
                <i className="fas fa-angles-down text-[9px] animate-bounce"></i>
                向下滑动查看按钮
              </div>
            )}
          </div>
        );

      // ---------- 红楼才女专属互动 ----------
      case 'TABLET_VIEW':
        return (
          <div data-reading-scroll="true" className="absolute inset-0 bg-[#fdf6e3] z-[250] flex flex-col items-center animate-fade-in overflow-y-auto p-6 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')]">
            <div className="w-full max-w-md bg-white/80 rounded-3xl shadow-2xl border-4 border-amber-100 overflow-hidden p-6 space-y-6">
              {/* 匾额图片 */}
              <div className="relative rounded-xl overflow-hidden border-4 border-amber-900/20 shadow-lg">
                <img 
                  src={`${IMAGE_BASE}文脉流长.jpg`} 
                  alt="文脉流长匾额" 
                  className="w-full h-auto object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x200?text=文脉流长";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
              </div>

              {/* 素笺文字 */}
              <div className="bg-amber-50 p-6 rounded-2xl border-l-8 border-amber-800 shadow-inner">
                <p className="text-sm text-stone-700 leading-relaxed italic font-serif">
                  “文徵明曾读书于此，其墨迹集为‘文脉流长’四字。今见此匾，如见先贤挥毫之姿。”
                </p>
              </div>

              {/* 摹韵按钮 */}
              <button
                onClick={() => {
                  setTastedChars([]); // 重置已品记录
                  setExclusiveStep('MOTION_SELECT');
                }}
                className="w-full py-4 bg-amber-700 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-amber-800 active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <i className="fas fa-feather-alt text-amber-200"></i>
                摹韵 · 细品四字
              </button>

              {/* 返回按钮 */}
              <button 
                onClick={() => setExclusiveStep('NONE')}
                className="w-full text-center text-[10px] text-stone-400 font-bold uppercase tracking-widest hover:text-stone-600 transition-colors"
              >
                暂罢品鉴
              </button>
            </div>
          </div>
        );

      case 'MOTION_SELECT':
        return (
          <div className="absolute inset-0 bg-[#fdf6e3] z-[260] flex flex-col items-center justify-center p-6 animate-fade-in bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')]">
            <div className="w-full max-w-md bg-white/90 rounded-3xl shadow-2xl border-4 border-amber-100 p-8">
              <div className="text-center mb-8">
                <span className="text-[10px] font-black tracking-[0.3em] text-amber-800 bg-amber-50 px-4 py-1.5 rounded-full border border-amber-200 uppercase">
                  摹韵 · 择字
                </span>
                <h3 className="text-xl font-black text-stone-900 mt-4">请任选一字，细品其韵</h3>
                <p className="text-xs text-stone-500 mt-1 italic">“点画之间，皆见风骨”</p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {characters.map((item) => {
                  const isTasted = tastedChars.includes(item.char);
                  return (
                    <button
                      key={item.char}
                      onClick={() => {
                        setSelectedChar(item.char);
                        setExclusiveStep('MOTION_RESULT');
                      }}
                      className="group relative aspect-square bg-stone-50 rounded-2xl overflow-hidden border-2 border-amber-800/20 hover:border-amber-800 hover:shadow-xl transition-all duration-300 active:scale-95"
                    >
                      {/* 实景图片 */}
                      <img 
                        src={`${IMAGE_BASE}${item.char}.jpg`}
                        alt={item.char}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // 图片加载失败时隐藏图片并显示备用文字
                          e.currentTarget.style.display = 'none';
                          const parent = e.currentTarget.parentElement;
                          if (parent) {
                            const fallbackDiv = document.createElement('div');
                            fallbackDiv.className = 'absolute inset-0 flex items-center justify-center bg-stone-100';
                            fallbackDiv.innerHTML = `<span class="text-5xl font-serif font-black text-stone-800">${item.char}</span>`;
                            parent.appendChild(fallbackDiv);
                          }
                        }}
                      />
                      
                      {/* 右上角“品”字按钮 */}
                      <div className="absolute top-2 right-2 w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <span className="text-[10px] font-black text-amber-800">品</span>
                      </div>

                      {/* 已品遮罩 */}
                      {isTasted && (
                        <div className="absolute inset-0 bg-amber-800/40 flex items-center justify-center backdrop-blur-[2px]">
                          <span className="text-white text-xs font-black px-2 py-1 bg-amber-900/80 rounded-full">已品</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* 完成修行按钮 - 仅当四字都品过后显示 */}
              {tastedChars.length === 4 && (
                <button
                  onClick={() => onComplete(
                    '文脉流长·品字笺',
                    '你已细品“文脉流长”四字之韵，感怀文徵明笔墨精神，悟得书法三昧。'
                  )}
                  className="mt-8 w-full py-4 bg-amber-800 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-amber-900 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <i className="fas fa-check-circle text-amber-300"></i>
                  收纳感悟并完成修行
                </button>
              )}

              <button 
                onClick={() => setExclusiveStep('TABLET_VIEW')}
                className="mt-8 w-full text-center text-[10px] text-stone-400 font-bold uppercase tracking-widest hover:text-stone-600 transition-colors"
              >
                返回匾额
              </button>
            </div>
          </div>
        );

      case 'MOTION_RESULT':
        const current = characters.find(c => c.char === selectedChar) || characters[0];
        return (
          <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-xl z-[270] flex flex-col items-center justify-center p-6 animate-fade-in">
            <div className="w-full max-w-md bg-[#fcf8e8] rounded-3xl shadow-[0_40px_80px_rgba(0,0,0,0.7)] border-4 border-white p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] pointer-events-none"></div>

              <div className="relative text-center space-y-8">
                {/* 放大字 - 仍用文字放大，如需图片可替换为图片 */}
                <div className="relative">
                  <div className="absolute inset-0 bg-amber-100/50 rounded-full blur-3xl"></div>
                  <div className="relative w-40 h-40 mx-auto bg-white rounded-3xl shadow-2xl border-4 border-amber-800/20 flex items-center justify-center">
                    <span className="text-7xl font-serif font-black text-stone-900">{current.char}</span>
                  </div>
                </div>

                {/* 笔意描述 */}
                <div className="bg-amber-50/80 p-6 rounded-2xl border-l-8 border-amber-800 shadow-inner">
                  <p className="text-lg text-stone-700 leading-relaxed font-serif italic">
                    “{current.desc}”
                  </p>
                </div>

                {/* 返回选字按钮 */}
                <button
                  onClick={() => setExclusiveStep('MOTION_SELECT')}
                  className="w-full py-4 bg-amber-700 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-amber-800 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  <i className="fas fa-arrow-left"></i>
                  返回选字
                </button>

                {/* 提示已品字数 */}
                <p className="text-xs text-stone-500">
                  已品 {tastedChars.length} / 4 字
                </p>
              </div>
            </div>
          </div>
        );

      // ---------- 科研先锋专属互动 ----------
     case 'INVESTIGATION':
  return (
    <div data-reading-scroll="true" className="absolute inset-0 bg-[#f5f5f4] z-[250] flex flex-col items-center animate-fade-in overflow-y-auto p-6">
      {/* 背景纹理 */}
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] pointer-events-none"></div>
      
      <div className="relative w-full max-w-2xl bg-white/90 rounded-3xl shadow-2xl border-4 border-stone-200 p-8">
        {/* 标题 */}
        <div className="text-center mb-4">
          <h3 className="text-2xl font-black text-stone-800 mb-2">文星阁建筑勘察记录表</h3>
          <div className="w-32 h-1 bg-stone-300 mx-auto"></div>
        </div>

        {/* 标签页 */}
        <div className="flex border-b-2 border-stone-200 mb-6">
          <button
            onClick={() => setActiveTab('CHRONOLOGY')}
            className={`flex-1 py-3 text-sm font-black tracking-wider transition-all ${
              activeTab === 'CHRONOLOGY'
                ? 'text-stone-900 border-b-2 border-stone-600'
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            修缮年表
          </button>
          <button
            onClick={() => setActiveTab('SPECS')}
            className={`flex-1 py-3 text-sm font-black tracking-wider transition-all ${
              activeTab === 'SPECS'
                ? 'text-stone-900 border-b-2 border-stone-600'
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            建筑规格
          </button>
        </div>

        {/* 内容区域 */}
        <div className="relative min-h-[320px] p-4 bg-stone-50/50 rounded-xl">
          {activeTab === 'CHRONOLOGY' ? (
            <div className="relative space-y-6">
              {/* 1. 修缮大事记列表（详细版） */}
              <div>
                <h4 className="text-sm font-black text-stone-700 border-l-4 border-stone-500 pl-2 mb-3">📜 修缮大事记</h4>
                <ul className="space-y-2 text-sm text-stone-600 leading-relaxed">
                  <li><span className="font-bold">明嘉靖辛丑年（1541）</span> 长洲县学由郡城东北迁至城东南，改福宁寺为学宫。</li>
                  <li><span className="font-bold">明万历己丑年（1589）</span> 侍御李尧民巡按姑苏，知府周继提出学宫左方（巽位）空缺，应建阁以“壮文明之象”。长洲知县陈其志捐俸筑台，台成高二丈余。</li>
                  <li><span className="font-bold">明万历丙申年（1596）</span> 知府赵可怀、长洲知县江盈科捐俸，正式修筑文星阁。数月落成，“崔嵬摩空，金碧陆离”。</li>
                  <li><span className="font-bold">明万历壬子年（1612）</span> 长洲知县韩原善主持，将文星阁南向稍移，重建于今址。</li>
                  <li><span className="font-bold">明崇祯六年（1633）</span> 有重修记录（现存崇祯癸酉年碑记）。</li>
                  <li><span className="font-bold">清顺治年间</span> 彭珑、吴愉、宋德宏在文星阁讲学，后建三贤祠。</li>
                  <li><span className="font-bold">清康熙二年（1663）</span> 彭氏家族出资重修文星阁，并于阁旁建桂香殿、朝元阁、时习堂、三贤祠等。</li>
                  <li><span className="font-bold">清康熙年间</span> 彭定求编纂《文星阁小志》二卷，收录历代碑记。</li>
                  <li><span className="font-bold">清乾隆十七年（1752）</span> 彭氏家族再次出资重修文星阁。</li>
                  <li><span className="font-bold">清同治年间</span> 桂香殿存续（现存建筑为同治年间遗构）。</li>
                  <li><span className="font-bold">1982年</span> 文星阁被列为苏州市文物保护单位。</li>
                  <li><span className="font-bold">20世纪后</span> 苏州大学（及前身江苏师范学院）先后对文星阁进行三次大型保护维修。</li>
                </ul>
              </div>

              {/* 2. 修缮记录表图片 */}
              <div className="border-t border-stone-200 pt-4">
                <h4 className="text-sm font-black text-stone-700 border-l-4 border-stone-500 pl-2 mb-3">📋 修缮记录表</h4>
                <div className="bg-white p-2 rounded-lg shadow-md">
                  <img 
                    src={`${IMAGE_BASE}文星阁修缮记录表.jpg`} 
                    alt="修缮记录表" 
                    className="w-full h-auto object-contain max-h-48"
                    onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
                  />
                </div>
              </div>

              {/* 3. 碑刻拓片（并排） */}
              <div className="border-t border-stone-200 pt-4">
                <h4 className="text-sm font-black text-stone-700 border-l-4 border-stone-500 pl-2 mb-3">🗿 碑刻拓片</h4>
                <div className="flex gap-4 justify-center">
                  <div className="flex-1 max-w-[45%] bg-white p-2 rounded-lg shadow-md">
                    <img 
                      src={`${IMAGE_BASE}明万历四十年《长洲县儒学重建文星阁记碑》原碑拓片.jpg`} 
                      alt="万历拓片" 
                      className="w-full h-auto object-contain"
                      onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
                    />
                    <p className="text-[10px] text-center text-stone-500 mt-1">明万历拓片</p>
                  </div>
                  <div className="flex-1 max-w-[45%] bg-white p-2 rounded-lg shadow-md">
                    <img 
                      src={`${IMAGE_BASE}崇祯六年《重修长洲县学文星阁记碑》原碑拓片.jpg`} 
                      alt="崇祯拓片" 
                      className="w-full h-auto object-contain"
                      onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
                    />
                    <p className="text-[10px] text-center text-stone-500 mt-1">明崇祯拓片</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // 建筑规格内容保持不变
            <div className="relative space-y-4">
              <h4 className="text-sm font-black text-stone-700 border-l-4 border-stone-500 pl-2">📐 现场勘测数据</h4>
              <ul className="space-y-2 text-sm text-stone-600 leading-relaxed">
                <li><span className="font-bold text-stone-800">通高：</span>约28米</li>
                <li><span className="font-bold text-stone-800">台基：</span>三级青石方台基，高6.5米，底边宽14.4米，逐级向上递减，南面八字形石级</li>
                <li><span className="font-bold text-stone-800">底层：</span>边宽8.6米，平面呈正方形，四面辟拱门</li>
                <li><span className="font-bold text-stone-800">结构：</span>无腰檐平座，自下而上逐层收分，轮廓挺直</li>
                <li><span className="font-bold text-stone-800">顶层：</span>木梁架结构，中心四方空井，横梁铸“文星宝阁”铭文，悬古钟</li>
                <li><span className="font-bold text-stone-800">阁顶：</span>四角攒尖顶，翼角起翘，葫芦结顶</li>
                <li><span className="font-bold text-stone-800">附属建筑：</span>阁南存清代同治年间桂香殿</li>
              </ul>
            </div>
          )}
        </div>

        {/* 完成勘察按钮 */}
        <button
          onClick={() => onComplete(
            '文星阁考察笔记',
            '数据已采集，规格已记录。这座四百年的文峰塔，从此纳入你的科研档案。'
          )}
          className="mt-8 w-full py-4 bg-stone-700 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-stone-800 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          <i className="fas fa-clipboard-check text-amber-300"></i>
          完成勘察并收纳笔记
        </button>

        {/* 返回按钮 */}
        <button 
          onClick={() => setExclusiveStep('NONE')}
          className="mt-4 w-full text-center text-[10px] text-stone-400 font-bold uppercase tracking-widest hover:text-stone-600 transition-colors"
        >
          暂罢记录
        </button>
      </div>
    </div>
  );
// ---------- 志愿者专属互动 ----------
case 'VOLUNTEER_SERVICE':
  return (
    <div data-reading-scroll="true" className="absolute inset-0 bg-[#f0f7f0] z-[250] flex flex-col items-center animate-fade-in overflow-y-auto p-6">
      <div className="w-full max-w-md bg-white/90 rounded-3xl shadow-2xl border-4 border-emerald-100 p-8">
        {/* 标题 */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <i className="fas fa-hands-helping text-3xl text-emerald-600"></i>
          </div>
          <h3 className="text-xl font-black text-stone-800">文星阁志愿服务</h3>
          <p className="text-xs text-stone-500 mt-1 italic">“奉献、友爱、互助、进步”</p>
        </div>

        {/* 描述文本 */}
        <div className="bg-emerald-50/50 p-4 rounded-xl border-l-4 border-emerald-500 mb-6">
          <p className="text-sm text-stone-700 leading-relaxed">
            文星阁前游客渐多，作为苏大志愿者，你可以为他们提供帮助。<br/>
            请选择一项志愿服务：
          </p>
        </div>

        {/* 三个选项 */}
        <div className="space-y-4">
          {/* 选项A：志愿讲解 */}
          <button
            onClick={() => {
              setSelectedVolunteerOption('A');
              setExclusiveStep('VOLUNTEER_RESULT');
            }}
            className="w-full flex items-center gap-4 p-4 bg-white border-2 border-emerald-200 rounded-2xl hover:border-emerald-500 hover:shadow-lg transition-all active:scale-95"
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0">
              <img 
                src={`${VOLUNTEER_IMAGE_BASE}志愿讲解.jpg`} 
                alt="志愿讲解" 
                className="w-full h-full object-cover"
                onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
              />
            </div>
            <div className="flex-1 text-left">
              <h4 className="font-black text-emerald-800">A. 志愿讲解</h4>
              <p className="text-xs text-stone-500">为游客讲述文星阁四百余年的历史故事</p>
            </div>
            <i className="fas fa-chevron-right text-emerald-400"></i>
          </button>

          {/* 选项B：文明引导 */}
          <button
            onClick={() => {
              setSelectedVolunteerOption('B');
              setExclusiveStep('VOLUNTEER_RESULT');
            }}
            className="w-full flex items-center gap-4 p-4 bg-white border-2 border-emerald-200 rounded-2xl hover:border-emerald-500 hover:shadow-lg transition-all active:scale-95"
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0">
              <img 
                src={`${VOLUNTEER_IMAGE_BASE}文明引导.jpg`} 
                alt="文明引导" 
                className="w-full h-full object-cover"
                onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
              />
            </div>
            <div className="flex-1 text-left">
              <h4 className="font-black text-emerald-800">B. 文明引导</h4>
              <p className="text-xs text-stone-500">引导游客文明参观，保护文物古迹</p>
            </div>
            <i className="fas fa-chevron-right text-emerald-400"></i>
          </button>

          {/* 选项C：环境维护 */}
          <button
            onClick={() => {
              setSelectedVolunteerOption('C');
              setExclusiveStep('VOLUNTEER_RESULT');
            }}
            className="w-full flex items-center gap-4 p-4 bg-white border-2 border-emerald-200 rounded-2xl hover:border-emerald-500 hover:shadow-lg transition-all active:scale-95"
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0">
              <img 
                src={`${VOLUNTEER_IMAGE_BASE}环境维护.jpg`} 
                alt="环境维护" 
                className="w-full h-full object-cover"
                onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
              />
            </div>
            <div className="flex-1 text-left">
              <h4 className="font-black text-emerald-800">C. 环境维护</h4>
              <p className="text-xs text-stone-500">协助清理周边环境，让文星阁更整洁</p>
            </div>
            <i className="fas fa-chevron-right text-emerald-400"></i>
          </button>
        </div>

        {/* 返回按钮 */}
        <button 
          onClick={() => setExclusiveStep('NONE')}
          className="mt-8 w-full text-center text-[10px] text-stone-400 font-bold uppercase tracking-widest hover:text-stone-600 transition-colors"
        >
          暂罢服务
        </button>
      </div>
    </div>
  );
  case 'VOLUNTEER_RESULT':
  const optionData = {
    A: {
      title: '志愿讲解',
      desc: `你走上前，微笑着向游客们介绍：
“这座文星阁始建于明代万历年间，至今已有四百多年历史。它是苏州文脉的象征，明清两代从这里走出了九位状元、三百多位进士。大家请看，阁身四方，逐层收分，顶上葫芦结顶，寓意‘文运亨通’……”
游客们听得入神，纷纷鼓掌致谢。一位老先生感叹：“多亏有你讲解，我们才真正看懂了这座塔！”`,
      item: '志愿讲解证（文星阁）',
      feedback: '你的讲解，让文星阁的故事又多了一位传颂者。',
      image: '志愿讲解.jpg'
    },
    B: {
      title: '文明引导',
      desc: `你注意到有小朋友试图攀爬青石台基，立即上前温和地提醒：
“小朋友，这是文物保护单位，不能攀爬哦。来，姐姐/哥哥带你从台阶慢慢走上去看。”
家长连忙道谢，小朋友也乖巧地点点头。周围游客投来赞许的目光。`,
      item: '文明引导记录',
      feedback: '你的耐心引导，守护了文物的尊严，也守护了游客的安全。',
      image: '文明引导.jpg'
    },
    C: {
      title: '环境维护',
      desc: `你发现石阶旁散落着几张纸屑和一个空水瓶，弯腰捡起，投入分类垃圾桶。
一位正在休息的老者微笑着点头：“年轻人，好样的！文星阁干净了，看着更精神。”
你心里暖暖的，继续巡视四周。`,
      item: '环保小卫士徽章',
      feedback: '一纸一屑皆细节，你的双手让文星阁焕发新颜。',
      image: '环境维护.jpg'
    }
  };
  const currentOption = selectedVolunteerOption ? optionData[selectedVolunteerOption] : optionData.A;
  const IMAGE_BASE_VOLUNTEER = 'picture/suda zhiyuanzhe/';

  return (
    <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-xl z-[270] flex flex-col items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-md bg-[#fcf8e8] rounded-3xl shadow-[0_40px_80px_rgba(0,0,0,0.7)] border-4 border-white p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] pointer-events-none"></div>

        <div className="relative text-center space-y-6">
          {/* 图标/图片 */}
          <div className="w-32 h-32 mx-auto bg-white rounded-2xl shadow-lg border-4 border-emerald-200 overflow-hidden">
            <img 
              src={`${IMAGE_BASE_VOLUNTEER}${currentOption.image}`}
              alt={currentOption.title}
              className="w-full h-full object-cover"
              onError={(e) => (e.target as HTMLImageElement).style.display = 'none'}
            />
          </div>

          {/* 标题 */}
          <h3 className="text-xl font-black text-stone-800">{currentOption.title}</h3>

          {/* 情景描述 */}
          <div className="bg-amber-50/80 p-5 rounded-xl border-l-8 border-emerald-600 text-left text-sm text-stone-700 leading-relaxed whitespace-pre-line">
            {currentOption.desc}
          </div>

          {/* 确认按钮 */}
          <button
            onClick={() => onComplete(currentOption.item, currentOption.feedback)}
            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            <i className="fas fa-check-circle text-amber-200"></i>
            确认并获得道具
          </button>

          {/* 返回重选 */}
          <button
            onClick={() => setExclusiveStep('VOLUNTEER_SERVICE')}
            className="text-sm text-stone-500 hover:text-stone-700 transition-colors underline underline-offset-2"
          >
            ← 重新选择
          </button>
        </div>
      </div>
    </div>
  );
      default:
        return null;
    }
  };

  const renderContent = () => {
    switch (currentChapter) {
      case 'ORIGIN':
        return (
          <div className="animate-fade-in space-y-4">
            <div className="relative rounded-2xl overflow-hidden border-2 border-amber-200 shadow-xl">
              <img src={`${IMAGE_BASE}文星阁历史照片.jpg`} className="w-full h-56 object-cover" alt="文星阁历史照片" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 p-3">
                <p className="text-white text-[10px] font-bold">文星阁 · 历史影像</p>
              </div>
            </div>
            <div className="bg-white/60 p-5 rounded-2xl border border-red-100 italic text-sm leading-loose text-red-950">
              “文星阁巍然耸立于苏州大学天赐庄校区，又称方塔、钟楼。此处曾是明代长洲县学所在，塔建于万历丙申（1596）年。现存之阁为万历壬子（1612）年重建。”
            </div>
            <div className="p-4 bg-stone-100 rounded-xl border-l-4 border-red-800">
               <p className="text-xs text-gray-700 leading-relaxed">
                 清代学者尤侗曾赞曰：<span className="font-bold text-red-900">“吾郡之有文星阁，位在巽方，总持文教。”</span>自此人才蔚起，科甲鼎盛。
               </p>
            </div>
            <img src={`${IMAGE_BASE}文星阁图.jpg`} className="w-full rounded-xl shadow-sm border border-stone-200" alt="文星阁图" />
          </div>
        );
      case 'STRUCTURE':
        return (
          <div className="animate-fade-in space-y-4">
             <div className="flex gap-4">
               <div className="flex-1 bg-stone-100 rounded-xl p-4 border border-stone-200">
                 <h4 className="text-[10px] font-black text-red-800 mb-1">通高</h4>
                 <p className="text-2xl font-black text-stone-800">28<span className="text-sm ml-1">米</span></p>
               </div>
               <div className="flex-1 bg-stone-100 rounded-xl p-4 border border-stone-200">
                 <h4 className="text-[10px] font-black text-red-800 mb-1">平面形制</h4>
                 <p className="text-2xl font-black text-stone-800">正方形</p>
               </div>
             </div>
             <p className="text-xs text-gray-700 leading-loose indent-8">
               俗称“方塔”。各层四面辟拱门，层间无腰檐平座。自下而上逐层作不甚明显的收分，轮廓挺直。上覆四角攒尖顶，翼角起翘，宛如鸟翼，翩翩欲飞。
             </p>
             <div className="relative rounded-2xl overflow-hidden border-2 border-stone-200 shadow-lg">
                <img src={`${IMAGE_BASE}长州县学学宫图.jpg`} className="w-full object-contain" alt="长州县学学宫图" />
                <div className="absolute top-2 left-2 bg-white/80 px-2 py-1 rounded text-[8px] font-bold text-stone-600">史料：长洲县学学宫图</div>
             </div>
             <p className="text-[10px] text-gray-500 italic text-center">“塔下辅以三级青石方台基，逐级向上递减，南面石级作八字形。”</p>
          </div>
        );
      case 'INTERIOR':
        return (
          <div className="animate-fade-in space-y-4">
            <div className="relative rounded-2xl overflow-hidden">
               <img src={`${IMAGE_BASE}文星阁远景.jpg`} className="w-full h-40 object-cover" alt="文星阁远景" />
               <div className="absolute inset-0 bg-black/20"></div>
               <div className="absolute bottom-4 left-4 text-white">
                 <h4 className="text-lg font-black">拾级而登</h4>
                 <p className="text-[10px] opacity-80">三层阁楼，钟声远近</p>
               </div>
            </div>
            <div className="space-y-3">
              <div className="bg-white p-4 rounded-xl border border-red-50 shadow-sm">
                <h5 className="text-sm font-black text-red-900 mb-1">第一层：诗韵</h5>
                <p className="text-[11px] text-gray-600 leading-relaxed">展示明清士人登阁所留之诗句《登文星阁》，盛赞其文华灿烂，光照斗牛。</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-red-50 shadow-sm">
                <h5 className="text-sm font-black text-red-900 mb-1">第二层：瑰丽</h5>
                <p className="text-[11px] text-gray-600 leading-relaxed">展示长洲县令韩原善与诸子登顶之作，见证文人雅集之气韵。</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-red-50 shadow-sm">
                <h5 className="text-sm font-black text-red-900 mb-1">第三层：古钟</h5>
                <p className="text-[11px] text-gray-600 leading-relaxed">悬挂长期保存的古钟，“文星阁，又名钟楼……层阁耸峙，钟声闻远近。”</p>
              </div>
            </div>
          </div>
        );
      case 'DA-DIAN':
        return (
          <div className="animate-fade-in space-y-8 pb-4">
             <div className="bg-white/40 p-5 rounded-3xl border border-red-50 text-[13px] text-stone-800 leading-loose font-medium italic text-center">
               大殿正门有两块醒目的匾额<br/>红色的横匾写着“桂香殿”三字<br/>寓意蟾宫折桂、科帷报捷<br/>竖匾上的石绿色题字是“长洲县学纪念馆”<br/>两块匾额由当代书法名家、四次书法“兰亭奖”得主<br/>苏大华人德教授所题写
             </div>
             <div className="space-y-3">
               <div className="relative rounded-2xl overflow-hidden border-2 border-amber-300 shadow-[0_15px_30px_rgba(153,27,27,0.1)]">
                 <img src={`${IMAGE_BASE}桂香殿2.jpg`} className="w-full h-auto block" alt="桂香殿匾额" />
               </div>
               <div className="bg-amber-50/80 px-4 py-2.5 rounded-2xl border-l-4 border-amber-400 flex items-center gap-3">
                 <i className="fas fa-tag text-amber-600 text-[10px]"></i>
                 <p className="text-amber-900 text-[11px] font-black tracking-wider leading-relaxed">
                   匾额：红匾“桂香殿”与石绿题字“长洲县学纪念馆”
                 </p>
               </div>
             </div>
              <div className="bg-white/40 p-5 rounded-3xl border border-red-50 text-[13px] text-stone-800 leading-loose font-medium italic text-center">
               步入大殿，左右两边垂挂的帷幔上印着一副对联<br/>“悠悠天赐庄，春风化雨传今日；巍巍文星阁，秋榜登魁忆昨时”<br/>意指此地近五百年来崇文重教，中华教育文明绵延不绝
             </div>
             <div className="space-y-3">
               <div className="relative rounded-2xl overflow-hidden border-2 border-stone-200 shadow-[0_15px_30px_rgba(0,0,0,0.05)]">
                 <img src={`${IMAGE_BASE}桂香殿.jpg`} className="w-full h-auto block" alt="桂香殿对联" />
               </div>
               <div className="bg-stone-100/80 px-4 py-2.5 rounded-2xl border-l-4 border-stone-400 flex items-center gap-3">
                 <i className="fas fa-scroll text-stone-600 text-[10px]"></i>
                 <p className="text-stone-900 text-[11px] font-black tracking-wider leading-relaxed">
                   抱柱对联：“中天星彩腾奎璧，此地人文射斗牛”
                 </p>
               </div>
             </div>
             <div className="bg-white/40 p-5 rounded-3xl border border-red-50 text-[13px] text-stone-800 leading-loose font-medium italic text-center">
               西边整墙是恢宏壮观的明清登科进士黄榜
             </div>
             <div className="bg-white p-6 rounded-[2.5rem] border border-stone-200 shadow-sm relative overflow-hidden">
               <div className="absolute -right-6 -top-6 opacity-5 pointer-events-none">
                 <i className="fas fa-award text-8xl text-red-900"></i>
               </div>
               <h5 className="text-sm font-black mb-4 flex items-center gap-2 text-red-900">
                 <i className="fas fa-list-ol"></i>
                 明清登科进士黄榜
               </h5>
               <div className="rounded-2xl overflow-hidden border border-stone-100 shadow-inner">
                 <img src={`${IMAGE_BASE}明清登科进士黄榜.jpg`} className="w-full h-auto" alt="进士黄榜" />
               </div>
               <p className="text-[11px] text-gray-500 leading-loose mt-4 text-center">
                 这里记载了长洲县学中第的登科进士 <span className="text-red-800 font-black">374</span> 名<br/>其中状元 <span className="text-red-800 font-black">9</span> 名、榜眼 <span className="text-red-800 font-black">2</span> 名、探花 <span className="text-red-800 font-black">5</span> 名。
               </p>
             </div>
          </div>
        );
      case 'SAGES':
        return (
          <div className="animate-fade-in space-y-12">
            <div className="space-y-4">
              <div className="bg-white rounded-3xl p-6 border-2 border-red-50 shadow-sm">
                <h5 className="text-sm font-black text-red-950 mb-3 flex items-center gap-2">
                  <i className="fas fa-landmark text-red-800"></i>
                  文星阁厅：长洲名贤长廊
                </h5>
                <p className="text-[11px] text-gray-700 leading-loose">
                  文星阁厅内，展出了<span className="font-bold text-red-900">35位长洲名贤</span>的生平。这里记录了文徵明（曾在长洲县学读书）、吴宽、文震孟等名贤生平，同时也记录了学校对文星阁作出的三次重大保护维修，守护着这段“苏州状元甲天下”的瑰丽传奇。
                </p>
              </div>
              <div className="grid grid-cols-5 gap-3 h-52">
                <div className="col-span-3 h-full">
                  <img src={`${IMAGE_BASE}文星阁厅1.jpg`} className="w-full h-full object-cover rounded-3xl border-2 border-white shadow-lg hover:scale-[1.02] transition-transform duration-500" alt="文星阁厅1" />
                </div>
                <div className="col-span-2 grid grid-rows-2 gap-3 h-full">
                  <img src={`${IMAGE_BASE}文星阁厅2.jpg`} className="w-full h-full object-cover rounded-3xl border-2 border-white shadow-lg hover:scale-[1.02] transition-transform duration-500" alt="文星阁厅2" />
                  <img src={`${IMAGE_BASE}文星阁厅3.jpg`} className="w-full h-full object-cover rounded-3xl border-2 border-white shadow-lg hover:scale-[1.02] transition-transform duration-500" alt="文星阁厅3" />
                </div>
              </div>
            </div>
            <div className="bg-red-900 text-amber-50 rounded-[2.5rem] overflow-hidden shadow-2xl relative">
              <div className="absolute top-0 right-0 w-32 h-32 opacity-10 -mr-8 -mt-8 rotate-12">
                <i className="fas fa-history text-8xl"></i>
              </div>
              <div className="p-8 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-amber-400/30"></div>
                  <h5 className="text-[10px] font-black tracking-[0.3em] uppercase text-amber-200">名贤详述 · 天赐起源</h5>
                  <div className="h-px flex-1 bg-amber-400/30"></div>
                </div>
                <div className="flex flex-row items-center gap-6">
                  <div className="w-[35%] shrink-0">
                    <div className="bg-white p-2 rounded-2xl shadow-xl transform -rotate-1">
                      <img src={`${IMAGE_BASE}韩雍.jpg`} className="w-full h-auto rounded-xl object-contain border border-stone-100" alt="韩雍完整画像" />
                      <div className="mt-2 text-center">
                        <span className="text-[9px] font-black text-red-900 px-2 py-0.5 bg-red-50 rounded-full whitespace-nowrap">都御史 · 韩雍</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 space-y-4">
                    <p className="text-[12px] leading-relaxed font-medium">
                      其中，<span className="text-amber-300 font-black">韩雍</span>官至都御史，因平定两广有功，被明宪宗赐地建宅。
                    </p>
                    <p className="text-[12px] leading-relaxed font-medium">
                      其宅地后名<span className="text-amber-300 font-black">“天赐庄”</span>，这便是苏州大学天赐庄校区名称的由来。
                    </p>
                    <div className="inline-block py-2 px-3 bg-white/10 rounded-xl border border-white/10 text-[9px] font-black tracking-widest uppercase opacity-80">
                       Historic Origin
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-center opacity-40 pt-4 pb-4">
               <p className="text-[10px] font-serif italic tracking-widest text-red-900">“中天星彩腾奎璧，此地人文射斗牛”</p>
            </div>
          </div>
        );
    }
  };

  const isConfucian = role === RoleType.CONFUCIAN;
  const isPoet = role === RoleType.POET;
  const isPainter = role === RoleType.PAINTER;
  const isTalented = role === RoleType.TALENTED;
  const isPioneer = role === RoleType.PIONEER;
  const isVolunteer = role === RoleType.VOLUNTEER;

  return (
    <div ref={actionRootRef} className="absolute inset-0 bg-red-950/40 backdrop-blur-xl flex items-center justify-center z-[200] p-4">
      <div className="bg-[#fdf6e3] w-full max-w-lg rounded-[3rem] h-[85vh] shadow-[0_40px_100px_rgba(0,0,0,0.6)] border-4 border-white flex flex-col relative overflow-hidden animate-dialog-pop">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')] pointer-events-none"></div>

        {/* Exclusive Interaction Overlay */}
        {renderExclusiveContent()}

        <div className="p-8 pb-4 shrink-0 relative z-10">
          <div className="flex justify-between items-center mb-2">
            <div>
              <h2 className="text-2xl font-black text-red-950">数字文星阁 · 览胜</h2>
              <p className="text-[10px] text-red-800/60 font-black tracking-widest uppercase">Cultural Heritage Experience</p>
            </div>
            <button onClick={onCancel} className="w-10 h-10 rounded-full bg-white/50 text-red-900 flex items-center justify-center hover:bg-white transition-colors shadow-sm">
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="flex gap-1 mt-6 overflow-x-auto scrollbar-hide pb-2">
            {[
              { id: 'ORIGIN', label: '源流', icon: 'fa-history' },
              { id: 'STRUCTURE', label: '建筑', icon: 'fa-ruler-combined' },
              { id: 'INTERIOR', label: '楼层', icon: 'fa-layer-group' },
              { id: 'DA-DIAN', label: '大殿', icon: 'fa-archway' },
              { id: 'SAGES', label: '名贤', icon: 'fa-users-viewfinder' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setCurrentChapter(tab.id as Chapter)}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-[10px] font-black transition-all flex items-center gap-1.5 shadow-sm border ${
                  currentChapter === tab.id 
                  ? 'bg-red-800 text-white border-red-900' 
                  : 'bg-white text-gray-400 border-red-50 hover:bg-red-50'
                }`}
              >
                <i className={`fas ${tab.icon}`}></i>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div data-reading-scroll="true" className="flex-1 overflow-y-auto px-8 pb-8 scrollbar-hide relative z-10">
          {renderContent()}
        </div>

        <div className="p-8 bg-white/60 border-t border-red-100 flex items-center justify-between shrink-0 relative z-10">
          <div className="flex flex-col">
            <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">研读进度</span>
            <div className="flex gap-1.5 mt-1.5">
              {['ORIGIN', 'STRUCTURE', 'INTERIOR', 'DA-DIAN', 'SAGES'].map((ch, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-500 ${
                  currentChapter === ch ? 'w-8 bg-red-800' : 'w-3 bg-gray-200'
                }`}></div>
              ))}
            </div>
          </div>

          {currentChapter === 'SAGES' ? (
            <div className="flex gap-3">
              {isConfucian && (
                <button 
                  onClick={() => setExclusiveStep('SCROLL')}
                  className="bg-gradient-to-r from-amber-600 to-amber-800 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-brush text-amber-200"></i>
                  寻名并列
                </button>
              )}
              {isPoet && (
                <button 
                  onClick={() => setExclusiveStep('POEM_READ')}
                  className="bg-gradient-to-r from-amber-600 to-amber-800 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-feather-pointed text-amber-200"></i>
                  读诗唱和
                </button>
              )}
              {isPainter && (
                <button 
                  onClick={() => setExclusiveStep('SKETCH_DRAW')}
                  className="bg-gradient-to-r from-stone-600 to-stone-800 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-paint-brush text-amber-200"></i>
                  执笔绘塔
                </button>
              )}
              {isTalented && (
                <button 
                  onClick={() => setExclusiveStep('TABLET_VIEW')}
                  className="bg-gradient-to-r from-amber-600 to-amber-800 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-landmark text-amber-200"></i>
                  品匾
                </button>
              )}
              {isPioneer && (
                <button 
                  onClick={() => {
                    setActiveTab('CHRONOLOGY'); // 重置到第一个标签
                    setExclusiveStep('INVESTIGATION');
                  }}
                  className="bg-gradient-to-r from-stone-600 to-stone-800 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-clipboard-list text-amber-200"></i>
                  考察记录
                </button>
              )}
              {isVolunteer && (
      <button 
        onClick={() => setExclusiveStep('VOLUNTEER_SERVICE')}
        className="bg-gradient-to-r from-emerald-600 to-emerald-800 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
      >
        <i className="fas fa-hand-holding-heart text-amber-200"></i>
        提供志愿服务
      </button>
    )}
              {!isConfucian && !isPoet && !isPainter && !isTalented && !isPioneer && !isVolunteer &&(
                <button 
                  onClick={() => onComplete('文星墨卷', '你已尽览长洲县学与苏大百年文脉，感悟“苏州状元甲天下”之厚重，博学值大幅提升。')}
                  className="bg-red-800 text-white px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:bg-red-900 active:scale-95 transition-all flex items-center gap-2"
                >
                  <i className="fas fa-feather-pointed text-amber-400"></i>
                  完成修行
                </button>
              )}
            </div>
          ) : (
            <button 
              onClick={() => {
                const chapters: Chapter[] = ['ORIGIN', 'STRUCTURE', 'INTERIOR', 'DA-DIAN', 'SAGES'];
                const nextIdx = chapters.indexOf(currentChapter) + 1;
                if (nextIdx < chapters.length) {
                  setCurrentChapter(chapters[nextIdx]);
                }
              }}
              className="bg-stone-800 text-white px-8 py-4 rounded-2xl font-black text-sm shadow-xl active:scale-95 transition-all flex items-center gap-3"
            >
              继续研读
              <i className="fas fa-arrow-right text-[10px]"></i>
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.6s cubic-bezier(0.2, 0, 0.2, 1) forwards; }
        
        @keyframes dialog-pop {
          from { opacity: 0; transform: scale(0.95) translateY(30px); filter: blur(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
        }
        .animate-dialog-pop { animation: dialog-pop 0.6s cubic-bezier(0.19, 1, 0.22, 1) forwards; }

        @keyframes scroll-names {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        .animate-scroll-names {
          animation: scroll-names 15s linear infinite;
        }

        @keyframes ink-spread {
          from { filter: blur(5px); opacity: 0; transform: scale(0.95); }
          to { filter: blur(0); opacity: 1; transform: scale(1); }
        }
        .animate-ink-spread {
          animation: ink-spread 1.5s ease-out forwards;
        }

        @keyframes scale-in {
          from { transform: scale(0.9) opacity: 0; }
          to { transform: scale(1) opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }

        .writing-vertical-lr {
          writing-mode: vertical-lr;
          text-orientation: upright;
        }

        .cursor-brush {
          cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m12 19 7-7 3 3-7 7-3-3z'/%3E%3Cpath d='m18 13-1.5-7.5L2 2l3.5 14.5L13 18'/%3E%3Cpath d='m2 2 20 20'/%3E%3C/svg%3E") 16 16, auto;
        }
      `}</style>
    </div>
  );
};

export default WenxinPavilionAction;
  const COLOR_SWATCHES = ['#8b5e3c', '#d97706', '#b91c1c', '#7c3aed', '#2563eb', '#0f766e', '#059669', '#334155'];
