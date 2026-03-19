import { GameMarker, DialogContent, EraType, RoleType } from './types';

export const ROLES_METADATA: Record<RoleType, { name: string, image: string, desc: string }> = {
  [RoleType.CONFUCIAN]: { 
    name: '东吴儒生', 
    image: 'picture/roles/东吴儒生.jpg', 
    desc: '长衫折扇，满腹经纶，传承百年书香正气。' 
  },
  [RoleType.TALENTED]: { 
    name: '红楼才女', 
    image: 'picture/roles/红楼才女.jpg', 
    desc: '红楼墨香，锦绣才情，笔墨间尽显文脉风骨。' 
  },
  [RoleType.VOLUNTEER]: { 
    name: '苏大志愿者', 
    image: 'picture/roles/苏大志愿者.jpg', 
    desc: '身着红马甲，穿梭校园，用奉献诠释现代校训。' 
  },
  [RoleType.PIONEER]: { 
    name: '科研先锋', 
    image: 'picture/roles/科研先锋.jpg', 
    desc: '白大褂下是不懈的真理追求，学术报国的先行者。' 
  },
  [RoleType.POET]: { 
    name: '文星词人', 
    image: 'picture/roles/文星词人.jpg', 
    desc: '漫步钟楼下，词韵悠长，咏叹苏大四季风物。' 
  },
  [RoleType.PAINTER]: { 
    name: '银杏画家', 
    image: 'picture/roles/银杏画家.jpg', 
    desc: '手握画笔，定格金秋银杏，捕捉校园灵魂色彩。' 
  }
};

export const SUDA_MARKERS: GameMarker[] = [
  {
    id: 'north-gate',
    name: '北校门 (入口)',
    x: 51.18,
    y: 5.52,
    type: 'dialog',
    icon: 'fa-door-open',
    imageUrl: 'picture/landmarks/北大门.jpg',
    description: '修行之始，百年校门的庄严注视。'
  },
  {
    id: 'wenxin-pavilion',
    name: '文星阁 (方塔)',
    x: 51.92,
    y: 31.66,
    type: 'dialog',
    icon: 'fa-monument',
    imageUrl: 'picture/landmarks/文心阁.jpg',
    description: '方塔巍峨，步入其中感悟苏州文脉之魂。'
  },
  {
    id: 'old-gate',
    name: '东吴老校门',
    x: 54.73,
    y: 61.83,
    type: 'dialog',
    icon: 'fa-landmark',
    imageUrl: 'picture/landmarks/东吴门.jpg',
    description: '苏大最著名的地标，历史的脊梁。'
  },
  {
    id: 'bell-tower',
    name: '钟楼',
    x: 54.59,
    y: 71.13,
    type: 'dialog',  
    icon: 'fa-bell',
    imageUrl: 'picture/landmarks/钟楼.jpg',
    description: '钟声悠扬，感悟“养天地正气”之校训。'
  },
  {
    id: 'jingzheng-hall',
    name: '精正楼 (Sun Hall)',
    x: 47.34,
    y: 74.56,
    type: 'dialog',
    icon: 'fa-building-columns',
    imageUrl: 'picture/landmarks/精正楼.jpg',
    description: '红砖哥特，领略“精益求精、正气浩然”。' // 略微修改了描述，契合新建筑主题
  },
  {
    id: 'red-building',
    name: '红楼',
    x: 60.5,
    y: 59.02,
    type: 'dialog',
    icon: 'fa-hotel',
    imageUrl: 'picture/landmarks/红楼.jpg',
    description: '红砖碧瓦，诉说当年的校园往事。'
  },
  {
    id: 'ginkgo-path',
    name: '银杏路',
    x: 58.73,
    y: 71.13,
    type: 'dialog', // 如果你想走直接拦截，也可以保留 collect，但这里推荐全改为 dialog 格式便于管理
    icon: 'fa-leaf',
    imageUrl: 'picture/landmarks/银杏路.jpg',
    description: '深秋胜景，赴一场「银杏拾光」雅集。'
  }
];

