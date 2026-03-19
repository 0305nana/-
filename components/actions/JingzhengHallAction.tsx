import React, { useState, useEffect, useRef } from 'react';
import { RoleType } from '../../types';

interface JingzhengHallActionProps {
  role?: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
  userNickname?: string;
}

type ExplorePointId = 'FOUNDATION' | 'NAMING' | 'ARCHITECTURE' | 'DETAILS' | 'PRESENT';

interface ExplorePoint {
  id: ExplorePointId;
  title: string;
  subtitle: string;
  icon: string;
  images: string[];
  content: string[];
}

// 统一图片路径
const IMAGE_BASE = '/picture/others/jingzhenglou/';
const REWARD_ICON = '/picture/others/daojv/%E7%B2%BE%E6%AD%A3%E6%A5%BC%E6%98%8E%E4%BF%A1%E7%89%87.png';

const explorePoints: ExplorePoint[] = [
  {
    id: 'FOUNDATION',
    title: '始建',
    subtitle: '建造缘起与过程',
    icon: 'fa-hammer',
    images: [
      `${IMAGE_BASE}孙乐文肖像.jpg`,
      `${IMAGE_BASE}精正楼照片3.png`,
    ],
    content: [
      '1908年，东吴大学第二座教学楼开始筹建。建设资金来自美国弗吉尼亚州林奇堡（Lynchburg）考特街区教堂的慷慨捐赠——价值20000美元的黄金。经过四年施工，大楼于1912年落成。',
      '首任校长孙乐文在1909年的报告中写道：“建成后将是一座非常漂亮的大楼，这不但大大增加学校资产，还有利于我们提高工作效率。”',
      '1910年，大楼主体完工，一楼设工程系工场，其余为行政办公室、中学部教室及文学会大厅。1912年正式投入使用，内部配备了美式家具。'
    ]
  },
  {
    id: 'NAMING',
    title: '命名',
    subtitle: '孙乐文与孙堂',
    icon: 'fa-feather-pointed',
    images: [
      `${IMAGE_BASE}孙乐文肖像2.jpg`,
      `${IMAGE_BASE}精正楼横幅长图.jpg`,
    ],
    content: [
      '1911年3月，东吴大学首任校长孙乐文（David L. Anderson）积劳成疾，偶染肺炎去世，享年61岁。',
      '孙乐文，1850年生于美国南卡罗来纳州，1882年来华传教，1896年在苏州创办宫巷书院，1900年出任东吴大学首任校长。他为学校筹措经费、建设校舍呕心沥血，奠定了东吴大学的根基。',
      '为纪念他的卓越贡献，1912年11月，这座新落成的大楼被命名为“孙堂”（Anderson Hall）。《回源》一文中写道：“孙堂之广厦万间，遂矗立碧云天上……复为建立华表，以志其向往之深。”',
      '如今，楼内走廊仍陈列着数学科学学院的院史沿革，诉说着百年的传承。'
    ]
  },
  {
    id: 'ARCHITECTURE',
    title: '筑影',
    subtitle: '哥特复兴式建筑',
    icon: 'fa-archway',
    images: [
      `${IMAGE_BASE}精正楼照片2.png`,
      `${IMAGE_BASE}精正楼照片.png`,
    ],
    content: [
      '精正楼坐西朝东，平面布局基本对称，楼高四层，局部五层（含塔楼），总建筑面积3000平方米。主体采用砖木混合结构，红砖为主，局部青砖，外墙厚度逐层递减。',
      '建筑风格以英国哥特复兴式为主，同时融合欧洲中世纪城堡的厚重与内向特色。主立面入口为两层通高的尖券门廊，轮廓庄重，比例均衡。两端塔楼原为楼梯和库房，顶部设有眺望台，当年东吴大学学生军乐队常在此平台演奏，为运动会助兴。',
      '大面积清水红砖间或夹杂青砖及石材，形成丰富的肌理。自二层以上每开间设砖墩（壁柱）突出室外，水平腰箍加强整体性，既美观又坚固。'
    ]
  },
  {
    id: 'DETAILS',
    title: '细部',
    subtitle: '石雕花饰与开窗',
    icon: 'fa-magnifying-glass',
    images: [
      `${IMAGE_BASE}精正楼门洞特写.jpg`,
      `${IMAGE_BASE}门洞上部的精美的石雕花饰.jpg`,
      `${IMAGE_BASE}精正楼窗户.jpg`,
    ],
    content: [
      '精正楼的细部装饰堪称一绝，是近代西式风格建筑中难得的精品。',
      '门洞石雕：入口尖券门洞上部缀有精美的石雕花饰，繁复细腻，充满哥特式的浪漫气息。',
      '开窗之变：底层窗洞用石砌过梁，二层为弧度平缓的红砖发券，三、四层则变为四圆心尖券。各窗外框以宽隅石镶边，形成凹凸肌理，光影之下格外生动。',
      '装饰元素：腰线、檐下盲券、齿饰、雉堞、隅石、扶壁、雕刻……每一处都精心雕琢，既整体又富于变化。'
    ]
  },
  {
    id: 'PRESENT',
    title: '今貌',
    subtitle: '藤蔓掩映的数学楼',
    icon: 'fa-leaf',
    images: [
      `${IMAGE_BASE}精正楼横幅长图.jpg`,
      `${IMAGE_BASE}精正楼走廊.jpg`,
    ],
    content: [
      '如今，精正楼是苏州大学数学科学学院办公楼，又名为“精正楼”，取“精益求精、正气浩然”之意。',
      '夏日里，整座建筑立面爬满了葱郁的藤蔓，与美国东部常春藤大学校舍的面貌十分相似。斜阳夕照下，红砖、绿叶、石雕交相辉映，备显高贵、神秘与幽静。',
      '楼内走廊设有数科院的历史沿革、人才培育、学科发展等展示，见证着一代代学子的成长。拾级而上的木楼梯，仍保留着百年前的质朴与厚重。虽内部办公区不对外开放，但外观的壮丽已足以让人流连。'
    ]
  }
];

