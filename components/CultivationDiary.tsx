import React, { useRef } from 'react';
import { RoleType } from '../types';

interface DiaryEntry {
  landmark: string;
  icon: string;
  chapter: string;
  note: string;
  reward: string;
}

interface DiaryContent {
  title: string;
  subtitle: string;
  entries: DiaryEntry[];
  conclusion: string;
}

const CARD_TILTS = [-1.6, 1.2, -0.9, 1.8, -1.1, 1.4, -0.6];
const LANDMARK_SKETCH_IMAGES: Record<string, string> = {
  北校门: '/picture/others/CultivationDiary/北大门手绘稿.png',
  文星阁: '/picture/others/CultivationDiary/文星阁手绘稿.png',
  东吴门: '/picture/others/CultivationDiary/东吴门手绘稿.png',
  钟楼: '/picture/others/CultivationDiary/钟楼手绘稿.png',
  银杏路: '/picture/others/CultivationDiary/银杏路手绘稿.png',
  精正楼: '/picture/others/CultivationDiary/精正楼手绘稿.png',
  红楼: '/picture/others/CultivationDiary/红楼手绘稿.png',
};

const LANDMARK_ORDER = ['北校门', '文星阁', '红楼', '东吴门', '钟楼', '银杏路', '精正楼'];

const LANDMARK_DISPLAY_NAMES: Record<string, string> = {
  北校门: '北大门',
  文星阁: '文星阁（方塔）',
  红楼: '红楼',
  东吴门: '东吴老校门',
  钟楼: '钟楼',
  银杏路: '银杏路',
  精正楼: '精正楼',
};

const LANDMARK_EXTRA_NOTES: Record<string, string> = {
  北校门: '百年门景是修行起点，礼仪、胆识与初心都在这里落笔。',
  文星阁: '塔影与碑刻并立，最适合把“学问”写成可见、可传、可感的记录。',
  红楼: '红砖之间藏着景海记忆，每一次驻足都像和前辈隔空对话。',
  东吴门: '门楣见证校史迁流，站在这里更容易读懂“传承”二字。',
  钟楼: '钟声是校园的时间刻度，也提醒修行要有节律与定力。',
  银杏路: '叶色四时更替，最能把温柔、审美与耐心沉淀成习惯。',
  精正楼: '楼体庄重克制，像一封写给“正气与师道”的长短信。',
};

const ROLE_EXTRA_REFLECTIONS: Record<RoleType, string> = {
  [RoleType.CONFUCIAN]: '今日所学重在“正心诚意”，以礼修身、以德载道。',
  [RoleType.TALENTED]: '以笔为舟，以美为桥，让文字既动人也能照人。',
  [RoleType.VOLUNTEER]: '把服务做成日常，把温暖做成一种可传递的能力。',
  [RoleType.PIONEER]: '记录、比对、验证，每一步都让事实说话。',
  [RoleType.POET]: '在现实中采集诗意，让每一行都带着时代呼吸。',
  [RoleType.PAINTER]: '观察光影与结构，让画面既有温度也有骨架。',
};

interface RoleTheme {
  accent: string;
  accentDeep: string;
  accentSoft: string;
  ink: string;
  sticker: string;
}

const ROLE_THEMES: Record<RoleType, RoleTheme> = {
  [RoleType.CONFUCIAN]: {
    accent: '#8B5A3C',
    accentDeep: '#5A3A26',
    accentSoft: '#EBD8C8',
    ink: '#4E3428',
    sticker: '#F8DFAF',
  },
  [RoleType.TALENTED]: {
    accent: '#A64F59',
    accentDeep: '#6B2F39',
    accentSoft: '#F0D3D9',
    ink: '#4D2A31',
    sticker: '#FFD9B8',
  },
  [RoleType.VOLUNTEER]: {
    accent: '#3C8261',
    accentDeep: '#23563F',
    accentSoft: '#D1EBDD',
    ink: '#264A39',
    sticker: '#FFE5A6',
  },
  [RoleType.PIONEER]: {
    accent: '#3A6D8C',
    accentDeep: '#25485D',
    accentSoft: '#D3E5EF',
    ink: '#233847',
    sticker: '#FDE1B5',
  },
  [RoleType.POET]: {
    accent: '#7B4FA6',
    accentDeep: '#4D326A',
    accentSoft: '#E3D9F0',
    ink: '#3E2A54',
    sticker: '#FADCB0',
  },
  [RoleType.PAINTER]: {
    accent: '#BB6A3E',
    accentDeep: '#7A4326',
    accentSoft: '#F2DEC9',
    ink: '#553527',
    sticker: '#D4E8BF',
  },
};