export const NARRATIVES: Record<string, DialogContent> = {
  'north-gate': {
    title: '修行始点',
    npcName: '', 
    npcImage: 'picture/landmarks/北大门.jpg',
    text: {
      [RoleType.CONFUCIAN]: [
        '“穿过这道新门，眼前的方塔依旧。五百载长洲县学的文脉，与我辈‘养正’之志在此汇流。”',
        '“学友，请随我入园，共听钟楼绝响，寻那浩然之气。”'
      ],
      [RoleType.TALENTED]: [
        '“新校门启，红楼倩影依稀。曾有多少才女在此留下诗行，今朝我们续写风华。”',
        '“请随我，漫步红楼，寻那墨香余韵。”'
      ],
      [RoleType.PIONEER]: [
        '“新校门是起点，而真理的终点在前方。从精正楼的显微镜到江村的社会田野。”',
        '“学问不仅在纸上，更在这一砖一瓦的责任中。走吧，去寻找改变世界的力量。”'
      ],
      [RoleType.POET]: [
        '“悠悠天赐庄，春风化雨传今日。文星阁的钟声曾在千万户间回荡，如今指引着我们的每一步。”',
        '“且慢行，去捕捉那些流淌在银杏叶尖的诗意。”'
      ],
      [RoleType.VOLUNTEER]: [
        '“走进新校门，便走进一个温暖的大家庭。志愿者的微笑如春风，拂过每个角落。”',
        '“来吧，让我们用爱心点亮苏大的每一个日子。”'
      ],
      [RoleType.PAINTER]: [
        '“新门之外，银杏道已染金黄。每一片叶子都是一幅画，等待你的笔触。”',
        '“请随我来，将苏大的秋色收入画卷。”'
      ]
    },
    options: {
      default: [
        { text: '开启专属互动', isSpecialAction: true }
      ]
    }
  },
  'wenxin-pavilion': {
    title: '文脉之魂',
    npcName: '文星阁向导',
    npcImage: 'picture/landmarks/文心阁.jpg',
    text: [
      '“眼前这座巍峨方塔，便是苏州文脉所系。历经四百载春秋，它的钟声依然在此回荡。”',
      '“请随我步入其中，阅览这份‘苏州状元甲天下’的厚重长卷。”'
    ],
    options: [
      { text: '步入文星阁修行', isSpecialAction: true }
    ]
  },
  'jingzheng-hall': {
    title: '孙堂纪事',
    npcName: '精正楼',
    npcImage: 'picture/landmarks/精正楼.jpg',
    text: [
      '“这座百年红砖小楼名为精正楼，原名孙堂，取‘精益求精、正气浩然’之意。”',
      '“推开那扇哥特式尖券门，里面藏着怎样的一段风华往事？”'
    ],
    options: [
      // 这里修改为触发特殊互动，而不是原先的普通对话分支
      { text: '翻阅精正风华档案', isSpecialAction: true }
    ]
  },
  'red-building': {
    title: '景海女师旧址',
    npcName: '红楼',
    npcImage: 'picture/landmarks/红楼.jpg',
    text: {
      default: ['红砖黛瓦，树影掩映。这座百年建筑见证了近代女子教育的兴起。']
    },
    options: {
      default: [
        {
          text: '探寻红楼往事',       
          isSpecialAction: true,     
        }
      ]
    }
  },
  'old-gate': {
    title: '跨越时空',
    npcName: '东吴老校门',
    npcImage: 'picture/landmarks/东吴门.jpg', 
    text: {
      default: [
        '“这一座拱门，走过多少济世之才。如今你站在此处，可感到当年的风云？”'
      ]
    },
    options: {
       default: [
        { 
          text: '探寻东吴门往事', 
          isSpecialAction: true  
        }
      ]
    }
  },
  'bell-tower': {
    title: '钟声记忆',
    npcName: '钟楼·林堂',
    npcImage: 'picture/landmarks/钟楼.jpg',
    text: {
      default: [
        '“钟声回荡百廿载，林堂静立阅沧桑。这座灰砖红瓦的建筑，藏着苏大最深沉的记忆。”'
      ]
    },
    options: {
      default: [
        {
          text: '探寻钟楼往事',
          isSpecialAction: true
        }
      ]
    }
  }
};

// 已经将旧的碎片替换为我们新设计的公共道具/图鉴记录
export const FRAGMENTS_DATA: Record<string, { title: string, desc: string }> = {
  'wenxin-chronicler': { title: '文脉见证人', desc: '深入探索文星阁，完整研读了长洲县学至苏大的辉煌校史。' },
  'ginkgo-collector': { title: '银杏书笺', desc: '一枚塑封的银杏叶标本书签，背面印有：“某年某月某日，于苏大银杏路拾得。”' },
  'motto-master': { title: '钟声记忆', desc: '一枚仿古铜钟造型的书签，背面刻着：“1934-2024，钟声九十年，依旧为你而鸣。”' },
  'jingzheng-card': { title: '精正楼明信片', desc: '一套复古明信片，背面印有：“红砖不语，雕花无言，唯时光见证。”' }
};

export const MOCK_MESSAGES = [
  { id: '1', name: '张同学', text: '愿正气长存，苏大越来越好！', time: '10:30' },
  { id: '2', name: '王校友', text: '回想当年的钟声，依旧热泪盈眶。', time: '14:20' }
];