const placeholderImage = 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100%25\' height=\'100%25\' viewBox=\'0 0 100 100\'%3E%3Crect width=\'100\' height=\'100\' fill=\'%23f0f0f0\'/%3E%3Ctext x=\'10\' y=\'55\' font-family=\'Arial\' font-size=\'12\' fill=\'%23999\'%3E暂无图片%3C/text%3E%3C/svg%3E';

const JingzhengHallAction: React.FC<JingzhengHallActionProps> = ({
  onComplete,
  onCancel
}) => {
  const [exploredPoints, setExploredPoints] = useState<ExplorePointId[]>([]);
  const [activePoint, setActivePoint] = useState<ExplorePoint | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [hasAutoTriggered, setHasAutoTriggered] = useState(false);

  const detailScrollRef = useRef<HTMLDivElement>(null);

  const isAllExplored = exploredPoints.length === explorePoints.length;

  useEffect(() => {
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [activePoint]);

  // 集齐后自动弹出奖励界面
  useEffect(() => {
    if (isAllExplored && activePoint === null && !hasAutoTriggered) {
      const timer = setTimeout(() => {
        setShowReward(true);
        setHasAutoTriggered(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isAllExplored, activePoint, hasAutoTriggered]);

  const handlePointClick = (point: ExplorePoint) => {
    if (!exploredPoints.includes(point.id)) {
      setExploredPoints(prev => [...prev, point.id]);
    }
    setActivePoint(point);
  };

  const handleCloseDetail = () => {
    setActivePoint(null);
  };

  const handleRewardConfirm = () => {
    onComplete(
      '精正楼明信片', 
      '一套复古明信片，共五张，分别印有精正楼不同角度的精美照片。背面印有建筑小史和一句寄语：“红砖不语，雕花无言，唯时光见证。”'
    );
    onCancel();
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = placeholderImage;
  };

  // ==========================================
  // 各门类专属图文排版设计
  // ==========================================
  const renderDetailContent = (point: ExplorePoint) => {
    switch (point.id) {
      case 'FOUNDATION':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
            {/* 图文混排：肖像与文字 */}
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="md:w-1/3 shrink-0">
                <div className="relative bg-white p-2 pb-8 shadow-[0_8px_20px_rgba(0,0,0,0.08)] border border-[#EBE3D5] transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                  <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-[#DCD3C0] opacity-80"></div>
                  <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-[#DCD3C0] opacity-80"></div>
                  <img src={point.images[0]} alt="孙乐文肖像" className="w-full h-auto object-cover sepia-[.3] contrast-[0.95]" onError={handleImageError} />
                  <div className="absolute bottom-2 left-0 w-full text-center text-[11px] text-stone-500 font-serif tracking-widest">首任校长 孙乐文</div>
                </div>
              </div>
              <div className="md:w-2/3 space-y-6">
                <p className="first-letter:text-4xl first-letter:font-black first-letter:text-[#8B3A3A] first-letter:mr-2 first-letter:float-left first-letter:mt-1 first-letter:leading-none text-stone-700 leading-relaxed font-serif text-[15px] text-justify">
                  {point.content[0]}
                </p>
                <div className="bg-[#F4F1E8] p-5 border-l-4 border-[#8B3A3A] relative">
                  <i className="fas fa-quote-left absolute top-3 left-3 text-[#DCD3C0] opacity-40 text-2xl"></i>
                  <p className="text-[14px] italic text-stone-600 text-justify leading-relaxed relative z-10 pl-6">
                    {point.content[1].replace('首任校长孙乐文在1909年的报告中写道：“', '').replace('”', '')}
                  </p>
                  <div className="text-right text-[10px] text-stone-400 mt-2 font-serif">— 1909年 东吴大学年度报告</div>
                </div>
              </div>
            </div>
            
            {/* 早期历史照片横向展示 */}
            <div className="relative group">
              <div className="w-full h-px bg-[#DCD3C0] mb-8 relative">
                <div className="absolute left-1/2 -translate-x-1/2 -top-3 bg-[#F9F7F1] px-4 text-[#8B3A3A] opacity-50"><i className="fas fa-landmark"></i></div>
              </div>
              <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify mb-6">{point.content[2]}</p>
              <div className="relative border-[6px] border-white shadow-lg bg-stone-100">
                <img src={point.images[1]} alt="早期精正楼" className="w-full h-auto max-h-[300px] object-cover object-top sepia-[.2] transition-all duration-700 group-hover:sepia-0" onError={handleImageError} />
                <div className="absolute bottom-3 right-3 bg-black/50 text-white text-[10px] px-2 py-1 tracking-wider backdrop-blur-sm">EARLY ANDERSON HALL</div>
              </div>
            </div>
          </div>
        );

      case 'NAMING':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
            <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify px-2">
              {point.content[0]}
            </p>

            {/* 人物卡片 */}
            <div className="flex flex-col md:flex-row gap-6 items-center bg-white p-6 border border-[#E2D5C3] shadow-[0_4px_15px_rgba(0,0,0,0.03)] relative">
              <div className="absolute -top-3 -left-3 text-4xl text-[#8B3A3A] opacity-10"><i className="fas fa-feather-pointed"></i></div>
              <div className="md:w-1/3 shrink-0 flex justify-center">
                <div className="w-32 h-32 md:w-40 md:h-40 border-4 border-[#F9F7F1] shadow-inner rounded-full overflow-hidden relative">
                  <img src={point.images[0]} alt="孙乐文" className="w-full h-full object-cover object-top sepia-[.4]" onError={handleImageError} />
                </div>
              </div>
              <div className="md:w-2/3">
                <p className="text-stone-700 leading-relaxed font-serif text-[14px] text-justify">
                  {point.content[1]}
                </p>
              </div>
            </div>

            {/* 核心命名故事 */}
            <div className="space-y-6">
              <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify">
                {point.content[2]}
              </p>
              <div className="relative border-[8px] border-white shadow-xl bg-stone-100 group overflow-hidden">
                <img src={point.images[1]} alt="精正楼横幅" className="w-full h-48 md:h-64 object-cover sepia-[.1] transform group-hover:scale-105 transition-transform duration-1000" onError={handleImageError} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-lg font-serif tracking-[0.2em] font-medium border-l-4 border-[#8B3A3A] pl-3 drop-shadow-md">“孙堂之广厦万间，遂矗立碧云天上”</p>
                </div>
              </div>
              <p className="text-stone-600 italic font-serif text-[14px] text-center pt-4 opacity-80">
                {point.content[3]}
              </p>
            </div>
          </div>
        );

      case 'ARCHITECTURE':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
             <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify first-letter:text-3xl first-letter:font-black first-letter:text-[#8B3A3A] first-letter:mr-1">
               {point.content[0]}
             </p>
             
             {/* 建筑双图并列展现 */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="relative bg-white p-3 pb-10 shadow-lg border border-[#EBE3D5] transform hover:-translate-y-2 transition-transform duration-500">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="h-56 overflow-hidden flex items-center justify-center bg-stone-100">
                    <img src={point.images[0]} alt="精正楼全景" className="w-full h-full object-cover sepia-[.15]" onError={handleImageError} />
                  </div>
                  <div className="absolute bottom-3 left-0 w-full text-center text-[11px] text-[#8B3A3A] font-serif tracking-[0.2em] font-bold">红砖青石 · 哥特复兴</div>
               </div>
               
               <div className="relative bg-white p-3 pb-10 shadow-lg border border-[#EBE3D5] transform hover:-translate-y-2 transition-transform duration-500 md:mt-6">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                  <div className="h-56 overflow-hidden flex items-center justify-center bg-stone-100">
                    <img src={point.images[1]} alt="精正楼外景" className="w-full h-full object-cover sepia-[.15]" onError={handleImageError} />
                  </div>
                  <div className="absolute bottom-3 left-0 w-full text-center text-[11px] text-[#8B3A3A] font-serif tracking-[0.2em] font-bold">尖券门廊 · 轮廓庄重</div>
               </div>
             </div>

             <div className="space-y-4">
               <div className="relative pl-6 border-l-2 border-[#8B3A3A]/40">
                  <div className="absolute -left-[5px] top-2 w-2 h-2 bg-[#8B3A3A]/40 rotate-45"></div>
                  <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify">{point.content[1]}</p>
               </div>
               <div className="relative pl-6 border-l-2 border-[#8B3A3A]/40">
                  <div className="absolute -left-[5px] top-2 w-2 h-2 bg-[#8B3A3A]/40 rotate-45"></div>
                  <p className="text-stone-700 leading-relaxed font-serif text-[15px] text-justify">{point.content[2]}</p>
               </div>
             </div>
          </div>
        );

      case 'DETAILS':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
            <p className="text-stone-700 font-serif text-[16px] text-center font-bold tracking-widest text-[#8B3A3A] border-b border-[#DCD3C0] pb-4 mb-8">
              {point.content[0]}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               {/* 门洞特写 */}
               <div className="flex flex-col gap-4">
                  <div className="bg-white p-2 shadow-md border border-[#EBE3D5] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-[#8B3A3A] opacity-0 group-hover:opacity-10 transition-opacity z-10 pointer-events-none"></div>
                    <img src={point.images[0]} alt="门洞特写" className="w-full h-40 object-cover sepia-[.2]" onError={handleImageError} />
                  </div>
                  <div className="bg-[#F4F1E8] p-4 text-sm font-serif text-stone-700 text-justify leading-relaxed border border-[#E2D5C3]">
                    <span className="font-bold text-[#8B3A3A]">门洞石雕：</span>{point.content[1].split('：')[1]}
                  </div>
               </div>

               {/* 石雕花饰 */}
               <div className="flex flex-col gap-4 md:mt-8">
                  <div className="bg-white p-2 shadow-md border border-[#EBE3D5] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-[#8B3A3A] opacity-0 group-hover:opacity-10 transition-opacity z-10 pointer-events-none"></div>
                    <img src={point.images[1]} alt="石雕花饰" className="w-full h-40 object-cover sepia-[.2]" onError={handleImageError} />
                  </div>
                  <div className="bg-[#F4F1E8] p-4 text-sm font-serif text-stone-700 text-justify leading-relaxed border border-[#E2D5C3]">
                    <span className="font-bold text-[#8B3A3A]">开窗之变：</span>{point.content[2].split('：')[1]}
                  </div>
               </div>

               {/* 窗户 */}
               <div className="flex flex-col gap-4">
                  <div className="bg-white p-2 shadow-md border border-[#EBE3D5] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-[#8B3A3A] opacity-0 group-hover:opacity-10 transition-opacity z-10 pointer-events-none"></div>
                    <img src={point.images[2]} alt="精正楼窗户" className="w-full h-40 object-cover sepia-[.2]" onError={handleImageError} />
                  </div>
                  <div className="bg-[#F4F1E8] p-4 text-sm font-serif text-stone-700 text-justify leading-relaxed border border-[#E2D5C3]">
                    <span className="font-bold text-[#8B3A3A]">装饰元素：</span>{point.content[3].split('：')[1]}
                  </div>
               </div>
            </div>
          </div>
        );

      case 'PRESENT':
        return (
          <div className="space-y-10 mt-4 max-w-3xl mx-auto">
             {/* 首段引言 */}
             <div className="text-center space-y-2">
               <i className="fas fa-leaf text-[#8B3A3A] opacity-50 text-2xl mb-2"></i>
               <p className="text-stone-700 font-serif text-[16px] tracking-wider font-bold">
                 {point.content[0].split('，')[0]}
               </p>
               <p className="text-stone-600 font-serif text-[14px] italic">
                 {point.content[0].split('，').slice(1).join('，')}
               </p>
             </div>

             {/* 大图展示夏日藤蔓 */}
             <div className="relative rounded-sm overflow-hidden border-[6px] border-white shadow-[0_15px_30px_rgba(0,0,0,0.15)] group">
               <img 
                 src={point.images[0]} 
                 alt="夏日精正楼" 
                 className="w-full h-56 md:h-72 object-cover object-center sepia-[.1] transform group-hover:scale-[1.03] transition-transform duration-1000"
                 onError={handleImageError}
               />
               <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent"></div>
               <p className="absolute bottom-4 left-6 text-white font-serif text-[15px] leading-relaxed pr-6 drop-shadow-md text-justify opacity-90">
                 {point.content[1]}
               </p>
             </div>

             {/* 走廊图与文字 */}
             <div className="flex flex-col md:flex-row gap-6 items-center">
               <div className="md:w-1/2">
                 <p className="text-stone-700 leading-[2.2] font-serif text-[15px] text-justify bg-[#F4F1E8] p-6 border-l-4 border-[#8B3A3A]">
                   {point.content[2]}
                 </p>
               </div>
               <div className="md:w-1/2 shrink-0">
                 <div className="relative bg-white p-2 shadow-lg border border-[#EBE3D5] rotate-2 hover:rotate-0 transition-transform duration-500">
                    <img src={point.images[1]} alt="内部走廊" className="w-full h-48 object-cover sepia-[.2]" onError={handleImageError} />
                    <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-sm px-3 py-1 text-[10px] font-serif tracking-widest text-[#8B3A3A]">
                      精正楼走廊
                    </div>
                 </div>
               </div>
             </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* 主界面 */}
      <div className="absolute inset-0 bg-stone-900/70 backdrop-blur-md flex items-center justify-center z-[200] p-4 md:p-8">
        <div className="bg-[#fdf6e3] w-full max-w-3xl h-[92vh] md:h-[90vh] rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] border-4 border-white flex flex-col relative overflow-hidden animate-dialog-pop"
             style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'multiply' }}>
          
          <div className="relative w-full h-32 md:h-40 flex-shrink-0">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${IMAGE_BASE}精正楼照片.png)` }}
            ></div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-[#fdf6e3]"></div>
            <div className="absolute bottom-4 left-8 flex flex-col">
              <div className="flex items-end gap-3 mb-2">
                <h2 className="text-4xl md:text-5xl font-black font-serif text-stone-800 drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)] tracking-widest">精正楼</h2>
                <div className="w-8 h-8 rounded-sm border-2 border-[#8B3A3A] flex items-center justify-center bg-white/80 shadow-sm rotate-3">
                  <span className="text-[#8B3A3A] font-black text-xs font-serif writing-vertical-lr tracking-tighter">孙堂</span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-8 py-2 md:py-3 bg-white/60 border-b border-[#e6d5b8] flex-shrink-0 relative z-10 shadow-sm">
            <div className="border-l-4 border-[#8B3A3A] pl-4">
              <p className="text-sm md:text-base text-stone-700 font-serif italic leading-relaxed">
                “始建、命名、筑影、细部、今貌——五重视角，读懂一座精正楼的百年风华。”
              </p>
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center w-full px-2 md:px-6 py-4 md:py-8">
            <div className="w-full flex flex-row justify-around items-center">
              {explorePoints.map((point) => {
                const isExplored = exploredPoints.includes(point.id);
                return (
                  <button
                    key={point.id}
                    onClick={() => handlePointClick(point)}
                    className={`relative w-[18%] min-h-[160px] md:min-h-[220px] rounded-sm transition-all duration-500 flex flex-col items-center pt-6 pb-4 border shadow-sm group hover:-translate-y-2 hover:shadow-xl shrink-0 ${
                      isExplored
                        ? 'bg-[#F9F5E9] border-[#8B3A3A]/40'
                        : 'bg-white border-[#DCD3C0] hover:border-[#8B3A3A]/60'
                    }`}
                  >
                    <div className={`absolute top-0 inset-x-0 h-1 transition-all duration-300 ${isExplored ? 'bg-[#8B3A3A]' : 'bg-transparent group-hover:bg-[#8B3A3A]/50'}`}></div>
                    
                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full border flex items-center justify-center mb-4 transition-colors duration-500 shrink-0 ${
                      isExplored ? 'border-[#8B3A3A] text-[#8B3A3A] bg-[#8B3A3A]/5 shadow-inner' : 'border-stone-300 text-stone-400 group-hover:text-stone-600'
                    }`}>
                      <i className={`fas ${point.icon} text-sm md:text-base`}></i>
                    </div>

                    <div className="flex-1 flex items-center justify-center">
                      <span 
                        className={`font-serif font-bold text-xs md:text-lg transition-colors duration-500 whitespace-nowrap shrink-0 ${isExplored ? 'text-[#8B3A3A]' : 'text-stone-600'}`}
                        style={{ writingMode: 'vertical-lr', letterSpacing: '0.3em' }}
                      >
                        {point.title}
                      </span>
                    </div>

                    {isExplored && (
                      <div className="absolute bottom-2 opacity-40 text-[#8B3A3A] animate-fade-in shrink-0">
                        <i className="fas fa-stamp text-[10px]"></i>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3 md:p-4 bg-stone-50/90 border-t border-[#e6d5b8] flex items-center justify-between flex-shrink-0 relative z-10 backdrop-blur-sm rounded-b-3xl">
            <div className="text-xs md:text-sm font-bold text-stone-600 tracking-wider">
              百年拾遗：{exploredPoints.length} / 5
            </div>
            <div className="flex gap-3">
              {isAllExplored ? (
                <div className="text-center animate-fade-in flex flex-col items-center">
                  <button
                    onClick={() => setShowReward(true)}
                    className="px-5 md:px-6 py-1.5 md:py-2 bg-gradient-to-r from-amber-700 to-[#8B3A3A] text-white rounded-full font-black text-xs md:text-sm shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border border-amber-500/50"
                  >
                    <i className="fas fa-envelope-open-text animate-bounce"></i> 查阅奖励
                  </button>
                </div>
              ) : (
                <button
                  onClick={onCancel}
                  className="px-5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-600 hover:text-stone-800 rounded-full font-bold text-xs transition-all shadow-sm border border-stone-200"
                >
                  暂罢探索
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 详情弹窗 */}
      {activePoint && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-3xl bg-[#F9F7F1] rounded-sm shadow-2xl relative flex flex-col border border-[#E2D5C3] max-h-[90vh] md:max-h-[85vh] overflow-hidden">
            
            <div className="h-1.5 w-full bg-gradient-to-r from-[#8B3A3A]/70 via-[#8B3A3A] to-[#8B3A3A]/70 shrink-0"></div>
            
            <button
              onClick={handleCloseDetail}
              className="absolute top-5 right-5 text-stone-400 hover:text-[#8B3A3A] z-30 w-10 h-10 flex items-center justify-center bg-transparent rounded-full transition-all hover:bg-[#8B3A3A]/10 hover:rotate-90"
            >
              <i className="fas fa-times text-xl"></i>
            </button>

            <div ref={detailScrollRef} className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar relative z-10">
              
              <div className="flex flex-col items-center mb-10 relative">
                <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#DCD3C0] to-transparent -z-10"></div>
                <div className="bg-[#F9F7F1] px-6 text-center">
                  <div className="inline-flex items-center justify-center mb-4">
                    <span className="text-xs font-serif font-bold tracking-[0.2em] text-[#8B3A3A] border border-[#8B3A3A] px-3 py-1 shadow-sm">
                      <i className="fas fa-bookmark mr-2 opacity-70"></i>孙堂纪事
                    </span>
                  </div>
                  <h3 className="text-3xl md:text-4xl font-black text-stone-800 font-serif tracking-widest mb-2">
                    {activePoint.title}
                  </h3>
                  <p className="text-sm md:text-base text-stone-500 tracking-[0.15em] font-medium italic mt-2">
                    {activePoint.subtitle}
                  </p>
                </div>
              </div>
              
              {renderDetailContent(activePoint)}
            </div>

            <div className="p-5 bg-gradient-to-t from-[#F0EBE0] to-[#F9F7F1] border-t border-[#E2D5C3]/60 flex justify-center shrink-0">
               <button 
                 onClick={handleCloseDetail}
                 className="group relative px-10 py-3 bg-transparent border-2 border-[#8B3A3A] text-[#8B3A3A] font-serif font-bold tracking-widest overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(139,58,58,0.2)]"
               >
                 <div className="absolute inset-0 w-0 bg-[#8B3A3A] transition-all duration-500 ease-out group-hover:w-full -z-10"></div>
                 <span className="flex items-center gap-2 group-hover:text-white transition-colors duration-300">
                   <i className="fas fa-feather-alt text-sm"></i> 
                   阅毕合卷
                 </span>
               </button>
            </div>
          </div>
        </div>
      )}

      {/* 获得道具专属反馈全屏弹窗 (层级最高 z-[500]) */}
      {showReward && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#F9F7F1] w-full max-w-md rounded-lg shadow-2xl relative flex flex-col items-center p-8 border-2 border-[#DCD3C0] animate-dialog-pop overflow-hidden">
            
            <button
              onClick={() => setShowReward(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-[#8B3A3A] transition-colors z-20"
            >
              <i className="fas fa-times text-lg"></i>
            </button>

            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden flex justify-center items-center opacity-20">
              <div className="w-64 h-64 bg-[#8B3A3A] rounded-full blur-[80px]"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center w-full">
              <span className="text-[#8B3A3A] font-bold tracking-widest text-sm mb-2 border-b border-[#8B3A3A]/30 pb-1">探索完成</span>
              <h3 className="text-3xl font-black text-stone-800 font-serif mb-6 text-center leading-snug">
                读懂一座精正楼的<br/>百年风华
              </h3>
              
              <div className="w-24 h-24 bg-white rounded-full shadow-inner border-4 border-[#EBE3D5] flex items-center justify-center mb-6 relative group">
                <div className="absolute inset-0 bg-[#8B3A3A] opacity-5 rounded-full"></div>
                <img
                  src={REWARD_ICON}
                  alt="精正楼明信片"
                  className="w-full h-full rounded-full object-cover drop-shadow-md group-hover:scale-110 transition-transform duration-300"
                  draggable={false}
                />
              </div>
              
              <h4 className="text-xl font-bold text-[#8B3A3A] font-serif mb-3 tracking-wider">「精正楼明信片」</h4>
              
              <div className="w-full bg-white/80 p-5 rounded text-sm text-stone-600 leading-relaxed text-justify border border-stone-200 shadow-sm mb-8 relative">
                <i className="fas fa-quote-left absolute top-2 left-2 text-[#EBE3D5] text-xl opacity-50"></i>
                <span className="relative z-10 pl-4 block">
                  一套复古明信片，共五张。背面印有建筑小史和一句寄语：“红砖不语，雕花无言，唯时光见证。”愿它的厚重与精美，常驻你心。
                </span>
              </div>

              <button
                onClick={handleRewardConfirm}
                className="w-full py-3 bg-gradient-to-r from-[#8B3A3A] to-[#6b2c2c] text-white rounded-full font-bold tracking-widest hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex justify-center items-center gap-2"
              >
                <i className="fas fa-check-circle"></i> 收下纪念并返回
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #DCD3C0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #8B3A3A; }
        
        @keyframes dialog-pop {
          from { opacity: 0; transform: scale(0.98) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-dialog-pop { animation: dialog-pop 0.4s ease-out forwards; }

        @keyframes fade-in { 
          from { opacity: 0; transform: translateY(10px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
      `}</style>
    </>
  );
};

export default JingzhengHallAction;