const ROLE_DIARY_RECORDS: Record<RoleType, DiaryContent> = {
  [RoleType.CONFUCIAN]: {
    title: '东吴儒生修行日记',
    subtitle: '守礼明德 · 七站问学',
    entries: [
      {
        landmark: '北校门',
        icon: 'fa-archway',
        chapter: '第一站 · 礼门初叩',
        note: '整衣长揖，向百年学府行入门礼。',
        reward: '法宝：竹简书签',
      },
      {
        landmark: '文星阁',
        icon: 'fa-landmark',
        chapter: '第二站 · 文脉登阁',
        note: '补录名录，续写“文脉不绝，在人心相承”。',
        reward: '法宝：登科名录（附名页）',
      },
      {
        landmark: '东吴门',
        icon: 'fa-door-open',
        chapter: '第三站 · 校训入心',
        note: '在门楣前拼合校训，悟“养天地正气”的分量。',
        reward: '法宝：东吴门印记',
      },
      {
        landmark: '钟楼',
        icon: 'fa-bell',
        chapter: '第四站 · 钟声自省',
        note: '钟声与回响同来，修行从“日省”开始。',
        reward: '法宝：钟声记忆',
      },
      {
        landmark: '银杏路',
        icon: 'fa-leaf',
        chapter: '第五站 · 叶脉藏书',
        note: '拾一叶入笺，把四时风物夹进书页。',
        reward: '法宝：银杏书笺',
      },
      {
        landmark: '精正楼',
        icon: 'fa-building-columns',
        chapter: '第六站 · 孙堂纪事',
        note: '在楼前追忆师者初心，铭记“正气”二字。',
        reward: '法宝：精正楼明信片',
      },
      {
        landmark: '红楼',
        icon: 'fa-house-chimney-window',
        chapter: '第七站 · 景海女杰',
        note: '品读四位景海女杰，见学问与仁心并重。',
        reward: '法宝：景海芳华录',
      },
    ],
    conclusion: '修行所证：以礼立身、以史明心，方能把正气走成日常。',
  },
  [RoleType.TALENTED]: {
    title: '红楼才女修行日记',
    subtitle: '文心有光 · 七站成卷',
    entries: [
      {
        landmark: '北校门',
        icon: 'fa-archway',
        chapter: '第一站 · 半阕开篇',
        note: '于门前续写词句，给百年风景添一笔新韵。',
        reward: '法宝：半阕词笺',
      },
      {
        landmark: '文星阁',
        icon: 'fa-landmark',
        chapter: '第二站 · 品字问墨',
        note: '在碑帖与楼影间，练就“文脉流长”的笔意。',
        reward: '法宝：文脉流长·品字笺',
      },
      {
        landmark: '东吴门',
        icon: 'fa-door-open',
        chapter: '第三站 · 门下立誓',
        note: '经门而过，许下以文载道、以美化人的志愿。',
        reward: '法宝：东吴门印记',
      },
      {
        landmark: '钟楼',
        icon: 'fa-bell',
        chapter: '第四站 · 韵律定心',
        note: '听钟辨拍，让文字与呼吸重新同频。',
        reward: '法宝：钟声记忆',
      },
      {
        landmark: '银杏路',
        icon: 'fa-leaf',
        chapter: '第五站 · 叶下成笺',
        note: '以叶作签，给每句诗都留一个秋天的位置。',
        reward: '法宝：银杏书笺',
      },
      {
        landmark: '精正楼',
        icon: 'fa-building-columns',
        chapter: '第六站 · 楼前立章',
        note: '在精正楼下记下师道风骨，句读更见分寸。',
        reward: '法宝：精正楼明信片',
      },
      {
        landmark: '红楼',
        icon: 'fa-house-chimney-window',
        chapter: '第七站 · 寻芳问墨',
        note: '与才女故事对话，让文心化作可传承的墨痕。',
        reward: '法宝：红楼墨痕册',
      },
    ],
    conclusion: '修行所证：真正的才情，不止动人，更能照人。',
  },
  [RoleType.VOLUNTEER]: {
    title: '苏大志愿者修行日记',
    subtitle: '奉献同行 · 七站生辉',
    entries: [
      {
        landmark: '北校门',
        icon: 'fa-archway',
        chapter: '第一站 · 微笑迎新',
        note: '以最先开口的一句问候，点亮一整天的校园温度。',
        reward: '法宝：志愿者徽章',
      },
      {
        landmark: '文星阁',
        icon: 'fa-landmark',
        chapter: '第二站 · 志愿讲解',
        note: '把历史讲得可亲可感，让游客听见苏大的脉搏。',
        reward: '法宝：志愿讲解证（文星阁）',
      },
      {
        landmark: '东吴门',
        icon: 'fa-door-open',
        chapter: '第三站 · 传承接力',
        note: '在门前承担引导职责，把秩序化作善意。',
        reward: '法宝：东吴门印记',
      },
      {
        landmark: '钟楼',
        icon: 'fa-bell',
        chapter: '第四站 · 值守时刻',
        note: '钟声响起时守住岗位，细节里见责任。',
        reward: '法宝：钟声记忆',
      },
      {
        landmark: '银杏路',
        icon: 'fa-leaf',
        chapter: '第五站 · 温暖随行',
        note: '沿路服务往来师生，善意像落叶一样自然。',
        reward: '法宝：银杏书笺',
      },
      {
        landmark: '精正楼',
        icon: 'fa-building-columns',
        chapter: '第六站 · 师道同行',
        note: '在楼前学习“服务亦育人”的精神。',
        reward: '法宝：精正楼明信片',
      },
      {
        landmark: '红楼',
        icon: 'fa-house-chimney-window',
        chapter: '第七站 · 芳华守护',
        note: '把女师故事讲给后来者，完成一次心与心的接力。',
        reward: '法宝：景海芳华·志愿之星',
      },
    ],
    conclusion: '修行所证：志愿不是一次任务，而是长期发光的选择。',
  },
  [RoleType.PIONEER]: {
    title: '科研先锋修行日记',
    subtitle: '求真务实 · 七站考察',
    entries: [
      {
        landmark: '北校门',
        icon: 'fa-archway',
        chapter: '第一站 · 建筑测记',
        note: '从尺度、结构与光照开始，建立第一份观测基线。',
        reward: '法宝：科研笔记：建筑物理',
      },
      {
        landmark: '文星阁',
        icon: 'fa-landmark',
        chapter: '第二站 · 方塔测绘',
        note: '用数据还原历史建筑逻辑，完成场地考察。',
        reward: '法宝：文星阁考察笔记',
      },
      {
        landmark: '东吴门',
        icon: 'fa-door-open',
        chapter: '第三站 · 门史校验',
        note: '对照史料与实景，验证时间线索与空间演变。',
        reward: '法宝：东吴门印记',
      },
      {
        landmark: '钟楼',
        icon: 'fa-bell',
        chapter: '第四站 · 声学记录',
        note: '记录钟声传播路径，把“记忆”转化为可分析样本。',
        reward: '法宝：钟声记忆',
      },
      {
        landmark: '银杏路',
        icon: 'fa-leaf',
        chapter: '第五站 · 叶脉观察',
        note: '完成植被与步道环境观察，补全生态维度样本。',
        reward: '互动记录：银杏路环境观察（无额外法宝）',
      },
      {
        landmark: '精正楼',
        icon: 'fa-building-columns',
        chapter: '第六站 · 细部勘察',
        note: '追踪建筑细部，理解“严谨”如何落在材料与构造。',
        reward: '法宝：精正楼明信片',
      },
      {
        landmark: '红楼',
        icon: 'fa-house-chimney-window',
        chapter: '第七站 · 科学遗产',
        note: '梳理女师科学传统，完成跨学科专题归档。',
        reward: '法宝：景海女师科学遗产研究文集',
      },
    ],
    conclusion: '修行所证：科研的浪漫，来自对事实的长期敬畏。',
  },
  [RoleType.POET]: {
    title: '文星词人修行日记',
    subtitle: '诗心入世 · 七站成章',
    entries: [
      {
        landmark: '北校门',
        icon: 'fa-archway',
        chapter: '第一站 · 初秋落句',
        note: '在校门前写下第一句，风与人都成为韵脚。',
        reward: '法宝：初秋绝句',
      },
      {
        landmark: '文星阁',
        icon: 'fa-landmark',
        chapter: '第二站 · 清诗补全',
        note: '补古诗、接古意，让旧句在今日继续呼吸。',
        reward: '法宝：清诗补全笺',
      },
      {
        landmark: '东吴门',
        icon: 'fa-door-open',
        chapter: '第三站 · 门前对句',
        note: '立于门下，写“古今同韵”的一联心声。',
        reward: '法宝：东吴门印记',
      },
      {
        landmark: '钟楼',
        icon: 'fa-bell',
        chapter: '第四站 · 钟韵入拍',
        note: '以钟声定节拍，让诗行有了可听见的呼吸。',
        reward: '法宝：钟声记忆',
      },
      {
        landmark: '银杏路',
        icon: 'fa-leaf',
        chapter: '第五站 · 叶影留笺',
        note: '把秋色压入书页，为每一首诗存一枚光影。',
        reward: '法宝：银杏书笺',
      },
      {
        landmark: '精正楼',
        icon: 'fa-building-columns',
        chapter: '第六站 · 楼影成意',
        note: '在精正楼下辨“正”与“雅”，诗意更稳。',
        reward: '法宝：精正楼明信片',
      },
      {
        landmark: '红楼',
        icon: 'fa-house-chimney-window',
        chapter: '第七站 · 词心寻芳',
        note: '与才女生平互文，把人物和时代写成一卷。',
        reward: '法宝：景海诗叶集·品读卷',
      },
    ],
    conclusion: '修行所证：诗不是远离现实，而是让现实被看见。',
  },
  [RoleType.PAINTER]: {
    title: '银杏画家修行日记',
    subtitle: '以笔写景 · 七站着色',
    entries: [
      {
        landmark: '北校门',
        icon: 'fa-archway',
        chapter: '第一站 · 水墨起稿',
        note: '用黑白关系抓住门体气势，打好构图底稿。',
        reward: '法宝：北校门水墨速写',
      },
      {
        landmark: '文星阁',
        icon: 'fa-landmark',
        chapter: '第二站 · 方塔定形',
        note: '以线面关系描摹古塔，让历史有了视觉温度。',
        reward: '法宝：手绘方塔图',
      },
      {
        landmark: '东吴门',
        icon: 'fa-door-open',
        chapter: '第三站 · 门影取景',
        note: '在门洞透视里学习“视线引导”的力量。',
        reward: '法宝：东吴门印记',
      },
      {
        landmark: '钟楼',
        icon: 'fa-bell',
        chapter: '第四站 · 光影练习',
        note: '顺着钟楼明暗变化，训练空间层次与节奏。',
        reward: '法宝：钟声记忆',
      },
      {
        landmark: '银杏路',
        icon: 'fa-leaf',
        chapter: '第五站 · 金叶调色',
        note: '观察银杏色阶，把季节放进调色盘。',
        reward: '法宝：银杏书笺',
      },
      {
        landmark: '精正楼',
        icon: 'fa-building-columns',
        chapter: '第六站 · 建筑装帧',
        note: '记录楼体细节与比例，练习“克制的美感”。',
        reward: '法宝：精正楼明信片',
      },
      {
        landmark: '红楼',
        icon: 'fa-house-chimney-window',
        chapter: '第七站 · 人物点睛',
        note: '为景海才女完成肖像，让历史人物重新发光。',
        reward: '法宝：才女手绘肖像',
      },
    ],
    conclusion: '修行所证：画笔留下的不止形态，还有时代温度。',
  },
};

interface CultivationDiaryProps {
  role: RoleType;
  nickname: string;
  onClose: () => void;
  onReadComplete: () => void;
}

const CultivationDiary: React.FC<CultivationDiaryProps> = ({ role, nickname, onClose, onReadComplete }) => {
  const diary = ROLE_DIARY_RECORDS[role];
  const theme = ROLE_THEMES[role];
  const orderIndexMap = new Map(LANDMARK_ORDER.map((name, idx) => [name, idx]));
  const hasMarkedReadRef = useRef(false);

  const orderedEntries = [...diary.entries].sort((a, b) => {
    const orderA = orderIndexMap.get(a.landmark) ?? 999;
    const orderB = orderIndexMap.get(b.landmark) ?? 999;
    return orderA - orderB;
  });

  const getDisplayLandmarkName = (landmark: string) => LANDMARK_DISPLAY_NAMES[landmark] || landmark;

  const getChapterByOrder = (chapter: string, index: number) => {
    const stationNums = ['一', '二', '三', '四', '五', '六', '七'];
    const suffix = chapter.includes('·') ? chapter.split('·')[1].trim() : chapter;
    return `第${stationNums[index] || index + 1}站 · ${suffix}`;
  };

  const handleDiaryScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (hasMarkedReadRef.current) return;
    const target = e.currentTarget;
    const remaining = target.scrollHeight - target.scrollTop - target.clientHeight;
    if (remaining <= 24) {
      hasMarkedReadRef.current = true;
      onReadComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[400] p-3 md:p-6 flex items-center justify-center bg-[#2f241f]/75 backdrop-blur-sm">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #f8e8c9 1px, transparent 0)',
          backgroundSize: '18px 18px',
        }}
      ></div>

      <div
        className="relative w-full max-w-6xl h-[94vh] md:h-[90vh] rounded-[2rem] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.45)] border-4 border-white/90 bg-[#f7edd6] animate-diary-pop"
        style={{ boxShadow: `0 30px 90px rgba(0,0,0,0.45), 0 0 0 8px ${theme.accentSoft} inset` }}
      >
        <div
          className="absolute top-3 left-8 px-4 py-1 rounded-md text-white text-xs font-black rotate-[-5deg] shadow-lg z-10"
          style={{ backgroundColor: theme.accent }}
        >
          修行日记
        </div>
        <div
          className="hidden md:flex absolute top-5 left-1/2 -translate-x-1/2 items-center gap-2 px-4 py-1 rounded-full border text-[10px] font-black tracking-[0.18em]"
          style={{ color: theme.ink, borderColor: theme.accentSoft, backgroundColor: 'rgba(255, 249, 237, 0.95)' }}
        >
          <i className="fas fa-stamp"></i>
          SUDA ARCHIVE
        </div>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full text-white transition-colors flex items-center justify-center"
          style={{ backgroundColor: theme.accentDeep }}
        >
          <i className="fas fa-times"></i>
        </button>

        <div className="h-full min-h-0 grid grid-cols-1 md:grid-cols-[68px,1fr]">
          <div className="hidden md:flex flex-col items-center py-6 bg-gradient-to-b from-[#e9dbc2] to-[#e4d3b7] border-r border-[#d3c2a5]">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="w-5 h-5 my-2 rounded-full bg-[#c8b491] border-2 border-[#b59c72] shadow-inner"
              ></div>
            ))}
          </div>

          <div className="h-full min-h-0 flex flex-col paper-grid">
            <div className="px-5 md:px-8 pt-6 md:pt-7 pb-4 border-b border-[#d8c9ab] bg-[#f9f1de]/95 relative">
              <div className="absolute -top-2 left-24 w-16 h-5 rounded-sm rotate-[8deg]" style={{ backgroundColor: `${theme.sticker}B5` }}></div>
              <div className="absolute -top-2 left-44 w-12 h-4 rounded-sm rotate-[-7deg]" style={{ backgroundColor: `${theme.accentSoft}C9` }}></div>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-6">
                <div className="md:flex-1 min-w-0">
                  <p className="text-[11px] tracking-[0.24em] uppercase font-black" style={{ color: theme.accent }}>Cultivation Field Notes</p>
                  <h2 className="text-2xl md:text-3xl font-black mt-1" style={{ color: theme.ink }}>{diary.title}</h2>
                  <p className="text-sm mt-1" style={{ color: `${theme.ink}CC` }}>{nickname} · {diary.subtitle}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-black text-white" style={{ backgroundColor: theme.accent }}>地标完成 7/7</span>
                    <span className="px-3 py-1 rounded-full text-xs font-black" style={{ backgroundColor: theme.sticker, color: theme.ink }}>修为节点已归档</span>
                    <span className="px-3 py-1 rounded-full text-xs font-black" style={{ backgroundColor: theme.accentSoft, color: theme.ink }}>当前角色专属手账</span>
                  </div>
                </div>
                <div className="md:w-[46%] md:min-w-[360px]">
                  <div className="rounded-xl bg-[#fff7e8] border border-[#ead7b8] p-3 md:p-4 shadow-inner h-full flex items-center">
                    <p className="text-sm md:text-base font-bold italic leading-relaxed" style={{ color: theme.ink }}>{diary.conclusion}</p>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="relative flex-1 min-h-0 overflow-y-auto p-4 md:p-7 pr-3 diary-scrollbar overscroll-contain"
              onScroll={handleDiaryScroll}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                {orderedEntries.map((entry, index) => (
                  <article
                    key={`${entry.landmark}-${index}`}
                    className="bg-[#fffaf0] rounded-2xl border border-[#e8dabb] shadow-[0_8px_24px_rgba(79,52,33,0.12)] p-4 md:p-5 relative diary-card"
                    style={{
                      transform: `rotate(${CARD_TILTS[index % CARD_TILTS.length]}deg)`,
                      animationDelay: `${index * 0.04}s`,
                    }}
                  >
                    <div className="absolute -top-2 left-7 w-12 h-4 rounded-sm rotate-[-8deg]" style={{ backgroundColor: `${theme.sticker}CC` }}></div>
                    <div className="absolute -top-2 right-10 w-10 h-3 rounded-sm rotate-[8deg]" style={{ backgroundColor: `${theme.accentSoft}D9` }}></div>
                    <div
                      className="absolute -top-2 right-4 px-2.5 py-0.5 rounded-md text-white text-[10px] font-black shadow-md"
                      style={{ backgroundColor: theme.accent }}
                    >
                      NO.{index + 1}
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: `${theme.accent}D9` }}>{getChapterByOrder(entry.chapter, index)}</p>
                        <h3 className="text-lg font-black leading-tight" style={{ color: theme.ink }}>{getDisplayLandmarkName(entry.landmark)}</h3>
                      </div>
                    </div>
                    {LANDMARK_SKETCH_IMAGES[entry.landmark] ? (
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-[190px,1fr] gap-3 items-start">
                        <figure className="rounded-xl overflow-hidden border border-[#e5d4b6] bg-[#f7eedb] shadow-md sketch-board">
                          <div className="relative aspect-square bg-[#f4e8ce]">
                            <div
                              className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-black text-white z-10"
                              style={{ backgroundColor: `${theme.accent}D9` }}
                            >
                              手绘档案
                            </div>
                            <img
                              src={LANDMARK_SKETCH_IMAGES[entry.landmark]}
                              alt={`${entry.landmark}彩铅手绘稿`}
                              className="absolute inset-0 w-full h-full object-contain p-2 diary-image"
                            />
                          </div>
                          <figcaption className="px-3 py-1.5 text-[11px] font-bold bg-[#fbf5e8] border-t border-[#eadac0]" style={{ color: `${theme.ink}D9` }}>
                            {getDisplayLandmarkName(entry.landmark)} · 彩铅手绘稿
                          </figcaption>
                        </figure>

                        <div className="min-w-0">
                          <p className="text-sm leading-relaxed" style={{ color: `${theme.ink}E6` }}>{entry.note}</p>
                          <p className="mt-2 text-xs leading-relaxed" style={{ color: `${theme.ink}BA` }}>
                            <span className="font-black">地标札记：</span>
                            {LANDMARK_EXTRA_NOTES[entry.landmark]}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed" style={{ color: `${theme.ink}BA` }}>
                            <span className="font-black">修行体悟：</span>
                            {ROLE_EXTRA_REFLECTIONS[role]}
                          </p>
                          <div className="mt-3 pt-3 border-t border-dashed border-[#dcc9ab]">
                            <p className="text-xs font-bold" style={{ color: theme.accent }}>{entry.reward}</p>
                            <div className="mt-2 flex items-center gap-1">
                              {Array.from({ length: 3 }).map((_, badgeIdx) => (
                                <span
                                  key={`${entry.landmark}-badge-${badgeIdx}`}
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: badgeIdx === 0 ? theme.accent : `${theme.accentSoft}` }}
                                ></span>
                              ))}
                              <span className="text-[10px] font-bold ml-1" style={{ color: `${theme.ink}A8` }}>
                                修行节点 {index + 1}/7
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="mt-3 text-sm leading-relaxed" style={{ color: `${theme.ink}E6` }}>{entry.note}</p>
                        <p className="mt-2 text-xs leading-relaxed" style={{ color: `${theme.ink}BA` }}>
                          <span className="font-black">地标札记：</span>
                          {LANDMARK_EXTRA_NOTES[entry.landmark]}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed" style={{ color: `${theme.ink}BA` }}>
                          <span className="font-black">修行体悟：</span>
                          {ROLE_EXTRA_REFLECTIONS[role]}
                        </p>
                        <div className="mt-3 pt-3 border-t border-dashed border-[#dcc9ab]">
                          <p className="text-xs font-bold" style={{ color: theme.accent }}>{entry.reward}</p>
                          <div className="mt-2 flex items-center gap-1">
                            {Array.from({ length: 3 }).map((_, badgeIdx) => (
                              <span
                                key={`${entry.landmark}-badge-fallback-${badgeIdx}`}
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: badgeIdx === 0 ? theme.accent : `${theme.accentSoft}` }}
                              ></span>
                            ))}
                            <span className="text-[10px] font-bold ml-1" style={{ color: `${theme.ink}A8` }}>
                              修行节点 {index + 1}/7
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                  </article>
                ))}
                {orderedEntries.length % 2 === 1 && (
                  <article className="bg-[#fffaf0]/70 rounded-2xl border border-dashed border-[#d9c8aa] shadow-[0_6px_16px_rgba(79,52,33,0.08)] p-4 md:p-5 relative diary-card flex items-center justify-center min-h-[220px]">
                    <div className="text-center max-w-xs">
                      <div
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-black mb-3"
                        style={{ borderColor: `${theme.accent}66`, color: theme.accent, backgroundColor: `${theme.accentSoft}66` }}
                      >
                        <i className="fas fa-feather-pointed"></i>
                        卷末留白
                      </div>
                      <p className="text-lg font-black tracking-wide" style={{ color: `${theme.accent}CC` }}>
                        未完待续
                      </p>
                      <p className="mt-2 text-sm font-bold" style={{ color: `${theme.ink}B8` }}>
                        下一卷修行正在启封
                      </p>
                    </div>
                  </article>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        @keyframes diary-pop {
          from { opacity: 0; transform: translateY(14px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-diary-pop { animation: diary-pop 0.35s ease-out forwards; }
        .paper-grid {
          background-image:
            linear-gradient(to bottom, rgba(124, 92, 64, 0.08) 1px, transparent 1px),
            linear-gradient(to right, rgba(124, 92, 64, 0.05) 1px, transparent 1px);
          background-size: 100% 34px, 34px 100%;
        }
        .diary-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          animation: card-rise 0.4s ease both;
        }
        .diary-card:hover {
          transform: rotate(0deg) translateY(-2px) !important;
          box-shadow: 0 14px 30px rgba(79, 52, 33, 0.2);
        }
        .sketch-board {
          background-image:
            linear-gradient(45deg, rgba(154, 125, 90, 0.08) 25%, transparent 25%, transparent 50%, rgba(154, 125, 90, 0.08) 50%, rgba(154, 125, 90, 0.08) 75%, transparent 75%, transparent);
          background-size: 12px 12px;
        }
        .diary-image {
          filter: saturate(1.04) contrast(1.03);
        }
        @keyframes card-rise {
          from { opacity: 0; transform: translateY(16px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .diary-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #b38b62 #efe2c9;
          scrollbar-gutter: stable;
        }
        .diary-scrollbar::-webkit-scrollbar {
          width: 14px;
        }
        .diary-scrollbar::-webkit-scrollbar-track {
          background: #efe2c9;
          border-radius: 10px;
        }
        .diary-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #c29b72, #9f744d);
          border-radius: 10px;
          border: 2px solid #efe2c9;
        }
        .diary-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #b5885f, #8e653f);
        }
      `}</style>
    </div>
  );
};

export default CultivationDiary;
