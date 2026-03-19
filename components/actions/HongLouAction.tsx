import React, { useState, useEffect, useRef } from 'react';
import { RoleType } from '../../types';

interface HongLouActionProps {
  role: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onPublicComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
  userNickname?: string;
}

type ExplorePoint = 'GATE' | 'ALUMNI' | 'ARCHITECTURE' | 'PHOTO';
type FemalePoint = 'WU' | 'ZHAO_JI' | 'WANG' | 'ZHAO_LUO';

const HongLouAction: React.FC<HongLouActionProps> = ({ role, onComplete, onCancel, userNickname }) => {
  const [activePoint, setActivePoint] = useState<ExplorePoint | null>(null);
  const [exploredPoints, setExploredPoints] = useState<ExplorePoint[]>([]);
  const [mode, setMode] = useState<'public' | 'confucian' | 'talented' | 'pioneer' | 'poet' | 'painter' | 'volunteer'>('public');
  
  const [femaleRead, setFemaleRead] = useState<FemalePoint[]>([]);
  const [activeFemale, setActiveFemale] = useState<FemalePoint | null>(null);
  
  const [talentedRead, setTalentedRead] = useState<FemalePoint[]>([]);
  const [activeTalented, setActiveTalented] = useState<FemalePoint | null>(null);
  const [showTalentedDetail, setShowTalentedDetail] = useState(false);
  
  const [pioneerRead, setPioneerRead] = useState<string[]>([]); 
  const [activePioneer, setActivePioneer] = useState<string | null>(null); 

  // 文星词人专属 State
  const [poetRead, setPoetRead] = useState<string[]>([]);
  const [poetChanted, setPoetChanted] = useState<string[]>([]);
  const [activePoet, setActivePoet] = useState<string | null>(null);
  const [poetModalType, setPoetModalType] = useState<'bio' | 'poem'>('bio');
  const [chantReveal, setChantReveal] = useState(false);

  // 银杏画家专属 State
  const [painterBioRead, setPainterBioRead] = useState<string[]>([]);
  const [painterSketched, setPainterSketched] = useState<string[]>([]);
  const [activePainterTarget, setActivePainterTarget] = useState<string | null>(null);
  const [painterModalType, setPainterModalType] = useState<'bio' | 'sketch'>('bio');
  const [isBrushing, setIsBrushing] = useState(false);
  const [sketchCompleted, setSketchCompleted] = useState(false);
  const sketchCanvasRef = useRef<HTMLCanvasElement>(null);
  const scratchContextRef = useRef<CanvasRenderingContext2D | null>(null);

  // 苏大志愿者专属 State
  const [volunteerCompleted, setVolunteerCompleted] = useState<string[]>([]);
  const [activeVolunteer, setActiveVolunteer] = useState<string | null>(null);

  // 用于控制全局滚动到顶部的 ref
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const poetScrollRef = useRef<HTMLDivElement>(null);

  // 监听模式、人物、或者诗词/生平状态变化，自动滚动到顶部
  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [mode, activePoet, poetModalType, activePioneer, activeFemale, activeTalented, activePainterTarget, painterModalType, activeVolunteer]);

  // --- 银杏画家：画板初始化 Hook ---
  useEffect(() => {
    if (mode === 'painter' && painterModalType === 'sketch' && activePainterTarget && sketchCanvasRef.current) {
      const canvas = sketchCanvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      
      scratchContextRef.current = ctx;

      // 设定画布大小（和父容器一样大）
      const resizeCanvas = () => {
        const parent = canvas.parentElement;
        if (parent) {
          canvas.width = parent.clientWidth;
          canvas.height = parent.clientHeight;
          
          // 涂满灰色代表未解锁区域
          ctx.fillStyle = '#e5e5e5';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          // 添加一些网格线或杂色模拟画纸质感
          ctx.strokeStyle = '#d4d4d4';
          ctx.lineWidth = 1;
          for(let i=0; i<canvas.width; i+=20) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
          }
          for(let j=0; j<canvas.height; j+=20) {
            ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke();
          }
        }
      };
      
      resizeCanvas();
      
      // 如果已经画过了，直接透明
      if (painterSketched.includes(activePainterTarget)) {
        ctx.clearRect(0,0, canvas.width, canvas.height);
        setSketchCompleted(true);
      } else {
        setSketchCompleted(false);
      }
    }
  }, [mode, painterModalType, activePainterTarget, painterSketched]);

  const [centerFeedback, setCenterFeedback] = useState('');

  const IMAGE_BASE_COMMON = '/picture/others/honglou/';
  const IMAGE_BASE_TALENTED = '/picture/honglou cainv/';
  const IMAGE_BASE_PIONEER = '/picture/keyan xianfeng/';
  const IMAGE_BASE_PAINTER = '/picture/yinxing huajia/';
  const IMAGE_BASE_VOLUNTEER = '/picture/suda zhiyuanzhe/';

  // @ts-ignore
  const isConfucian = role === RoleType.CONFUCIAN || role === 'CONFUCIAN';
  // @ts-ignore
  const isTalented = role === RoleType.TALENTED || role === 'TALENTED';
  // @ts-ignore
  const isPioneer = role === RoleType.PIONEER || role === 'PIONEER';
  // @ts-ignore
  const isPainter = role === RoleType.PAINTER || role === 'PAINTER';
  // @ts-ignore
  const isPoet = role === RoleType.POET || role === 'POET';
  // @ts-ignore
  const isVolunteer = role === RoleType.VOLUNTEER || role === 'VOLUNTEER';

  // 公共探索点数据
  const explorePoints = [
    { id: 'GATE' as ExplorePoint, label: '门楣之上', icon: 'fa-door-open' },
    { id: 'ALUMNI' as ExplorePoint, label: '百年芳华', icon: 'fa-user-graduate'},
    { id: 'ARCHITECTURE' as ExplorePoint, label: '建筑春秋', icon: 'fa-building'},
    { id: 'PHOTO' as ExplorePoint, label: '时光留影', icon: 'fa-camera-retro'}
  ];

  // ================= 儒生数据 (升级版) =================
  const confucianFemaleData = [
    {
      id: 'WU' as FemalePoint,
      name: '吴贻芳',
      image: '吴贻芳在联合国.jpg',
      title: '中国首位女子大学校长',
      motto: '“厚生者，生命因奉献而丰满”',
      paragraphs: [
        '吴贻芳（1893-1985），江苏泰兴人，曾就读于苏州景海女子师范学校。1928年获美国密歇根大学生物学博士，同年出任金陵女子大学校长，为中国首位女子大学校长。',
        '她提出“厚生”校训，培育无数女性英才。1945年作为中国代表团成员签署《联合国宪章》，是首位在宪章上签字的女性。1979年获美国密歇根大学“智慧女神奖”。毕生献身女子教育与民族复兴，堪称巾帼完人。'
      ]
    },
    {
      id: 'ZHAO_JI' as FemalePoint,
      name: '赵寄石',
      image: '赵寄石.png',
      title: '新中国学前教育奠基人',
      motto: '“能终生从事这最快乐的幼儿教育事业，是我一生的幸福。”',
      paragraphs: [
        '赵寄石（1921-2023），江苏南京人，1940年毕业于苏州景海女子师范学校幼师科。后赴美留学，1952年回国任教于南京师范学院幼儿教育系。',
        '她主持编写《学前儿童语言教育》，1983年提出“幼儿园综合教育”理论，推动中国幼教改革。参与联合国儿童基金会合作项目，设立“赵寄石奖学金”，被誉为新中国学前教育的重要奠基人。百岁人生，桃李满园。'
      ]
    },
    {
      id: 'WANG' as FemalePoint,
      name: '王淑贞',
      image: '王淑贞.jpg',
      title: '中国现代妇产科学奠基人之一',
      motto: '“我要将中国妇女从疾病的痛苦中解救出来。”',
      paragraphs: [
        '王淑贞（1899-1991），江苏吴县人，1914年考入苏州景海女塾。1918年考取清华庚款留美，1925年获约翰斯·霍普金斯大学医学院医学博士。归国后任上海西门妇孺医院妇科主任、上海女子医学院院长。',
        '1951年参与组建上海第一医学院附属妇产科医院并任院长，与北京林巧稚并称“南王北林”，为中国现代妇产科学奠基人之一。一生悬壶济世，泽被万千母婴。'
      ]
    },
    {
      id: 'ZHAO_LUO' as FemalePoint,
      name: '赵萝蕤',
      image: '赵萝蕤.png',
      title: '汉译《荒原》第一人',
      motto: '“音乐可以使我在无论何种境地，都欣然地活下去。”',
      paragraphs: [
        '赵萝蕤（1912-1998），浙江德清人，翻译家、比较文学家。1928年入燕京大学英文系，后入清华研究院。1937年翻译出版艾略特《荒原》，成为汉译《荒原》第一人，译本至今奉为圭臬。',
        '1946年、1948年分获美国芝加哥大学文学硕士、哲学博士学位。后任燕京大学、北京大学教授，1991年出版惠特曼《草叶集》全译本。她以精妙译笔，架起中西文学之桥，其学其人，足称一代文星。'
      ]
    }
  ];

  // ================= 才女数据 =================
  const talentedFemaleData = [
    {
      id: 'WU' as FemalePoint,
      name: '吴贻芳',
      title: '厚生之志',
      subtitle: '“厚生”校训的立者',
      mainImage: '吴贻芳半身照.jpg',
      extraImage: '吴贻芳在联合国.jpg',
      extraImage2: undefined,
      extraImage3: undefined,
      quote: '厚生者，生命因奉献而丰满',
      quoteDetail: '人生的目的，不光是为自己活着，而是要用自己的智慧和能力来帮助他人、造福社会，这样不但有益于别人，自己的生命也因之而丰满。',
      story: `吴贻芳任金陵女子大学校长时，立下校训：“厚生”。此二字出自《尚书·大禹谟》“正德、利用、厚生、惟和”，亦合《约翰福音》第10章所言：“我来了，是要叫人得生命，并且得的更丰盛。”\n在新生的入学典礼上，她这样注解：\n“人生的目的，不光是为自己活着，而是要用自己的智慧和能力来帮助他人、造福社会，这样不但有益于别人，自己的生命也因之而丰满。”\n她终其一生践行此言。1944届校友梅若兰在《怀念吴贻芳》中回忆：\n“吴校长几十年一直住在一间不到15平方米的房间，平日粗茶淡饭……每月工资大部分都接济亲友，外出演讲得到的酬金和礼物，也一一转赠师生，并不让受赠者知道。”\n自1915年至1951年，金女大共培养学生999人，被称为 “999朵玫瑰”。“忽然一夜清香发，散作乾坤万里春”，无怪乎邓颖超称赞她桃李满天下了。`,
      reflection: '你默默念诵着“厚生”二字，仿佛看见百年前的吴贻芳，在此处埋下了一粒种子。'
    },
    {
      id: 'ZHAO_JI' as FemalePoint,
      name: '赵寄石',
      title: '童真守护',
      subtitle: '童真世界的守护者',
      mainImage: '赵寄石和孩子们一起玩中学.jpg',
      extraImage: '赵寄石.png',
      extraImage2: undefined,
      extraImage3: undefined,
      quote: '孩子，是善于与人交流感情',
      quoteDetail: '能终生从事这最快乐的幼儿教育事业，是我一生的幸福。',
      story: `赵寄石一生与孩童为伴。1993年，她70岁，从教学第一线退下，却说：\n“我还是愿意去幼儿园，享受从孩子来的灵感，我的心一天也没有离开过幼儿教育。”\n她晚年这样描述观察孩子的乐趣：\n“无论是在幼儿园，还是路边的人们怀里抱着的孩子，我经常观察他们，你会发现小孩很有意思，只要你对他多看一会儿，他就会向你微笑，特别是很小的孩子；若是你盯着他看，他就会舞动手脚，嘴里发出咿呀的声音，给予你积极的‘回报’。”\n1996年，她与兄弟共同成立“赵氏幼儿教育研究服务中心”，引进多学科理论构建赵氏幼儿教育思想。她说：\n“能终生从事这最快乐的幼儿教育事业，是我一生的幸福。”\n她留给后人的话：\n“为了人类美好的明天，让我们顺应孩子自然发展的规律，让他们充分发挥各自的潜能，使他们把婴儿期的微笑、学步期的友善，持续地发展下去，为社会创造出和谐的人际关系。”`,
      reflection: '你想起童年时奔跑的样子。原来每一个大人，都曾是一个被温柔注视过的孩子。'
    },
    {
      id: 'WANG' as FemalePoint,
      name: '王淑贞',
      title: '仁心仁术',
      subtitle: '仁心仁术的践行者',
      mainImage: '王淑贞(左二)在医学带教中.jpg',
      extraImage: '王淑贞.jpg',
      extraImage2: '王淑贞手稿.jpg',
      extraImage3: '位于红房子医院内的王淑贞半身汉白玉塑像.jpg',
      quote: '从母亲的痛苦，到万民的福祉',
      quoteDetail: '我要将中国妇女从疾病的痛苦中解救出来。',
      story: `王淑贞8岁时，生母因患产褥疾病离世。之后继母在第一次生育时又发生病危。至亲遭受的痛苦，让她萌生了成为一名产科医生的愿望：\n“我要将中国妇女从疾病的痛苦中解救出来。”\n1917年，18岁的她进入苏州女医学堂学习。次年考取清华庚款留美，成为以庚子赔款留学培养的第一位女医师，后获约翰斯·霍普金斯大学医学院医学博士。\n抗战爆发后，她在上海西门妇孺医院工作，租借临时医院，为周边贫苦农民提供救治。抗战胜利后主持医院复院，重建的医院屋顶为红色——这便是 “红房子”医院 名称的由来。\n国共内战时期，她本有机会赴美，却选择留下：\n“假若我要去美国，则当年何必由美国回国。8年抗战的孤岛生活我也坚持下来了，难道还有什么困难不能克服吗？”\n她与北京林巧稚并称“南王北林”，是中国现代妇产科学的奠基人。逝世后，“红房子”医院为她树立纪念塑像。`,
      reflection: '八岁立下的志向，一生未曾更改。原来仁心，可以如此早地生根。'
    },
   {
    id: 'ZHAO_LUO' as FemalePoint,
    name: '赵萝蕤',
    title: '弦歌不辍',
    subtitle: '中西文心的摆渡者',
    mainImage: '赵萝蕤1932毕业照.jpg',
    extraImage: '赵萝蕤书影1.jpg',
    extraImage2: undefined,
    extraImage3: undefined,
    quote: '音乐，使我在无论何种境地，都欣然地活下去',
    quoteDetail: '它可以把你的心魂摄了去，经受洗炼，承蒙启迪；它足有威力可以将任何肺腑所蒙受的任何痛楚、郁结、绝望，予以松舒。',
    story: `赵萝蕤，1912年生于苏州，在景海女师度过少女时光。父亲赵紫宸亲自教她吟诵《唐诗三百首》《古文观止》。1928年入燕京大学，二十岁毕业，后入清华研究院。1937年，25岁的她翻译出版艾略特《荒原》，成为汉译《荒原》第一人。\n然而似锦前程被战争打断。1937年后，她随夫流寓昆明，失业在家，成为家庭主妇。她这样描述那段岁月：\n“我们都是不幸的鱼！大受罪的鱼！”\n但她并未沉沦。她以西洋音乐为慰藉。1944年，32岁的她写下《我为什么喜欢西洋音乐》，文中说：\n“音乐对于人的身心原具有非凡的魔力。它可以把你的心魂摄了去，经受洗炼，承蒙启迪；它足有威力可以将任何肺腑所蒙受的任何痛楚、郁结、绝望，予以松舒，它激扬你的欣喜，抚慰你的创伤。”\n“它可以使我在无论何种境地，都欣然地活下去。”\n晚年，她历经丧夫之痛、精神分裂症折磨，在仅能容膝的小屋里，以衰病之躯，历时十二载，翻译出版了惠特曼《草叶集》全译本（76万余字），并重新修订《荒原》。巫宁坤教授惊叹于她的坚韧，称她“泰山压顶的苦难并没有使她顾影自怜”。\n她最爱贝多芬。她说：\n“贝多芬这样创作音乐的人，是孤寂、痛苦，与世隔绝的；但他的交响乐章，却永远自疑虑而光明，自悲忿而欢欣……一个伟大的人，是永远在人神之际生活着的。”`,
    reflection: '你想起贝多芬的《欢乐颂》。原来在苦难中依然歌唱的人，才是真正的才女。'
  }
];

// ================= 科研先锋数据 =================
const pioneerData = {
  WANG: {
    id: 'WANG',
    name: '王淑贞',
    title: '医学科学·王淑贞',
    subtitle: '中国妇产科领域的开拓者',
    background: `王淑贞（1899-1991），江苏吴县人，1914年考入苏州景海女塾。1918年考取清华庚款留美，成为庚款留学第一位女医师，1925年获约翰斯·霍普金斯大学医学院医学博士。归国后任上海西门妇孺医院妇科主任、上海女子医学院院长，1951年组建上海第一医学院附属妇产科医院（红房子医院）并任院长。`,
    achievements: [
      {
        title: '骨盆测量的“中国标准”',
        desc: '20世纪50年代末期，王淑贞领导研究小组对2500名孕妇进行了骨盆外测量、内测量，取得了中国南方女性骨盆外径线的正常值，填补了中国国内研究空白，使中国人有了自己的骨盆测量数据参考值。这项研究有效地降低了中国孕产妇的难产率，挽救了众多人的生命。'
      },
      {
        title: '腹膜外剖腹产的开创性研究',
        desc: '20世纪50年代中期，王淑贞在中国国内较早地研究了腹膜外剖腹产技术，发表论文 《90例腹膜外剖腹产术的分析》。这篇文章对后来中国开展腹膜外剖腹产手术具有划时代的指导意义。'
      },
      {
        title: '妇产科学体系建设',
        desc: '20世纪50年代初期，发表论文 《子宫颈癌》，是中国最早科学讨论宫颈癌、宫体癌的论文之一。1960年，主编出版中国妇产科学统一教材 《妇产科学》。1979年，组织全国专家编写大型参考书 《妇产科理论与实践》，1982年获全国优秀科技图书奖。1987年，主编出版大型专著 《实用妇产科学》。'
      }
    ],
    quotes: [
      '好医生最基本的条件一个是仔细，另一个是对病人的态度。',
      '对于一个医生来说，做过的手术不在于多少，不在于有多高难。一个医生最重的是每一次手术都要有所收获和进步。',
      '知识是人类的，不是个人的。'
    ],
    impact: [
      '与北京林巧稚并称 “南王北林”，是中国现代妇产科学两大奠基人之一',
      '培养了大批妇产科骨干，通过举办学习班、进修班向全国推广科研成果',
      '获1978年上海市“三八”红旗手、1985年中国福利基金会妇幼儿童工作“樟树奖”等荣誉',
      '曾任第一、二、三届全国人大代表，第五届全国政协委员'
    ],
    images: [
      { src: '王淑贞发表的论文.jpg', alt: '王淑贞发表的论文' },
      { src: '王淑贞主编的《妇产科学》（上册）扉页.jpg', alt: '妇产科学教材扉页' },
      { src: '王淑贞(左二)在医学带教中.jpg', alt: '王淑贞在医学带教' }
    ],
    item: '王淑贞医学科研笔记',
    feedback: '“一生正气，两袖清风”，宛若一株在寒冬中傲然怒放的“铁梅”，令人敬佩'
  },
  ZHAO_JI: {
    id: 'ZHAO_JI',
    name: '赵寄石',
    title: '教育科学·赵寄石',
    subtitle: '中国学前教育理论体系构建者',
    background: `赵寄石（1921-2023），江苏南京人，1940年毕业于苏州景海女子师范学校幼师科。1948年赴美留学，1952年回国任教于南京师范学院幼儿教育系（今南京师范大学）。曾任学前教育研究室主任，九三学社社员。`,
    achievements: [
      {
        title: '幼儿园综合教育理论（1980年代）',
        desc: '20世纪80年代初期，赵寄石提出并发起 “幼儿园综合教育” 研究，打破了中国幼儿园长期盛行的分科教学模式，开启了学前教育改革的新征程。她主张以儿童发展为中心，将各领域知识有机整合，引领了中国学前课程教育改革的潮流。'
      },
      {
        title: '学前儿童语言教育研究',
        desc: '她主持编写的 《学前儿童语言教育》（人民教育出版社，2005年），至今仍有重要学术影响。该书系统构建了学前儿童语言发展的理论框架与教学实践体系。'
      },
      {
        title: '农村幼儿教育探索',
        desc: '1987年，主持全国教育科学规划课题 “农村幼儿教育研究”，开发农村学前一年综合教育课程体系，推动优质幼教资源向基层延伸。'
      },
      {
        title: '学术著作体系',
        desc: '著有 《赵寄石学前教育文集》（江苏教育出版社，2006年）、《赵寄石学前教育论稿》（南京师范大学出版社，2001年）、《托儿综合教育课程》（南京师范大学出版社，2007年）等，研究领域涉及学前教育基本理论、比较教育、幼儿园课程、自然教育、语言教育、家庭教育、农村教育等。'
      }
    ],
    quotes: [
      '无论是在幼儿园，还是路边的人们怀里抱着的孩子，我经常观察他们……只要你对他多看一会儿，他就会向微笑。',
      '孩子是善于与人交流感情的。你尊敬他，关注他，他是有感觉的。',
      '能终生从事这最快乐的幼儿教育事业，是我一生的幸福。'
    ],
    impact: [
      '被誉为 “新中国学前教育理论的重要奠基人”、“学前教育改革开放的重要引路人”',
      '“幼儿园综合教育”理论影响全国幼儿园课程改革',
      '参与联合国儿童基金会中国幼教合作项目，设立 “赵寄石奖学金” 资助后学',
      '百岁人生，桃李满园，遗体捐献给医学事业'
    ],
    images: [
      { src: '赵寄石和孩子们一起玩中学.jpg', alt: '赵寄石科研实践现场' },
      { src: '托儿综合教育课程封面.jpg', alt: '《托儿综合教育课程》封面' },
      { src: '学前儿童语言教育封面.jpg', alt: '《学前儿童语言教育》封面' }
    ],
    item: '赵寄石幼教科研笔记',
    feedback: '从综合教育理论的提出，到农村幼教的深耕——你已记录下这位幼教先驱的学术探索'
  }
};

// ================= 文星词人数据 =================
const poetData = [
  {
    id: 'WU',
    name: '吴贻芳',
    symbol: '一朵玫瑰',
    core: '厚生',
    image: `${IMAGE_BASE_TALENTED}吴贻芳半身照.jpg`,
    bioTitle: '吴贻芳（1893-1985）· 厚生之志',
    bioText: [
      '江苏泰兴人，早年就读于苏州景海女子师范学校。1928年获美国密歇根大学生物学博士学位，同年出任金陵女子大学校长，成为中国第二位大学女校长。',
      '她将校训定为“厚生”，取自《尚书》与《圣经》。她在新生典礼上阐释：“人生的目的，不光是为自己活着，而是要用自己的智慧和能力来帮助他人、造福社会，这样不但有益于别人，自己的生命也因之更丰满。”',
      '1945年，她作为中国代表团成员签署《联合国宪章》，成为首位在宪章上签字的女性。她一生简朴，住15平方米小屋，粗茶淡饭，工资多接济亲友，礼物转赠师生而不让人知。',
      '金女大36年培养999名学生，人称“999朵玫瑰”。邓颖超称赞她“桃李满天下”。1979年获美国密歇根大学“智慧女神奖”。'
    ],
    poemTitle: '《厚生》',
    poemLines: [
      '她们叫你“999朵玫瑰”中的第一朵，',
      '我却看见你把自己种成一片泥土。',
      '十五平米的房间，',
      '装得下圣经与尚书，',
      '却装不下你对世界的慷慨——',
      '工资变成别人的学费，',
      '礼物转赠时不留姓名。',
      '你说：生命因奉献而丰满。',
      '于是每一朵玫瑰都记得，',
      '根须之下，有你的体温。',
      '厚生，厚生——',
      '不是加法，是乘法；',
      '不是拥有，是成为。',
      '如今你走了，',
      '玫瑰年年开放，',
      '每一片花瓣上都写着：',
      '“我来，是要叫人得生命，',
      '并且得的更丰盛。”'
    ],
    feedback: '你轻声念着“厚生”二字，忽然明白：真正的诗，不是写出来的，而是活出来的。'
  },
  {
    id: 'ZHAO_JI',
    name: '赵寄石',
    symbol: '稚童笑脸',
    core: '童真',
    image: `${IMAGE_BASE_TALENTED}赵寄石和孩子们一起玩中学.jpg`,
    bioTitle: '赵寄石（1921-2023）· 童真守护',
    bioText: [
      '江苏南京人，1940年毕业于苏州景海女子师范学校幼师科。1948年赴美留学，1952年回国任教于南京师范学院幼儿教育系。',
      '1980年代，她提出“幼儿园综合教育”理论，打破分科教学模式，开启中国学前教育改革。她主持编写《学前儿童语言教育》，著有《赵寄石学前教育文集》。',
      '她晚年仍坚持观察孩子：“只要你对他多看一会儿，他就会向你微笑……孩子是善于与人交流感情的。你尊敬他，关注他，他是有感觉的。”',
      '1996年，她与兄弟成立“赵氏幼儿教育研究服务中心”，继续探索幼教科学。她说：“能终生从事这最快乐的幼儿教育事业，是我一生的幸福。”',
      '百岁人生，桃李满园。遗体捐献给医学事业。'
    ],
    poemTitle: '《微笑的种子》',
    poemLines: [
      '你九十岁了，',
      '还蹲在路边，',
      '看一个婴儿对你微笑。',
      '你说：只要你多看他一会儿，',
      '他就会舞动手脚，',
      '用咿呀的声音回报你。',
      '原来孩子是善于交流感情的——',
      '你尊敬他，关注他，',
      '他感觉得到。',
      '于是你用一生，',
      '守护这种叫做“回应”的东西。',
      '在幼儿园里，',
      '在田野乡间，',
      '在每一本教科书的字里行间，',
      '种下微笑的种子。',
      '等到春天，',
      '它们长成友善的社会，',
      '长成人类美好的明天。',
      '而你，依然蹲在路边，',
      '等待下一个微笑。'
    ],
    feedback: '你想起童年时第一个对你微笑的人。原来诗，就藏在每一次对视里。'
  },
  {
    id: 'WANG',
    name: '王淑贞',
    symbol: '一盏烛光',
    core: '仁术',
    image: `${IMAGE_BASE_COMMON}王淑贞.jpg`,
    bioTitle: '王淑贞（1899-1991）· 仁心仁术',
    bioText: [
      '江苏吴县人，1914年考入苏州景海女塾。8岁时生母因产褥疾病离世，继母生育时又遇病危，她立志“将中国妇女从疾病的痛苦中解救出来”。',
      '1918年考取清华庚款留美，成为庚款留学第一位女医师。1925年获约翰斯·霍普金斯大学医学院医学博士。1926年回国，在上海西门妇孺医院创立中国第一个妇产科。',
      '抗战期间，她坚守孤岛，租借临时医院救治贫苦农民。战后主持医院复院，重建的医院屋顶为红色——“红房子”医院由此得名。国共内战时期，她拒绝赴美：“8年抗战我都坚持下来了，还有什么困难不能克服？”',
      '1951年组建上海第一医学院附属妇产科医院并任院长。她与北京林巧稚并称“南王北林”，是中国现代妇产科学奠基人之一。逝世后，“红房子”医院为她树立纪念塑像。'
    ],
    poemTitle: '《红房子》',
    poemLines: [
      '八岁那年，',
      '母亲的床成了最后的岸。',
      '你站在岸边发誓：',
      '我要造一座桥，',
      '让所有女人都能平安渡过。',
      '于是你漂洋过海，',
      '把约翰·霍普金斯的月光，',
      '缝进中国乡村的产房。',
      '战火烧到上海，',
      '你不走；',
      '机会等在海外，',
      '你不走。',
      '你说：八年前能回来，',
      '今天就能留下。',
      '红房子的屋顶，',
      '是你用信念刷的颜色。',
      '每一个新生儿的第一声啼哭，',
      '都是对你誓言的回应。',
      '如今红房子还在，',
      '你的塑像站在门口，',
      '永远望着那些即将成为母亲的人，',
      '目光温柔，',
      '像当年望着自己母亲的目光。'
    ],
    feedback: '你仿佛听见红房子里传来婴儿的啼哭，那是最原始的诗，最有力的宣言。'
  },
  {
    id: 'ZHAO_LUO',
    name: '赵萝蕤',
    symbol: '一页琴谱',
    core: '弦歌',
    image: `${IMAGE_BASE_TALENTED}赵萝蕤1932毕业照.jpg`,
    bioTitle: '赵萝蕤（1912-1998）· 弦歌不辍',
    bioText: [
      '浙江德清人，在苏州度过少女时光。1932年毕业于燕京大学英文系，1935年毕业于清华研究院。1937年，25岁的她翻译出版艾略特《荒原》，成为汉译《荒原》第一人，译本至今奉为圭臬。',
      '抗战爆发后，她随夫流寓昆明，失业在家，成为家庭主妇。她一边烧菜煮饭，一边“腿上放着一本狄更斯”。她形容那个时代：“我们都是不幸的鱼！大受罪的鱼！”',
      '她以西洋音乐为慰藉。1944年写下《我为什么喜欢西洋音乐》：“音乐可以使我在无论何种境地，都欣然地活下去。”',
      '晚年历经丧夫之痛、精神分裂症折磨，在仅能容膝的小屋里，历时十二载，翻译出版惠特曼《草叶集》全译本（76万余字），并重新修订《荒原》。她最爱贝多芬，称“在乐人中，贝多芬是圣人”。'
    ],
    poemTitle: '《琴键上的荒原》',
    poemLines: [
      '你曾是一尾幸福的鱼，',
      '在苏州的柔波里游弋，',
      '在燕园的银杏下读书，',
      '在清华的月光里翻译《荒原》。',
      '二十五岁，一举成名。',
      '命运却突然翻脸——',
      '战争、流亡、失业、丧夫、',
      '精神分裂症的漫长折磨。',
      '所有人都以为你会沉没，',
      '你却坐在仅能容膝的小屋里，',
      '用一架不存在的钢琴，',
      '弹奏贝多芬。',
      '“音乐可以使我在无论何种境地，',
      '都欣然地活下去。”',
      '于是十二年的寒暑，',
      '你把惠特曼的草叶，',
      '一叶一叶译成中文。',
      '七十六万字，',
      '每一个字都是琴键上敲出的音符。',
      '你终于明白：',
      '荒原也好，草叶也罢，',
      '只要心中有音乐，',
      '哪里都是欢乐颂。',
      '当人们问你何以如此坚韧，',
      '你指了指唱机——',
      '贝多芬正在那里，',
      '把苦难谱成光明。'
    ],
    feedback: '你闭上眼睛，仿佛听见《欢乐颂》的旋律从红楼窗口飘出。原来诗，是可以用来抵抗命运的。'
  }
];

// ================= 银杏画家数据 =================
const painterData = [
  {
    id: 'WU',
    name: '吴贻芳',
    symbol: '玫瑰线稿',
    core: '厚生',
    image: `${IMAGE_BASE_TALENTED}吴贻芳半身照.jpg`, 
    sketchImage: `${IMAGE_BASE_PAINTER}吴贻芳肖像.jpg`, 
    bioImages: [
      `${IMAGE_BASE_TALENTED}吴贻芳半身照.jpg`,
      `${IMAGE_BASE_TALENTED}吴贻芳在联合国.jpg`
    ],
    imagePos: ['object-center', 'object-[20%_center]'], // 吴贻芳第二张图片焦点靠左
    bioTitle: '吴贻芳（1893-1985）· 厚生之志',
    bioText: [
      '江苏泰兴人，早年就读于苏州景海女子师范学校。1928年获美国密歇根大学生物学博士学位，同年出任金陵女子大学校长，成为中国第二位大学女校长。',
      '她将校训定为“厚生”，取自《尚书》与《圣经》。她在新生典礼上阐释：“人生的目的，不光是为自己活着，而是要用自己的智慧和能力来帮助他人、造福社会，这样不但有益于别人，自己的生命也因之更丰满。”',
      '1945年，她作为中国代表团成员签署《联合国宪章》，成为首位在宪章上签字的女性。她一生简朴，住15平方米小屋，粗茶淡饭，工资多接济亲友，礼物转赠师生而不让人知。',
      '金女大36年培养999名学生，人称“999朵玫瑰”。邓颖超称赞她“桃李满天下”。1979年获美国密歇根大学“智慧女神奖”。'
    ]
  },
  {
    id: 'ZHAO_JI',
    name: '赵寄石',
    symbol: '稚童线稿',
    core: '童真',
    image: `${IMAGE_BASE_TALENTED}赵寄石和孩子们一起玩中学.jpg`,
    sketchImage: `${IMAGE_BASE_PAINTER}赵寄石肖像.jpg`,
    bioImages: [
      `${IMAGE_BASE_TALENTED}赵寄石和孩子们一起玩中学.jpg`,
      `${IMAGE_BASE_TALENTED}赵寄石.png`
    ],
    imagePos: ['object-center', 'object-center'],
    bioTitle: '赵寄石（1921-2023）· 童真守护',
    bioText: [
      '江苏南京人，1940年毕业于苏州景海女子师范学校幼师科。1948年赴美留学，1952年回国任教于南京师范学院幼儿教育系。',
      '1980年代，她提出“幼儿园综合教育”理论，打破分科教学模式，开启中国学前教育改革。她主持编写《学前儿童语言教育》，著有《赵寄石学前教育文集》。',
      '她晚年仍坚持观察孩子：“只要你对他多看一会儿，他就会向你微笑……孩子是善于与人交流感情的。你尊敬他，关注他，他是有感觉的。”',
      '1996年，她与兄弟成立“赵氏幼儿教育研究服务中心”，继续探索幼教科学。她说：“能终生从事这最快乐的幼儿教育事业，是我一生的幸福。”',
      '百岁人生，桃李满园。遗体捐献给医学事业。'
    ]
  },
  {
    id: 'WANG',
    name: '王淑贞',
    symbol: '烛光线稿',
    core: '仁术',
    image: `${IMAGE_BASE_COMMON}王淑贞.jpg`,
    sketchImage: `${IMAGE_BASE_PAINTER}王淑贞肖像.jpg`,
    bioImages: [
      `${IMAGE_BASE_TALENTED}王淑贞(左二)在医学带教中.jpg`,
      `${IMAGE_BASE_COMMON}王淑贞.jpg`
    ],
    imagePos: ['object-center', 'object-center'],
    bioTitle: '王淑贞（1899-1991）· 仁心仁术',
    bioText: [
      '江苏吴县人，1914年考入苏州景海女塾。8岁时生母因产褥疾病离世，继母生育时又遇病危，她立志“将中国妇女从疾病的痛苦中解救出来”。',
      '1918年考取清华庚款留美，成为庚款留学第一位女医师。1925年获约翰斯·霍普金斯大学医学院医学博士。1926年回国，在上海西门妇孺医院创立中国第一个妇产科。',
      '抗战期间，她坚守孤岛，租借临时医院救治贫苦农民。战后主持医院复院，重建的医院屋顶为红色——“红房子”医院由此得名。国共内战时期，她拒绝赴美：“8年抗战我都坚持下来了，还有什么困难不能克服？”',
      '1951年组建上海第一医学院附属妇产科医院并任院长。她与北京林巧稚并称“南王北林”，是中国现代妇产科学奠基人之一。逝世后，“红房子”医院为她树立纪念塑像。'
    ]
  },
  {
    id: 'ZHAO_LUO',
    name: '赵萝蕤',
    symbol: '琴谱线稿',
    core: '弦歌',
    image: `${IMAGE_BASE_TALENTED}赵萝蕤1932毕业照.jpg`,
    sketchImage: `${IMAGE_BASE_PAINTER}赵萝蕤肖像.jpg`,
    bioImages: [
      `${IMAGE_BASE_TALENTED}赵萝蕤1932毕业照.jpg`,
      `${IMAGE_BASE_TALENTED}赵萝蕤书影1.jpg`
    ],
    imagePos: ['object-center', 'object-center'],
    bioTitle: '赵萝蕤（1912-1998）· 弦歌不辍',
    bioText: [
      '浙江德清人，在苏州度过少女时光。1932年毕业于燕京大学英文系，1935年毕业于清华研究院。1937年，25岁的她翻译出版艾略特《荒原》，成为汉译《荒原》第一人，译本至今奉为圭臬。',
      '抗战爆发后，她随夫流寓昆明，失业在家，成为家庭主妇。她一边烧菜煮饭，一边“腿上放着一本狄更斯”。她形容那个时代：“我们都是不幸的鱼！大受罪的鱼！”',
      '她以西洋音乐为慰藉。1944年写下《我为什么喜欢西洋音乐》：“音乐可以使我在无论何种境地，都欣然地活下去。”',
      '晚年历经丧夫之痛、精神分裂症折磨，在仅能容膝的小屋里，历时十二载，翻译出版惠特曼《草叶集》全译本（76万余字），并重新修订《荒原》。她最爱贝多芬，称“在乐人中，贝多芬是圣人”。'
    ]
  }
];

  // 公共探索点击处理
  const handlePointClick = (pointId: ExplorePoint) => {
    if (!exploredPoints.includes(pointId)) {
      setExploredPoints([...exploredPoints, pointId]);
    }
    setActivePoint(pointId);
  };

  // 渲染公共探索点内容
  const renderPointContent = () => {
    switch (activePoint) {
      case 'GATE':
        return (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-xl font-black text-stone-800">门楣之上 · 纪念劳拉·海淑德</h3>
            <div className="flex flex-col md:flex-row gap-4 items-stretch">
              <div className="w-full md:w-1/3 flex items-stretch">
                <img 
                  src={`${IMAGE_BASE_COMMON}海淑德头像.png`} 
                  alt="海淑德头像" 
                  className="w-full h-full object-cover rounded-lg shadow-md border-2 border-amber-200"
                  onError={(e) => (e.target as HTMLImageElement).style.display='none'} 
                />
              </div>
              <div className="w-full md:w-2/3 bg-stone-50 p-5 rounded-xl border border-stone-200 flex items-center">
                <p className="text-sm text-stone-600 leading-relaxed">
                  海淑德（Laura Haygood，1845-1900），美国威斯理安学院毕业，精通英、法、德、希腊语，曾任公立学校校长。1884年应林乐知之邀来沪，1892年创办上海中西女塾并任首任校长。1900年逝世于上海，后人以“景海”命名苏州女塾，以志纪念。
                </p>
              </div>
            </div>
            <div className="space-y-3 text-center">
              <p className="text-sm text-stone-600">红砖门楣上，镌刻着一行英文：</p>
              <p className="font-serif text-lg text-red-800 border-y border-red-200 py-3">“THE LAURA HAYGOOD MEMORIAL 1903”</p>
              <img 
                src={`${IMAGE_BASE_COMMON}红楼门楣.png`} 
                alt="红楼门楣" 
                className="rounded-lg shadow-md max-h-60 mx-auto" 
                onError={(e) => (e.target as HTMLImageElement).style.display='none'} 
              />
            </div>
          </div>
        );
      case 'ALUMNI':
        return (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-xl font-black text-stone-800">百年芳华 · 走出的才女们</h3>
            <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 max-h-64 overflow-y-auto">
              <ul className="space-y-3 text-sm">
                <li><span className="font-bold text-amber-800">薛琪瑛：</span>首位在《新青年》上发表文章的女性作家</li>
                <li><span className="font-bold text-amber-800">吴贻芳：</span>中国首位女子大学校长</li>
                <li><span className="font-bold text-amber-800">赵萝蕤：</span>翻译家，译作《荒原》《草叶集》</li>
                <li><span className="font-bold text-amber-800">赵寄石：</span>幼儿教育专家，中国幼教先驱</li>
              </ul>
            </div>
            <p className="text-sm text-stone-500 italic">她们曾在这片草坪上读书、漫步、畅想未来。</p>
          </div>
        );
      case 'ARCHITECTURE':
        return (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-xl font-black text-stone-800">建筑春秋 · 华盖建筑师事务所的手笔</h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              1935年，上海华盖建筑师事务所为景海女师绘制了整套建筑图纸。创始人赵深、陈植、童寯，皆毕业于美国宾夕法尼亚大学建筑系。
            </p>
            <div className="bg-stone-50 p-5 rounded-xl border border-stone-200 text-sm">
              <p className="mb-2">2004年，红楼被列为苏州市文物保护单位。</p>
              <p>2008年，美国路易维尔大学教授赖德霖专程来苏，查阅尘封七十余年的原始图纸。他戴着白手套，一页页翻看，如同翻阅中国近代建筑史的灿烂篇章。</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img src={`${IMAGE_BASE_COMMON}景海女子师范学校旧址总平面图.png`} alt="总平面图" className="rounded-lg shadow-md max-h-48 w-full object-contain" onError={(e) => (e.target as HTMLImageElement).style.display='none'} />
              <img src={`${IMAGE_BASE_COMMON}学校校舍手绘建筑图（1936年）.png`} alt="手绘建筑图" className="rounded-lg shadow-md max-h-48 w-full object-contain" onError={(e) => (e.target as HTMLImageElement).style.display='none'} />
            </div>
          </div>
        );
      case 'PHOTO':
        return (
          <div className="space-y-4 animate-fade-in">
            <h3 className="text-xl font-black text-stone-800">时光留影 · 旧影中的景海女师</h3>
            <img src={`${IMAGE_BASE_COMMON}景海女师学生在跳水手舞.jpg`} alt="跳水手舞" className="rounded-lg shadow-md max-h-60 mx-auto" onError={(e) => (e.target as HTMLImageElement).style.display='none'} />
            <p className="text-sm text-stone-600 leading-relaxed mt-2">
              这是1930年代的景海女师学生，正在表演水手舞。青春的面庞，定格在时光深处。
            </p>
          </div>
        );
      default:
        return (
          <div className="text-center py-12 text-stone-500">
            <i className="fas fa-arrow-up text-3xl mb-3"></i>
            <p>请点击上方探索点开始了解红楼往事</p>
          </div>
        );
    }
  };

  // ================= 儒生专属：渲染 =================
  const renderConfucianMain = () => {
    const allRead = femaleRead.length === 4;
    return (
      <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-6">
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${IMAGE_BASE_COMMON}红楼正门全景.jpg)` }}></div>

        {/* 博物馆典藏外框 */}
        <div className="relative w-full max-w-3xl bg-[#F9F7F1] rounded-sm shadow-2xl flex flex-col border border-[#E2D5C3] overflow-hidden"
             style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'multiply' }}>
          
          {/* 顶部修饰线：琥珀色系，体现儒生沉稳 */}
          <div className="h-1.5 w-full bg-gradient-to-r from-amber-800/70 via-amber-700 to-amber-800/70 shrink-0"></div>

          <div className="p-8 md:p-12 relative z-10 flex-1 overflow-y-auto custom-scrollbar">
            {/* 居中标题 */}
            <div className="flex flex-col items-center mb-10 relative">
              <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#DCD3C0] to-transparent -z-10"></div>
              <div className="bg-[#F9F7F1] px-6 text-center">
                <div className="inline-flex items-center justify-center mb-4">
                  <span className="text-xs font-serif font-bold tracking-[0.2em] text-amber-800 border border-amber-800 px-3 py-1 shadow-sm">
                    <i className="fas fa-book-open mr-2 opacity-70"></i>景海女杰
                  </span>
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-stone-800 font-serif tracking-widest mb-2">
                  儒者观行
                </h3>
              </div>
            </div>

            {/* 引言 */}
            <div className="text-center mb-10">
              <p className="text-[15px] text-stone-700 italic font-serif leading-relaxed px-4 md:px-12">
                “东吴多才子，景海多佳人。此四君者，或立杏林典范，或译诗坛瑰宝，或育幼教新芽，或兴女学大业，皆可谓‘古今完人’之写照。儒者观其行，慕其志，请逐一品读。”
              </p>
            </div>

            {/* 画廊网格：统一比例 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-8">
              {confucianFemaleData.map(f => {
                const isRead = femaleRead.includes(f.id);
                return (
                  <button
                    key={f.id}
                    onClick={() => {
                      setActiveFemale(f.id);
                    }}
                    className="flex flex-col items-center group perspective-1000"
                  >
                    <div className="bg-white p-2 pb-6 shadow-[0_4px_15px_rgba(0,0,0,0.06)] border border-stone-200 transform transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(0,0,0,0.12)] relative w-full mb-3">
                      {/* 仿古装订角 */}
                      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-stone-300 opacity-60"></div>
                      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-stone-300 opacity-60"></div>
                      
                      {/* 强制统一比例 */}
                      <div className="aspect-[4/5] w-full overflow-hidden bg-stone-100 flex items-center justify-center">
                        <img 
                          src={`${IMAGE_BASE_COMMON}${f.image}`} 
                          alt={f.name}
                          className={`w-full h-full object-cover transition-all duration-700 ${isRead ? 'sepia-0 contrast-100' : 'sepia-[.4] contrast-90 group-hover:sepia-0 group-hover:contrast-100'}`}
                          onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                        />
                      </div>

                      {/* 完成印章 */}
                      {isRead && (
                        <div className="absolute bottom-1 right-2 opacity-50 text-amber-700 rotate-[-15deg]">
                          <i className="fas fa-stamp text-[10px]"></i>
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-bold text-stone-800 tracking-wider font-serif">{f.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 完成奖励 */}
            {allRead && (
              <div className="mt-12 text-center border-t border-dashed border-[#DCD3C0] pt-8 animate-fade-in">
                <p className="text-[15px] text-stone-700 mb-6 font-serif leading-loose">
                  四女之行，各彰其德。<br />你已领略景海百年芳华，养正之心愈明，完人之志愈坚。
                </p>
                <button
                  onClick={() => onComplete('景海芳华录', '一册手札，内页记录你所品读的四位景海女杰生平。封底题字：“儒者观止，巾帼完人。景海芳华，百世流芬。”')}
                  className="group relative px-8 py-3 bg-transparent border-2 border-amber-800 text-amber-800 font-serif font-bold tracking-widest overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(180,83,9,0.2)] inline-flex items-center"
                >
                  <div className="absolute inset-0 w-0 bg-amber-800 transition-all duration-500 ease-out group-hover:w-full -z-10"></div>
                  <span className="flex items-center gap-2 group-hover:text-white transition-colors duration-300">
                    <i className="fas fa-book-open text-sm"></i> 
                    获得「景海芳华录」
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderConfucianFemaleDetail = () => {
    const female = confucianFemaleData.find(f => f.id === activeFemale);
    if (!female) return null;

    const handleRead = () => {
      if (!femaleRead.includes(female.id)) {
        setFemaleRead([...femaleRead, female.id]);
      }
      setActiveFemale(null);
    };

    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-md animate-fade-in">
        <div className="w-full max-w-3xl bg-[#F9F7F1] rounded-sm shadow-2xl relative flex flex-col border border-[#E2D5C3] max-h-[90vh] md:max-h-[85vh] overflow-hidden">
          
          <div className="h-1.5 w-full bg-gradient-to-r from-amber-800/70 via-amber-700 to-amber-800/70 shrink-0"></div>
          
          <button
            onClick={() => setActiveFemale(null)}
            className="absolute top-5 right-5 text-stone-400 hover:text-amber-800 z-30 w-10 h-10 flex items-center justify-center bg-transparent rounded-full transition-all hover:bg-amber-800/10 hover:rotate-90"
          >
            <i className="fas fa-times text-xl"></i>
          </button>

          <div className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar relative z-10">
            
            {/* 标题 */}
            <div className="flex flex-col items-center mb-10 relative">
              <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#DCD3C0] to-transparent -z-10"></div>
              <div className="bg-[#F9F7F1] px-6 text-center">
                <div className="inline-flex items-center justify-center mb-4">
                  <span className="text-xs font-serif font-bold tracking-[0.2em] text-amber-800 border border-amber-800 px-3 py-1 shadow-sm">
                    <i className="fas fa-bookmark mr-2 opacity-70"></i>景海芳华
                  </span>
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-stone-800 font-serif tracking-widest mb-2">
                  {female.name}
                </h3>
                <p className="text-sm md:text-base text-stone-500 tracking-[0.15em] font-medium italic mt-2">
                  {female.title}
                </p>
              </div>
            </div>

            {/* 核心排版区：采用文字环绕图片 (float-left) 的布局，消除大片空白 */}
            <div className="relative max-w-3xl mx-auto">
              
              {/* 箴言引语：作为整个段落的引子 */}
              <div className="relative text-center px-4 md:px-12 mb-8">
                 <i className="fas fa-quote-left absolute top-0 left-0 text-[#DCD3C0] text-3xl opacity-50"></i>
                 <p className="text-lg md:text-xl font-serif text-amber-800 leading-relaxed font-bold tracking-widest mb-2">
                   {female.motto}
                 </p>
                 <i className="fas fa-quote-right absolute bottom-0 right-0 text-[#DCD3C0] text-3xl opacity-50"></i>
              </div>

              {/* 环绕排版容器：使用 clearfix 清除浮动 */}
              <div className="text-[15px] md:text-[16px] text-stone-700 leading-[2.2] font-serif text-justify clear-both">
                 
                 {/* 左侧浮动图片 */}
                 <div className="float-left w-2/5 md:w-1/3 mr-6 mb-4 relative bg-white p-3 pb-8 shadow-[0_8px_20px_rgba(0,0,0,0.06)] border border-[#EBE3D5] transform transition-all duration-500 hover:scale-105 hover:shadow-[0_15px_30px_rgba(180,83,9,0.15)] group">
                    <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                    <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                    <div className="overflow-hidden bg-stone-100 flex items-center justify-center relative">
                      <img 
                        src={`${IMAGE_BASE_COMMON}${female.image}`} 
                        alt={female.name} 
                        className="w-full h-auto object-contain transition-all duration-700 sepia-[.3] group-hover:sepia-0"
                        onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                      />
                    </div>
                    <div className="absolute bottom-2 left-0 w-full flex justify-center items-center">
                       <span className="font-serif text-[10px] text-stone-500 tracking-[0.2em] font-bold">{female.name} 留影</span>
                    </div>
                 </div>

                 {/* 右侧及下方环绕正文 */}
                 <div className="space-y-6">
                   {female.paragraphs.map((para, idx) => (
                     <p key={idx} className={idx === 0 ? "first-letter:text-4xl md:first-letter:text-5xl first-letter:font-black first-letter:text-amber-800 first-letter:mr-2 first-letter:float-left first-letter:mt-1 first-letter:leading-none" : ""}>
                       {para}
                     </p>
                   ))}
                 </div>

              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="p-5 bg-gradient-to-t from-[#F0EBE0] to-[#F9F7F1] border-t border-[#E2D5C3]/60 flex justify-center shrink-0">
             <button 
               onClick={handleRead}
               className="group relative px-10 py-3 bg-transparent border-2 border-amber-800 text-amber-800 font-serif font-bold tracking-widest overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(180,83,9,0.2)]"
             >
               <div className="absolute inset-0 w-0 bg-amber-800 transition-all duration-500 ease-out group-hover:w-full -z-10"></div>
               <span className="flex items-center gap-2 group-hover:text-white transition-colors duration-300">
                 <i className="fas fa-feather-alt text-sm"></i> 
                 品读完毕
               </span>
             </button>
          </div>
        </div>
      </div>
    );
  };

  // ================= 才女专属：渲染 =================
  const renderTalentedMain = () => {
    const allRead = talentedRead.length === 4;
    return (
      <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-6">
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${IMAGE_BASE_COMMON}红楼正门全景.jpg)` }}></div>

        {/* 外框调整为类似精正楼明信片的典藏画框风格 */}
        <div className="relative w-full max-w-3xl bg-[#F9F7F1] rounded-sm shadow-2xl flex flex-col border border-[#E2D5C3] overflow-hidden"
             style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'multiply' }}>
          
          <div className="h-1.5 w-full bg-gradient-to-r from-[#8B3A3A]/70 via-[#8B3A3A] to-[#8B3A3A]/70 shrink-0"></div>

          <div className="p-8 md:p-12 relative z-10 flex-1 overflow-y-auto custom-scrollbar">
            {/* 居中标题与修饰线 */}
            <div className="flex flex-col items-center mb-10 relative">
              <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#DCD3C0] to-transparent -z-10"></div>
              <div className="bg-[#F9F7F1] px-6 text-center">
                <div className="inline-flex items-center justify-center mb-4">
                  <span className="text-xs font-serif font-bold tracking-[0.2em] text-[#8B3A3A] border border-[#8B3A3A] px-3 py-1 shadow-sm">
                    <i className="fas fa-bookmark mr-2 opacity-70"></i>景海墨痕
                  </span>
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-stone-800 font-serif tracking-widest mb-2">
                  寻芳问墨
                </h3>
                <p className="text-sm md:text-base text-stone-500 tracking-[0.15em] font-medium italic mt-2">
                  请循百年墨迹，寻访她们的文心
                </p>
              </div>
            </div>

            {/* 宫格选择列表优化：加入相框、泛黄滤镜，以及强制 aspect-[4/5] 解决不同比例图片的不对齐问题 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-8">
              {talentedFemaleData.map(f => {
                const isRead = talentedRead.includes(f.id);
                return (
                  <button
                    key={f.id}
                    onClick={() => {
                      setActiveTalented(f.id);
                      setShowTalentedDetail(true);
                    }}
                    className="flex flex-col items-center group perspective-1000"
                  >
                    <div className="bg-white p-2 pb-6 shadow-[0_4px_15px_rgba(0,0,0,0.06)] border border-stone-200 transform transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(0,0,0,0.12)] relative w-full mb-3">
                      {/* 仿古装订角 */}
                      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-stone-300 opacity-60"></div>
                      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-stone-300 opacity-60"></div>
                      
                      {/* 强制统一比例容器，杜绝高低不平 */}
                      <div className="aspect-[4/5] w-full overflow-hidden bg-stone-100 flex items-center justify-center">
                        <img 
                          src={`${IMAGE_BASE_TALENTED}${f.mainImage}`} 
                          alt={f.name}
                          className={`w-full h-full object-cover transition-all duration-700 ${isRead ? 'sepia-0 contrast-100' : 'sepia-[.4] contrast-90 group-hover:sepia-0 group-hover:contrast-100'}`}
                          onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                        />
                      </div>

                      {/* 完成印章 */}
                      {isRead && (
                        <div className="absolute bottom-1 right-2 opacity-50 text-[#8B3A3A] rotate-[-15deg]">
                          <i className="fas fa-stamp text-[10px]"></i>
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-bold text-stone-800 tracking-wider font-serif">{f.name}</span>
                    <span className="text-[10px] text-stone-500 mt-1">{f.subtitle}</span>
                  </button>
                );
              })}
            </div>

            {/* 完成后的奖励结算 */}
            {allRead && (
              <div className="mt-12 text-center border-t border-dashed border-[#DCD3C0] pt-8 animate-fade-in">
                <p className="text-[15px] text-stone-700 mb-6 font-serif leading-loose">
                  四缕墨痕，四段文心。<br />你于红楼檐下，与百年来此地的女子完成了隔空唱和。
                </p>
                <button
                  onClick={() => onComplete('红楼墨痕册', '一册手札，内页记录你所品读的四位才女的文心碎片。扉页题字：“景海芳魂，红楼墨痕。才女之心，百世犹温。”')}
                  className="group relative px-8 py-3 bg-transparent border-2 border-[#8B3A3A] text-[#8B3A3A] font-serif font-bold tracking-widest overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(139,58,58,0.2)] inline-flex items-center"
                >
                  <div className="absolute inset-0 w-0 bg-[#8B3A3A] transition-all duration-500 ease-out group-hover:w-full -z-10"></div>
                  <span className="flex items-center gap-2 group-hover:text-white transition-colors duration-300">
                    <i className="fas fa-feather-alt text-sm"></i> 
                    获得「红楼墨痕册」
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderTalentedFemaleDetail = () => {
    const female = talentedFemaleData.find(f => f.id === activeTalented);
    if (!female) return null;

    // 动态生成该人物的画廊数据（支持任意数量扩展）
    const galleryImages: { src: string; caption: string; isMain?: boolean }[] = [
      { src: female.mainImage, caption: `${female.name} 留影`, isMain: true }
    ];
    if (female.extraImage) {
      galleryImages.push({ src: female.extraImage, caption: '历史照片' });
    }
    if (female.extraImage2) {
      galleryImages.push({ src: female.extraImage2, caption: '手稿文献' });
    }
    if (female.extraImage3) {
      galleryImages.push({ src: female.extraImage3, caption: '纪念塑像' });
    }

    const handleTaste = () => {
      if (!talentedRead.includes(female.id)) {
        setTalentedRead([...talentedRead, female.id]);
      }
      setCenterFeedback(female.reflection);
      setTimeout(() => setCenterFeedback(''), 2500);
      setShowTalentedDetail(false);
      setActiveTalented(null);
    };

    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-md animate-fade-in">
        <div className="w-full max-w-3xl bg-[#F9F7F1] rounded-sm shadow-2xl relative flex flex-col border border-[#E2D5C3] max-h-[90vh] md:max-h-[85vh] overflow-hidden">
          
          <div className="h-1.5 w-full bg-gradient-to-r from-[#8B3A3A]/70 via-[#8B3A3A] to-[#8B3A3A]/70 shrink-0"></div>
          
          <button
            onClick={() => {
              setShowTalentedDetail(false);
              setActiveTalented(null);
            }}
            className="absolute top-5 right-5 text-stone-400 hover:text-[#8B3A3A] z-30 w-10 h-10 flex items-center justify-center bg-transparent rounded-full transition-all hover:bg-[#8B3A3A]/10 hover:rotate-90"
          >
            <i className="fas fa-times text-xl"></i>
          </button>

          <div className="flex-1 overflow-y-auto p-6 md:p-12 custom-scrollbar relative z-10">
            
            <div className="flex flex-col items-center mb-10 relative">
              <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#DCD3C0] to-transparent -z-10"></div>
              <div className="bg-[#F9F7F1] px-6 text-center">
                <div className="inline-flex items-center justify-center mb-4">
                  <span className="text-xs font-serif font-bold tracking-[0.2em] text-[#8B3A3A] border border-[#8B3A3A] px-3 py-1 shadow-sm">
                    <i className="fas fa-bookmark mr-2 opacity-70"></i>{female.name}
                  </span>
                </div>
                <h3 className="text-3xl md:text-4xl font-black text-stone-800 font-serif tracking-widest mb-2">
                  {female.title}
                </h3>
                <p className="text-sm md:text-base text-stone-500 tracking-[0.15em] font-medium italic mt-2">
                  {female.subtitle}
                </p>
              </div>
            </div>

            {/* 图文交织排版 */}
            <div className="relative max-w-2xl mx-auto space-y-10">
              
              {/* 引言金句 */}
              <div className="relative text-center px-4 md:px-12">
                 <i className="fas fa-quote-left absolute top-0 left-0 text-[#DCD3C0] text-3xl opacity-50"></i>
                 <p className="text-lg md:text-xl font-serif text-[#8B3A3A] leading-relaxed font-bold tracking-widest mb-2">
                   “{female.quote}”
                 </p>
                 <p className="text-sm text-stone-600 font-serif italic">
                   {female.quoteDetail}
                 </p>
                 <i className="fas fa-quote-right absolute bottom-0 right-0 text-[#DCD3C0] text-3xl opacity-50"></i>
              </div>

              {/* 瀑布流照片画廊穿插（避免大片空白并支持动态图片数） */}
              <div className={`columns-1 ${galleryImages.length > 1 ? 'sm:columns-2' : ''} gap-8 my-10 space-y-8`}>
                {galleryImages.map((img, idx) => (
                  <div key={idx} className="break-inside-avoid relative bg-white p-3 pb-10 shadow-[0_8px_20px_rgba(0,0,0,0.06)] border border-[#EBE3D5] transform transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(139,58,58,0.15)] group">
                    <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#DCD3C0] opacity-80"></div>
                    <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#DCD3C0] opacity-80"></div>
                    <div className="overflow-hidden bg-stone-100 flex items-center justify-center relative">
                      <img 
                        src={`${IMAGE_BASE_TALENTED}${img.src}`} 
                        alt={img.caption} 
                        className={`w-full h-auto object-contain transition-all duration-700 ${img.isMain ? 'sepia-[.3] group-hover:sepia-0' : 'sepia-[.2]'}`}
                        onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                      />
                    </div>
                    <div className="absolute bottom-3 left-0 w-full flex justify-center items-center">
                       <span className="font-serif text-[11px] text-stone-500 tracking-[0.2em] font-bold">{img.caption}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 正文故事（首字下沉排版） */}
              <div className="text-[15px] md:text-[16px] text-stone-700 leading-[2.2] font-serif text-justify space-y-6">
                {female.story.split('\n').map((para, idx) => (
                  <p key={idx} className={idx === 0 ? "first-letter:text-4xl md:first-letter:text-5xl first-letter:font-black first-letter:text-[#8B3A3A] first-letter:mr-2 first-letter:float-left first-letter:mt-1 first-letter:leading-none" : ""}>
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* 底部按钮区 */}
          <div className="p-5 bg-gradient-to-t from-[#F0EBE0] to-[#F9F7F1] border-t border-[#E2D5C3]/60 flex justify-center shrink-0">
             <button 
               onClick={handleTaste}
               className="group relative px-10 py-3 bg-transparent border-2 border-[#8B3A3A] text-[#8B3A3A] font-serif font-bold tracking-widest overflow-hidden transition-all hover:shadow-[0_0_15px_rgba(139,58,58,0.2)]"
             >
               <div className="absolute inset-0 w-0 bg-[#8B3A3A] transition-all duration-500 ease-out group-hover:w-full -z-10"></div>
               <span className="flex items-center gap-2 group-hover:text-white transition-colors duration-300">
                 <i className="fas fa-feather-alt text-sm"></i> 
                 品读文心
               </span>
             </button>
          </div>
        </div>
      </div>
    );
  };

// ================= 科研先锋：渲染 =================
const renderPioneerMain = () => {
  const allRead = pioneerRead.length === 2;
  return (
    <div className="relative w-full h-full min-h-[450px] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60"></div>
      <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${IMAGE_BASE_COMMON}红楼正门全景.jpg)` }}></div>

      <div className="relative w-full max-w-2xl bg-[#C4A484] rounded-lg shadow-2xl p-6 border-4 border-amber-800/30"
           style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'overlay' }}>
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-32 h-8 bg-[#8B5A2B] rounded-t-lg flex items-center justify-center text-white text-xs font-bold whitespace-nowrap">科研档案·红楼专卷</div>
        
        <div className="text-center mb-4 mt-2">
          <h3 className="text-xl font-black text-stone-800 tracking-wider">红楼科研考察任务书</h3>
          <div className="w-16 h-1 bg-[#8B3A3A] mx-auto mt-2"></div>
        </div>

        <p className="text-xs sm:text-sm text-stone-700 leading-relaxed mb-4 text-center">
          红楼，原景海女子师范学校旧址，1903年落成。从这里走出的女性，不仅在教育、文学领域卓有建树，更在科学领域做出开创性贡献。本考察拟从“科学史”视角，深入研究两位杰出校友的学术成就。请选择你的研究方向：
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <button
            onClick={() => setActivePioneer('WANG')}
            className="bg-white border-2 border-[#8B3A3A] rounded-xl p-3 hover:bg-[#8B3A3A] hover:text-white transition-all group"
          >
            <div className="text-center">
              <div className="w-10 h-10 bg-[#8B3A3A]/10 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-white/20">
                <i className="fas fa-flask text-lg text-[#8B3A3A] group-hover:text-white"></i>
              </div>
              <h4 className="font-black text-base mb-1">医学科学·王淑贞</h4>
              <p className="text-[10px] sm:text-xs opacity-80">中国妇产科领域的开拓者</p>
            </div>
          </button>
          <button
            onClick={() => setActivePioneer('ZHAO_JI')}
            className="bg-white border-2 border-[#8B3A3A] rounded-xl p-3 hover:bg-[#8B3A3A] hover:text-white transition-all group"
          >
            <div className="text-center">
              <div className="w-10 h-10 bg-[#8B3A3A]/10 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-white/20">
                <i className="fas fa-child text-lg text-[#8B3A3A] group-hover:text-white"></i>
              </div>
              <h4 className="font-black text-base mb-1">教育科学·赵寄石</h4>
              <p className="text-[10px] sm:text-xs opacity-80">中国学前教育理论体系构建者</p>
            </div>
          </button>
        </div>

        <div className="text-right text-[#8B3A3A] font-serif italic text-sm">
          <span className="border border-[#8B3A3A] px-2 py-1 inline-block">
            研究人：{userNickname || (role === RoleType.PIONEER ? '科研先锋' : '研究员')}
          </span>
        </div>

        {allRead && (
          <div className="mt-4 text-center border-t border-stone-300 pt-3">
            <p className="text-xs text-stone-600 mb-2">
              你已完成两个方向的研究，可合成《景海女师科学遗产研究文集》。
            </p>
            <button
              onClick={() => onComplete('景海女师科学遗产研究文集', '收录医学、教育学两篇专题研究报告，封面题字：“科学济世，学术流芳”。')}
              className="px-5 py-1.5 bg-[#8B3A3A] text-white rounded-lg font-black shadow-md hover:bg-[#6B2A2A] transition-all text-sm whitespace-nowrap"
            >
              合成研究文集
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const renderPioneerDetail = () => {
  if (!activePioneer) return null;
  const data = pioneerData[activePioneer as keyof typeof pioneerData];
  if (!data) return null;

  const handleCompleteWithFeedback = () => {
    if (!pioneerRead.includes(data.id)) {
      setPioneerRead([...pioneerRead, data.id]);
    }
    setActivePioneer(null);
    setCenterFeedback(data.feedback);
    setTimeout(() => {
      setCenterFeedback('');
    }, 2000);
  };

  return (
    <div className="w-full bg-[#F5F5F5] min-h-full p-6 animate-fade-in relative flex flex-col gap-6">
      <div className="sticky top-0 z-50 -mx-6 px-6 py-3 bg-[#F5F5F5]/90 backdrop-blur-md border-b border-stone-200 flex items-center justify-between shadow-sm">
        <button
          onClick={() => setActivePioneer(null)}
          className="text-stone-600 hover:text-[#8B3A3A] font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <i className="fas fa-arrow-left shrink-0"></i> 返回任务书
        </button>
        {pioneerRead.includes(data.id) && (
          <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-bold border border-green-200 whitespace-nowrap">
            ✓ 已完成
          </span>
        )}
      </div>

      <div className="text-center pt-2">
        <h3 className="text-3xl font-black text-[#8B3A3A] mb-2">{data.title}</h3>
        <p className="text-stone-600 font-medium">{data.subtitle}</p>
      </div>

      <div className="space-y-5">
        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm">
          <h4 className="text-base font-black text-stone-800 border-l-4 border-[#8B3A3A] pl-3 mb-3">📜 学术背景</h4>
          <p className="text-sm text-stone-700 leading-relaxed text-justify">{data.background}</p>
        </div>

        <div className="bg-[#F9F5E9] p-6 rounded-xl border border-stone-200 shadow-sm">
          <h4 className="text-base font-black text-stone-800 border-l-4 border-[#8B3A3A] pl-3 mb-4">🔬 核心科研成就</h4>
          <div className="space-y-5">
            {data.achievements.map((ach, idx) => (
              <div key={idx}>
                <h5 className="font-bold text-stone-800 text-sm mb-1">{ach.title}</h5>
                <p className="text-sm text-stone-600 text-justify">{ach.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#E8D9C0] p-6 rounded-xl border border-stone-200 shadow-sm">
          <h4 className="text-base font-black text-stone-800 border-l-4 border-[#8B3A3A] pl-3 mb-4">💡 科研理念摘录</h4>
          <div className="space-y-3">
            {data.quotes.map((quote, idx) => (
              <p key={idx} className="text-sm text-stone-800 italic border-l-4 border-[#8B3A3A]/30 pl-3 bg-white/50 py-2 pr-2 rounded-r-lg">
                “{quote}”
              </p>
            ))}
          </div>
        </div>

        <div className="bg-[#DCD3C0] p-6 rounded-xl border border-stone-200 shadow-sm">
          <h4 className="text-base font-black text-stone-800 border-l-4 border-[#8B3A3A] pl-3 mb-3">🌟 学术影响</h4>
          <ul className="list-disc list-inside space-y-2 text-sm text-stone-800">
            {data.impact.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm">
          <h4 className="text-base font-black text-stone-800 border-l-4 border-[#8B3A3A] pl-3 mb-4">🖼️ 图片资料</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {data.images.map((img, idx) => (
              <div key={idx} className="space-y-2 flex flex-col items-center">
                <img 
                  src={`${IMAGE_BASE_PIONEER}${img.src}`} 
                  alt={img.alt}
                  className="w-full h-36 object-contain rounded-lg border border-stone-200 shadow-sm bg-stone-50"
                  onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                />
                <p className="text-xs text-stone-500 text-center font-medium">{img.alt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pb-8 flex justify-center">
        <button
          onClick={handleCompleteWithFeedback}
          className="px-10 py-3 bg-[#8B3A3A] text-white rounded-full font-black shadow-lg hover:bg-[#6B2A2A] hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2 text-lg whitespace-nowrap"
        >
          <i className="fas fa-check-circle shrink-0"></i>
          完成并记录研究
        </button>
      </div>
    </div>
  );
};

// ================= 文星词人：渲染 =================
const getPoetImages = (id: string): { url: string; alt: string; objectPosition?: string }[] => {
  const talented = talentedFemaleData.find(f => f.id === id);
  if (!talented) return [];
  
  const images: { url: string; alt: string; objectPosition?: string }[] = [];
  
  if (talented.mainImage) {
    images.push({ 
      url: `${IMAGE_BASE_TALENTED}${talented.mainImage}`, 
      alt: `${talented.name}主照` 
    });
  }
  if (talented.extraImage) {
    images.push({ 
      url: `${IMAGE_BASE_TALENTED}${talented.extraImage}`, 
      alt: `${talented.name}工作照`,
      objectPosition: id === 'WU' ? 'object-[20%_center]' : undefined
    });
  }
  if (talented.extraImage2 && id !== 'ZHAO_LUO') {
    images.push({ 
      url: `${IMAGE_BASE_TALENTED}${talented.extraImage2}`, 
      alt: `${talented.name}手稿/书影` 
    });
  }
  return images;
};

const renderPoetMain = () => {
  const allPoemsChanted = poetChanted.length === 4;

  return (
    <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/60"></div>
      <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${IMAGE_BASE_COMMON}红楼正门全景.jpg)` }}></div>

      <div className="relative w-full max-w-3xl bg-[#F9F5E9] rounded-lg shadow-2xl p-8 border border-stone-300"
           style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'overlay' }}>
            
        <div className="text-center mb-8 space-y-1 font-serif text-[#2D2D2D] leading-loose">
          <p className="text-lg tracking-widest font-bold">景海百年，芳魂四缕。</p>
          <p className="text-lg tracking-widest">欲以词心叩心门，</p>
          <p className="text-lg tracking-widest">先须识得伊人面。</p>
          <p className="text-lg tracking-widest mt-2 text-[#8B3A3A]">请逐一品读，再以诗相和。</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-10">
          {poetData.map(p => {
            const hasReadBio = poetRead.includes(p.id);
            const hasChanted = poetChanted.includes(p.id);
            
            let imgClass = "w-full h-full rounded-full object-cover transition-all duration-500 ";
            let wrapperClass = "relative w-20 h-20 mb-3 rounded-full mx-auto transition-all duration-500 ";
            
            if (hasChanted) {
              wrapperClass += "border-4 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.6)]";
            } else if (hasReadBio) {
              wrapperClass += "border-2 border-stone-300 shadow-md";
              imgClass += "sepia-[.2]";
            } else {
              wrapperClass += "border-2 border-stone-300 opacity-80";
              imgClass += "grayscale sepia-[.3] blur-[0.5px]";
            }

            return (
              <button
                key={p.id}
                onClick={() => {
                  setActivePoet(p.id);
                  setPoetModalType(hasReadBio ? 'poem' : 'bio');
                }}
                className="flex flex-col items-center group hover:-translate-y-1 transition-transform"
              >
                <div className={wrapperClass}>
                  <img 
                    src={p.image} 
                    alt={p.name}
                    className={imgClass}
                    onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                  />
                  {hasChanted && (
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold border-2 border-white shadow-sm">
                      <i className="fas fa-check"></i>
                    </div>
                  )}
                </div>
                <span className="text-base font-bold text-[#2D2D2D] mb-1">{p.name}</span>
                <div className="flex items-center gap-1 text-[11px] text-stone-500">
                  <span>{p.symbol}</span>
                </div>
                <span className={`text-xs mt-1 font-serif px-2 py-0.5 rounded-sm ${hasChanted ? 'bg-[#8B3A3A] text-white' : 'bg-stone-200 text-stone-600'}`}>
                  {p.core}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-center text-[#8B3A3A] opacity-70">
          <span className="border border-[#8B3A3A] px-4 py-1 rounded-sm inline-block text-sm font-serif">词心寻芳</span>
        </div>

        {allPoemsChanted && (
          <div className="mt-8 text-center border-t border-stone-200 pt-5 animate-fade-in">
            <p className="text-sm text-stone-700 mb-3 font-medium">
              你以词人之眼，见伊人面；以词人之心，闻伊人诗。<br/>景海四缕芳魂，已入你词囊。
            </p>
            <button
              onClick={() => onComplete('景海诗叶集·品读卷', '一本手工装订的诗集，前半部分记录四位才女的生平摘要，后半部分收录你为她们吟咏的现代诗。扉页题字：“识面知心，以诗为证。”')}
              className="px-8 py-2.5 bg-[#8B3A3A] text-white rounded-xl font-black shadow-lg hover:bg-[#6B2A2A] hover:-translate-y-0.5 transition-all text-lg whitespace-nowrap"
            >
              获得「景海诗叶集」
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const renderPoetModal = () => {
  if (!activePoet) return null;
  const data = poetData.find(p => p.id === activePoet);
  if (!data) return null;

  const images: {url:string; alt:string; objectPosition?:string}[] = [];
  if (data.id === 'WU') {
    images.push({url: `${IMAGE_BASE_TALENTED}吴贻芳半身照.jpg`, alt: '吴贻芳主照'});
    images.push({url: `${IMAGE_BASE_TALENTED}吴贻芳在联合国.jpg`, alt: '吴贻芳工作照', objectPosition: 'object-[20%_center]'});
  } else if (data.id === 'ZHAO_JI') {
    images.push({url: `${IMAGE_BASE_TALENTED}赵寄石和孩子们一起玩中学.jpg`, alt: '赵寄石照片'});
    images.push({url: `${IMAGE_BASE_TALENTED}赵寄石.png`, alt: '赵寄石照片'});
  } else if (data.id === 'WANG') {
    images.push({url: `${IMAGE_BASE_TALENTED}王淑贞(左二)在医学带教中.jpg`, alt: '王淑贞照片'});
    images.push({url: `${IMAGE_BASE_COMMON}王淑贞.jpg`, alt: '王淑贞照片'});
  } else if (data.id === 'ZHAO_LUO') {
    images.push({url: `${IMAGE_BASE_TALENTED}赵萝蕤1932毕业照.jpg`, alt: '赵萝蕤照片'});
    images.push({url: `${IMAGE_BASE_TALENTED}赵萝蕤书影1.jpg`, alt: '赵萝蕤照片'});
  } else {
    images.push({url: data.image, alt: data.name});
  }

  const handleBioRead = () => {
    if (!poetRead.includes(data.id)) {
      setPoetRead([...poetRead, data.id]);
    }
    setPoetModalType('poem'); 
  };

  const handleChant = () => {
    setChantReveal(true);
    setTimeout(() => {
      if (!poetChanted.includes(data.id)) {
        setPoetChanted([...poetChanted, data.id]);
      }
      setChantReveal(false);
      setActivePoet(null);
    }, 1200);
  };

  return (
    <div 
      className="w-full bg-[#fcf9f2] min-h-full p-6 animate-fade-in relative flex flex-col gap-6"
      style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'overlay' }}
    >
      <div className="sticky top-0 z-50 -mx-6 px-6 py-3 bg-[#fcf9f2]/90 backdrop-blur-md border-b border-[#e5d9c5] flex items-center justify-between shadow-sm">
        <button
          onClick={() => { setActivePoet(null); setChantReveal(false); }}
          className="text-stone-500 hover:text-[#8B3A3A] font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <i className="fas fa-arrow-left shrink-0"></i> 返回诗笺
        </button>
        <div className="flex gap-2">
          {poetRead.includes(data.id) && (
            <span className="text-xs bg-stone-200 text-stone-700 px-2 py-1 rounded-full whitespace-nowrap">生平已读</span>
          )}
          {poetChanted.includes(data.id) && (
            <span className="text-xs bg-amber-200 text-amber-800 px-2 py-1 rounded-full whitespace-nowrap">已吟咏</span>
          )}
        </div>
      </div>

      {poetModalType === 'bio' ? (
        <div className="flex-1 flex flex-col md:flex-row gap-8 mt-4 items-stretch">
          <div className="md:w-2/5 flex flex-col gap-4">
            {images.length > 0 ? (
              images.map((img, idx) => (
                <img 
                  key={idx}
                  src={img.url} 
                  alt={img.alt}
                  className={`w-full flex-1 object-cover rounded-lg border-4 border-white shadow-md min-h-[160px] ${img.objectPosition || ''}`}
                  onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                />
              ))
            ) : (
              <img 
                src={data.image} 
                alt={data.name}
                className="w-full flex-1 object-cover rounded-lg border-4 border-white shadow-md sepia-[.1] min-h-[160px]"
                onError={(e) => (e.target as HTMLImageElement).style.display='none'}
              />
            )}
          </div>
          
          <div className="md:w-3/5 flex flex-col">
            <h3 className="text-2xl font-black text-[#8B3A3A] mb-4 border-b border-[#8B3A3A]/20 pb-2">
              {data.bioTitle}
            </h3>
            <div className="text-stone-700 leading-loose text-justify text-sm space-y-4">
              {data.bioText.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            
            <div className="mt-8 flex justify-center gap-4 pb-8 mt-auto pt-4">
              <button
                onClick={handleBioRead}
                className="px-8 py-2 bg-white border border-[#8B3A3A] rounded-full text-[#8B3A3A] font-bold hover:bg-[#8B3A3A] hover:text-white transition-all shadow-md flex items-center gap-2 group whitespace-nowrap"
              >
                已品读 
                <span className="text-xs bg-[#8B3A3A] text-white rounded-full w-5 h-5 flex items-center justify-center font-serif group-hover:bg-white group-hover:text-[#8B3A3A] shrink-0">识</span>
              </button>
              {poetRead.includes(data.id) && (
                <button
                  onClick={() => setPoetModalType('poem')}
                  className="px-8 py-2 bg-[#8B3A3A] text-white rounded-full font-bold hover:bg-[#6B2A2A] transition-all shadow-md flex items-center gap-2 whitespace-nowrap"
                >
                  吟咏诗词
                  <span className="text-xs bg-white text-[#8B3A3A] rounded-full w-5 h-5 flex items-center justify-center shrink-0">咏</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center max-w-2xl mx-auto w-full mt-2">
          <h3 className="text-2xl font-serif font-black text-[#2D2D2D] mb-6">{data.poemTitle}</h3>
          
          <div className="text-center text-stone-700 leading-[2.2] text-base space-y-1 font-serif">
            {data.poemLines.map((line, idx) => {
              const highlightLine = line
                .replace(/厚生/g, '<span class="text-[#8B3A3A] font-bold">厚生</span>')
                .replace(/微笑/g, '<span class="text-[#8B3A3A] font-bold">微笑</span>')
                .replace(/红房子/g, '<span class="text-[#8B3A3A] font-bold">红房子</span>')
                .replace(/荒原/g, '<span class="text-[#8B3A3A] font-bold">荒原</span>')
                .replace(/草叶/g, '<span class="text-[#8B3A3A] font-bold">草叶</span>');
              return (
                <p key={idx} dangerouslySetInnerHTML={{ __html: highlightLine }}></p>
              );
            })}
          </div>

          <div className="mt-10 mb-8 flex gap-4">
            {!chantReveal && !poetChanted.includes(data.id) && (
              <button
                onClick={handleChant}
                className="px-10 py-2.5 bg-white border border-red-500 rounded-full text-red-700 font-bold hover:bg-red-50 transition-colors shadow-sm flex items-center gap-2 group whitespace-nowrap"
              >
                吟咏
                <span className="text-xs font-serif border border-red-500 rounded-full w-5 h-5 flex items-center justify-center group-hover:bg-red-700 group-hover:text-white transition-colors shrink-0">咏</span>
              </button>
            )}
            <button
              onClick={() => setPoetModalType('bio')}
              className="px-8 py-2.5 bg-stone-200 border border-stone-400 rounded-full text-stone-700 font-bold hover:bg-stone-300 transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
            >
              阅读生平
              <span className="text-xs bg-stone-400 text-white rounded-full w-5 h-5 flex items-center justify-center shrink-0">识</span>
            </button>
          </div>

          {(chantReveal || poetChanted.includes(data.id)) && (
            <div className={`mt-4 mb-8 border-t border-dashed border-[#8B3A3A]/40 pt-6 px-4 w-full text-center ${chantReveal ? 'animate-fade-in' : ''}`}>
              <p className="text-[#8B3A3A] font-serif italic text-lg leading-relaxed shadow-sm">
                “{data.feedback}”
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};


// ================= 银杏画家：渲染 =================
const renderPainterMain = () => {
  const allSketched = painterSketched.length === 4;

  return (
    <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/60"></div>
      <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${IMAGE_BASE_COMMON}红楼正门全景.jpg)` }}></div>

      <div className="relative w-full max-w-3xl bg-[#fdfaf3] rounded-lg shadow-2xl p-8 border border-stone-300"
           style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'multiply' }}>
            
        <div className="text-center mb-8 space-y-1 font-serif text-[#3e3a39] leading-loose">
          <p className="text-lg tracking-widest font-bold">景海百年，四缕芳魂。</p>
          <p className="text-lg tracking-widest">欲以画笔留其影，</p>
          <p className="text-lg tracking-widest">先须识得伊人神。</p>
          {allSketched ? (
            <p className="text-lg tracking-widest mt-2 text-[#4f5c4d] font-bold">“四芳已识，请执笔留影。”</p>
          ) : (
            <p className="text-lg tracking-widest mt-2 text-[#8b6b4a]">请逐一品读，再为她们画像。</p>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 my-10">
          {painterData.map(p => {
            const hasReadBio = painterBioRead.includes(p.id);
            const hasSketched = painterSketched.includes(p.id);
            
            let imgClass = "w-full h-full rounded-full object-cover transition-all duration-500 ";
            let wrapperClass = "relative w-20 h-20 mb-3 rounded-full mx-auto transition-all duration-500 border-2 ";
            
            if (hasSketched) {
              wrapperClass += "border-emerald-600 shadow-[0_0_15px_rgba(5,150,105,0.4)]";
              // 画完显示清晰原图
            } else if (hasReadBio) {
              wrapperClass += "border-[#8b6b4a] shadow-md ring-2 ring-offset-2 ring-[#e6d5b8]";
              imgClass += "sepia-[.4]";
            } else {
              wrapperClass += "border-stone-300 opacity-60";
              imgClass += "grayscale contrast-125 brightness-110"; // 模拟素描线稿感
            }

            return (
              <button
                key={p.id}
                onClick={() => {
                  setActivePainterTarget(p.id);
                  setPainterModalType(hasReadBio ? 'sketch' : 'bio');
                }}
                className="flex flex-col items-center group hover:-translate-y-1 transition-transform"
              >
                <div className={wrapperClass}>
                  <img 
                    src={p.image} 
                    alt={p.name}
                    className={imgClass}
                    onError={(e) => (e.target as HTMLImageElement).style.display='none'}
                  />
                  {hasSketched && (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold border-2 border-white shadow-sm">
                      <i className="fas fa-paint-brush"></i>
                    </div>
                  )}
                </div>
                <span className="text-base font-bold text-[#3e3a39] mb-1">{p.name}</span>
                <div className="flex items-center gap-1 text-[11px] text-stone-500">
                  <span>{p.symbol}</span>
                </div>
                <span className={`text-xs mt-1 font-serif px-2 py-0.5 rounded-sm ${hasSketched ? 'bg-emerald-600 text-white' : hasReadBio ? 'bg-[#8b6b4a] text-white animate-pulse' : 'bg-stone-200 text-stone-600'}`}>
                  {hasSketched ? '已绘就' : hasReadBio ? '可画像' : p.core}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-center text-[#8b6b4a] opacity-70">
          <span className="border border-[#8b6b4a] px-4 py-1 rounded-sm inline-block text-sm font-serif">绘影留芳</span>
        </div>

        {allSketched && (
          <div className="mt-8 text-center border-t border-stone-200 pt-5 animate-fade-in">
            <button
              onClick={() => onComplete('才女手绘肖像', '一卷你亲手绘制的景海才女肖像集，墨色宛然，神韵犹存，仿佛她们正穿过百年时光向你微笑。')}
              className="px-8 py-2.5 bg-[#4f5c4d] text-white rounded-xl font-black shadow-lg hover:bg-[#3d473b] hover:-translate-y-0.5 transition-all text-lg whitespace-nowrap"
            >
              获得「才女手绘肖像」
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const renderPainterModal = () => {
  if (!activePainterTarget) return null;
  const data = painterData.find(p => p.id === activePainterTarget);
  if (!data) return null;

  const handleBioRead = () => {
    if (!painterBioRead.includes(data.id)) {
      setPainterBioRead([...painterBioRead, data.id]);
    }
    setPainterModalType('sketch');
  };

  // 刮刮乐涂抹逻辑
  const handleScratch = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isBrushing || sketchCompleted || !sketchCanvasRef.current || !scratchContextRef.current) return;
    
    const canvas = sketchCanvasRef.current;
    const ctx = scratchContextRef.current;
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 40, 0, Math.PI * 2); // 画笔大小
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    
    // 粗略判断是否刮完（每10次滑动检查一次以节省性能）
    if (Math.random() < 0.1) {
      checkCompletion();
    }
  };

  const checkCompletion = () => {
    const canvas = sketchCanvasRef.current;
    const ctx = scratchContextRef.current;
    if (!canvas || !ctx) return;
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const dataArr = imageData.data;
    let transparentPixels = 0;
    
    // 步长取大一点以提升性能
    for (let i = 3; i < dataArr.length; i += 16) {
      if (dataArr[i] < 50) {
        transparentPixels++;
      }
    }
    
    const totalPixels = dataArr.length / 16;
    const clearPercentage = transparentPixels / totalPixels;
    
    // 如果刮开面积大于60%，则认为完成
    if (clearPercentage > 0.6 && !sketchCompleted) {
      setSketchCompleted(true);
      // 清空剩余部分
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 记录已绘就
      if (!painterSketched.includes(data.id)) {
        setPainterSketched(prev => [...prev, data.id]);
      }
      
      // 显示反馈，然后延迟返回主界面
      setCenterFeedback('你以画笔，留住了她的神韵。');
      setTimeout(() => {
        setCenterFeedback('');
        setActivePainterTarget(null);
      }, 2500);
    }
  };


  return (
    <div 
      className="w-full bg-[#fdfaf3] min-h-full p-6 animate-fade-in relative flex flex-col gap-6"
      style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'multiply' }}
    >
      <div className="sticky top-0 z-50 -mx-6 px-6 py-3 bg-[#fdfaf3]/90 backdrop-blur-md border-b border-[#e6d5b8] flex items-center justify-between shadow-sm">
        <button
          onClick={() => setActivePainterTarget(null)}
          className="text-stone-500 hover:text-[#8b6b4a] font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <i className="fas fa-arrow-left shrink-0"></i> 返回画板
        </button>
        <div className="flex gap-2">
          {painterSketched.includes(data.id) && (
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full whitespace-nowrap font-bold border border-emerald-200">已绘就</span>
          )}
        </div>
      </div>

      {painterModalType === 'bio' ? (
        // ================= 生平品读 =================
        <div className="flex-1 flex flex-col md:flex-row gap-8 mt-4 items-stretch">
          <div className="md:w-2/5 flex flex-col gap-4">
            {/* 使用新增的 bioImages 数组直接渲染图片 */}
            {data.bioImages.map((src, idx) => (
              <img 
                key={idx}
                src={src} 
                alt={`${data.name}照片${idx+1}`}
                className={`w-full flex-1 object-cover rounded-lg border-4 border-white shadow-md min-h-[160px] ${data.imagePos[idx]}`}
                onError={(e) => (e.target as HTMLImageElement).style.display='none'}
              />
            ))}
          </div>
          
          <div className="md:w-3/5 flex flex-col">
            <h3 className="text-2xl font-black text-[#3e3a39] mb-4 border-b border-[#8b6b4a]/30 pb-2">
              {data.bioTitle}
            </h3>
            <div className="text-stone-700 leading-loose text-justify text-sm space-y-4">
              {data.bioText.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            
            <div className="mt-8 flex justify-center gap-4 pb-8 mt-auto pt-4">
              <button
                onClick={handleBioRead}
                className="px-8 py-3 bg-white border-2 border-[#8b6b4a] rounded-full text-[#8b6b4a] font-bold hover:bg-[#8b6b4a] hover:text-white transition-all shadow-md flex items-center gap-2 group whitespace-nowrap"
              >
                已品读，为她画像
                <i className="fas fa-paint-brush group-hover:animate-bounce"></i>
              </button>
            </div>
          </div>
        </div>
      ) : (
        // ================= 画像涂抹 =================
        <div className="flex-1 flex flex-col items-center max-w-lg mx-auto w-full mt-2 relative">
           <div className="text-center mb-4">
             <h3 className="text-xl font-bold text-[#3e3a39]">为 {data.name} 拂去岁月之尘</h3>
             <p className="text-sm text-stone-500 mt-1">按住鼠标或手指在画板上涂抹，绘制肖像</p>
           </div>
           
           {/* 画布容器 */}
           <div className="relative w-full aspect-[3/4] bg-white border-[10px] border-[#e6d5b8] shadow-xl rounded-sm overflow-hidden select-none cursor-crosshair touch-none">
             {/* 底层真实图片 */}
             <img 
               src={data.sketchImage} 
               className="absolute inset-0 w-full h-full object-cover pointer-events-none"
               alt="肖像"
               onError={(e) => {
                  (e.target as HTMLImageElement).style.display='none';
                  // 如果找不到专属图片，用通用图暂代
                  (e.target as HTMLImageElement).src = data.image;
                  (e.target as HTMLImageElement).style.display='block';
               }}
             />
             {/* 顶层涂抹画布 */}
             <canvas
               ref={sketchCanvasRef}
               className="absolute inset-0 w-full h-full z-10 touch-none"
               onMouseDown={(e) => { setIsBrushing(true); handleScratch(e); }}
               onMouseMove={handleScratch}
               onMouseUp={() => setIsBrushing(false)}
               onMouseLeave={() => setIsBrushing(false)}
               onTouchStart={(e) => { setIsBrushing(true); handleScratch(e); }}
               onTouchMove={handleScratch}
               onTouchEnd={() => setIsBrushing(false)}
             />
           </div>
        </div>
      )}
    </div>
  );
};


// ================= 苏大志愿者：渲染 =================
const renderVolunteerMain = () => {
  const allCompleted = volunteerCompleted.length === 3;
  const isACompleted = volunteerCompleted.includes('A');
  const isBCompleted = volunteerCompleted.includes('B');
  const isCCompleted = volunteerCompleted.includes('C');

  return (
    <div className="relative w-full h-full min-h-[500px] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60"></div>
      <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${IMAGE_BASE_COMMON}红楼正门全景.jpg)` }}></div>

      <div className="relative w-full max-w-2xl bg-[#F9F5E9] rounded-2xl shadow-2xl p-6 border-4 border-emerald-100"
           style={{ backgroundImage: 'url(/path/to/paper-texture.png)', backgroundBlendMode: 'overlay' }}>
        
        <div className="text-center mb-6 mt-2">
          <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm border border-emerald-100">
            <i className="fas fa-hand-holding-heart text-2xl text-emerald-600"></i>
          </div>
          <h3 className="text-xl font-black text-stone-800 tracking-wider">志愿服务 · 红楼驿站</h3>
          <div className="w-12 h-1 bg-emerald-600 mx-auto mt-2"></div>
        </div>

        <p className="text-sm text-stone-700 leading-relaxed mb-6 text-center px-4">
          红楼前游客往来，有人好奇门楣上的英文，有人想知道这里走出过怎样的女子。<br />
          作为苏大志愿者，你可以为他们讲述这里的故事。请选择一项志愿服务：
        </p>

        <div className="space-y-4 mb-6">
          <button
            onClick={() => setActiveVolunteer('A')}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all group active:scale-95 ${
              isACompleted ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-stone-200 hover:border-emerald-300'
            }`}
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0 relative border border-stone-200">
              <img src={`${IMAGE_BASE_VOLUNTEER}一对年轻情侣.jpg`} alt="门楣讲解" className="w-full h-full object-cover" onError={(e) => (e.target as HTMLImageElement).style.display='none'} />
              {isACompleted && <div className="absolute inset-0 bg-emerald-600/20 flex items-center justify-center backdrop-blur-[1px]"><i className="fas fa-check text-emerald-700 text-2xl"></i></div>}
            </div>
            <div className="flex-1 text-left">
              <h4 className={`font-black text-base flex items-center gap-2 ${isACompleted ? 'text-emerald-800' : 'text-stone-800'}`}>
                A. 门楣讲解 <i className="fas fa-archway text-xs text-stone-400"></i>
              </h4>
              <p className="text-xs text-stone-500 mt-1">为一对年轻情侣解读门楣上的英文与海淑德的故事</p>
            </div>
          </button>

          <button
            onClick={() => setActiveVolunteer('B')}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all group active:scale-95 ${
              isBCompleted ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-stone-200 hover:border-emerald-300'
            }`}
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0 relative border border-stone-200">
              <img src={`${IMAGE_BASE_VOLUNTEER}几位中学生.jpg`} alt="芳华导览" className="w-full h-full object-cover" onError={(e) => (e.target as HTMLImageElement).style.display='none'} />
              {isBCompleted && <div className="absolute inset-0 bg-emerald-600/20 flex items-center justify-center backdrop-blur-[1px]"><i className="fas fa-check text-emerald-700 text-2xl"></i></div>}
            </div>
            <div className="flex-1 text-left">
              <h4 className={`font-black text-base flex items-center gap-2 ${isBCompleted ? 'text-emerald-800' : 'text-stone-800'}`}>
                B. 芳华导览 <i className="fas fa-user-graduate text-xs text-stone-400"></i>
              </h4>
              <p className="text-xs text-stone-500 mt-1">带领几位中学生了解四位杰出校友的生平事迹</p>
            </div>
          </button>

          <button
            onClick={() => setActiveVolunteer('C')}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all group active:scale-95 ${
              isCCompleted ? 'bg-emerald-50 border-emerald-500 shadow-md' : 'bg-white border-stone-200 hover:border-emerald-300'
            }`}
          >
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-stone-100 flex-shrink-0 relative border border-stone-200">
              <img src={`${IMAGE_BASE_VOLUNTEER}一位带着女儿的母亲.jpg`} alt="传承寄语" className="w-full h-full object-cover" onError={(e) => (e.target as HTMLImageElement).style.display='none'} />
              {isCCompleted && <div className="absolute inset-0 bg-emerald-600/20 flex items-center justify-center backdrop-blur-[1px]"><i className="fas fa-check text-emerald-700 text-2xl"></i></div>}
            </div>
            <div className="flex-1 text-left">
              <h4 className={`font-black text-base flex items-center gap-2 ${isCCompleted ? 'text-emerald-800' : 'text-stone-800'}`}>
                C. 传承寄语 <i className="fas fa-envelope-open-text text-xs text-stone-400"></i>
              </h4>
              <p className="text-xs text-stone-500 mt-1">引导一位母亲和女儿写下对百年女教的感悟与祝福</p>
            </div>
          </button>
        </div>

        {allCompleted && (
          <div className="mt-4 text-center border-t border-stone-300 pt-4 animate-fade-in">
            <p className="text-[13px] text-stone-700 mb-3 font-medium leading-relaxed">
              门楣、芳华、传承——你已从三个角度，让红楼的温度传递给更多人。<br/>景海百年，因你而再次被听见。
            </p>
            <button
              onClick={() => onComplete('景海芳华·志愿之星', '一枚精致的徽章，图案为红楼轮廓与玫瑰。背面刻着：“以志愿之心，传百年芳华。”')}
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-black shadow-lg hover:bg-emerald-700 hover:-translate-y-0.5 transition-all text-sm whitespace-nowrap"
            >
              <i className="fas fa-medal mr-2"></i> 领取志愿之星徽章
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const renderVolunteerDetail = () => {
  if (!activeVolunteer) return null;
  const volData: Record<string, any> = {
    A: {
      title: '门楣讲解',
      target: '一对年轻情侣',
      image: '一对年轻情侣.jpg',
      story: `你走到一对年轻情侣身旁，他们正对着门楣上的英文轻声念着：“THE LAURA HAYGOOD MEMORIAL 1903……这是什么意思？”\n\n你微笑着上前：\n“这行英文是为了纪念一位叫海淑德的美国女士。她是最早来华办女子教育的先驱之一，1900年在上海去世。三年后，远在苏州的这所女塾以她的名字命名，以示纪念。”\n\n女孩眼睛亮起来：“原来这栋红楼背后，还有这样的故事……”`,
      feedback: '你的讲解，让百年前的故事在今日重新被听见。'
    },
    B: {
      title: '芳华导览',
      target: '几位中学生',
      image: '几位中学生.jpg',
      story: `几位中学生围过来：“姐姐/哥哥，听说这里走出过很多厉害的女性，能给我们讲讲吗？”\n\n你点点头，带他们站在红楼草坪前，缓缓道来：\n\n“这里走出过四位杰出的女性。吴贻芳，中国第一位女子大学校长，在联合国宪章上签字的女性第一人；赵寄石，中国幼教奠基人，九十岁还在观察路边婴儿的微笑；王淑贞，妇产科学奠基人，八岁立誓解救中国妇女；赵萝蕤，翻译《荒原》和《草叶集》的才女，在苦难中以音乐为伴……”\n\n学生们听得入神，一位女生轻声说：“我以后也想成为这样的人。”`,
      feedback: '你的讲述，在年轻的心中种下了种子。'
    },
    C: {
      title: '传承寄语',
      target: '一位带着女儿的母亲',
      image: '一位带着女儿的母亲.jpg',
      story: `一位母亲牵着七八岁的女儿，站在红楼前。母亲轻声说：“这所学校一百多年前就有女孩子读书了，多好啊。”\n\n你走上前，递给小女孩一张素色卡片：“小朋友，你想对一百年前在这里读书的姐姐们说些什么吗？”\n\n小女孩想了想，认真地说：“谢谢你们，让我今天也能读书。”\n\n母亲点点头，在卡片上补了一行字：“愿每一个女孩，都能自由成长。”\n\n她们把卡片交给你，请你代为留存。`,
      feedback: '你见证了一次跨越百年的对话。传承，就在这样的瞬间发生。'
    }
  };

  const data = volData[activeVolunteer];

  const handleFinishService = () => {
    if (!volunteerCompleted.includes(activeVolunteer)) {
      setVolunteerCompleted([...volunteerCompleted, activeVolunteer]);
    }
    setActiveVolunteer(null);
    setCenterFeedback(data.feedback);
    setTimeout(() => {
      setCenterFeedback('');
    }, 2000);
  };

  return (
    <div className="w-full bg-[#fdfaf3] min-h-full p-6 animate-fade-in relative flex flex-col">
      <div className="sticky top-0 z-50 -mx-6 px-6 py-3 bg-[#fdfaf3]/90 backdrop-blur-md border-b border-stone-200 flex items-center justify-between shadow-sm mb-6">
        <button
          onClick={() => setActiveVolunteer(null)}
          className="text-stone-500 hover:text-emerald-700 font-bold flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <i className="fas fa-arrow-left shrink-0"></i> 返回服务台
        </button>
      </div>

      <div className="w-full max-w-lg mx-auto bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-stone-100 flex flex-col flex-1 mb-8">
        <div className="mb-6 text-center">
          <h3 className="text-2xl font-black text-emerald-800 mb-2">{data.title}</h3>
          <p className="text-sm text-stone-500 font-medium">
            <i className="fas fa-user-friends mr-1.5"></i> 服务对象：{data.target}
          </p>
        </div>

        {/* 关键修改区：沉浸式毛玻璃图片容器，保证图片大而不被裁切 */}
        <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden mb-8 shadow-inner border border-stone-100 bg-stone-50 flex items-center justify-center group">
          {/* 背景虚化层：提取图片色彩填充留白 */}
          <div 
            className="absolute inset-0 bg-cover bg-center opacity-40 blur-xl scale-110 saturate-50" 
            style={{ backgroundImage: `url(${IMAGE_BASE_VOLUNTEER}${data.image})` }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-black/10"></div>
          
          {/* 主图层：使用 object-contain 完整展现 */}
          <img 
            src={`${IMAGE_BASE_VOLUNTEER}${data.image}`} 
            alt={data.target} 
            className="relative z-10 w-full h-full object-contain p-2 drop-shadow-md group-hover:scale-105 transition-transform duration-500" 
            onError={(e) => (e.target as HTMLImageElement).style.display='none'} 
          />
        </div>

        <div className="bg-[#F9F5E9] p-6 rounded-2xl border border-stone-200/60 shadow-inner flex-1 mb-8 overflow-y-auto custom-scrollbar">
          <div className="text-sm md:text-base text-stone-800 leading-loose whitespace-pre-line text-justify font-serif">
            {data.story}
          </div>
        </div>

        <button
          onClick={handleFinishService}
          className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-2xl font-black text-lg shadow-[0_8px_20px_rgba(5,150,105,0.3)] hover:shadow-[0_12px_25px_rgba(5,150,105,0.4)] hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-2 shrink-0"
        >
          <i className="fas fa-handshake shrink-0"></i> 完成本次服务
        </button>
      </div>
    </div>
  );
};


  // ================= 公共探索主界面 =================
  const renderPublicMain = () => (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-4 bg-stone-50 border-b border-stone-200 flex-shrink-0">
        {explorePoints.map(point => {
          const isActive = activePoint === point.id;
          const isExplored = exploredPoints.includes(point.id);
          return (
            <button
              key={point.id}
              onClick={() => handlePointClick(point.id)}
              className={`relative p-3 rounded-xl border-2 transition-all flex flex-col items-center ${
                isActive
                  ? 'bg-amber-50 border-amber-500 shadow-md'
                  : 'bg-white border-stone-200 hover:border-amber-300 hover:shadow'
              }`}
            >
              <div className="flex items-center gap-2">
                <i className={`fas ${point.icon} ${isActive ? 'text-amber-600' : 'text-stone-400'} shrink-0`}></i>
                <span className="text-sm font-black text-stone-700 whitespace-nowrap">{point.label}</span>
                {isExplored && <span className="text-xs text-amber-600 ml-1 shrink-0">✓</span>}
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex-1 overflow-y-auto p-6 bg-white/80">
        {renderPointContent()}
      </div>
    </>
  );

  const allExplored = exploredPoints.length === 4;

  return (
  <>
    <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-xl flex items-center justify-center z-[200] p-4">
      <div className="bg-[#fdf6e3] w-full max-w-3xl rounded-3xl shadow-2xl border-4 border-white overflow-hidden animate-dialog-pop flex flex-col max-h-[90vh]">
        <div className="relative h-40 bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${IMAGE_BASE_COMMON}红楼正门全景.jpg)` }}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30"></div>
          <div className="absolute bottom-3 left-5 text-white">
            <h2 className="text-2xl font-black tracking-wider drop-shadow-lg">红楼 · 景海女师旧址</h2>
          </div>
        </div>

        {mode === 'public' && (
          <div className="px-6 py-3 bg-white/90 border-b border-stone-200 italic text-stone-700 text-sm text-center flex-shrink-0">
            “东吴多才子，景海多佳人。这座红砖西楼，百年间见证了多少女子的青春与梦想……”
          </div>
        )}

        <div className="flex-1 overflow-y-auto relative p-0 m-0 custom-scrollbar" ref={mainScrollRef}>
          {mode === 'public' && renderPublicMain()}
          {mode === 'confucian' && renderConfucianMain()}
          {mode === 'talented' && renderTalentedMain()}
          {mode === 'pioneer' && (
            activePioneer ? renderPioneerDetail() : renderPioneerMain()
          )}
          {mode === 'poet' && (
            activePoet ? renderPoetModal() : renderPoetMain()
          )}
          {mode === 'painter' && (
            activePainterTarget ? renderPainterModal() : renderPainterMain()
          )}
          {mode === 'volunteer' && (
            activeVolunteer ? renderVolunteerDetail() : renderVolunteerMain()
          )}
        </div>

        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between flex-shrink-0">
          {mode === 'public' ? (
            <>
              <div className="text-sm text-stone-600 whitespace-nowrap">
                探索进度：{exploredPoints.length} / 4
              </div>
              {allExplored ? (
                isConfucian ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setMode('confucian');
                      }}
                      className="px-6 py-2 bg-amber-700 text-white rounded-xl font-black shadow-md hover:bg-amber-800 active:scale-95 transition-all whitespace-nowrap"
                    >
                      进入「景海女杰」
                    </button>
                    <button onClick={onCancel} className="px-6 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap">暂罢</button>
                  </div>
                ) : isTalented ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setMode('talented');
                      }}
                      className="px-6 py-2 bg-[#8B3A3A] text-white rounded-xl font-black shadow-md hover:bg-[#6b2c2c] active:scale-95 transition-all whitespace-nowrap"
                    >
                      进入「寻芳问墨」
                    </button>
                    <button onClick={onCancel} className="px-6 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap">暂罢</button>
                  </div>
                ) : isPioneer ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setMode('pioneer');
                      }}
                      className="px-6 py-2 bg-amber-700 text-white rounded-xl font-black shadow-md hover:bg-amber-800 active:scale-95 transition-all whitespace-nowrap"
                    >
                      进入「科研考察」
                    </button>
                    <button onClick={onCancel} className="px-6 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap">暂罢</button>
                  </div>
                ) : isPoet ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setMode('poet');
                      }}
                      className="px-6 py-2 bg-amber-700 text-white rounded-xl font-black shadow-md hover:bg-amber-800 active:scale-95 transition-all whitespace-nowrap"
                    >
                      进入「词心寻芳」
                    </button>
                    <button onClick={onCancel} className="px-6 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap">暂罢</button>
                  </div>
                ) : isPainter ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setMode('painter');
                      }}
                      className="px-6 py-2 bg-emerald-700 text-white rounded-xl font-black shadow-md hover:bg-emerald-800 active:scale-95 transition-all whitespace-nowrap"
                    >
                      进入「执笔绘芳华」
                    </button>
                    <button onClick={onCancel} className="px-6 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap">暂罢</button>
                  </div>
                ) : isVolunteer ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setMode('volunteer');
                      }}
                      className="px-6 py-2 bg-[#F9F5E9] text-[#8B3A3A] border-2 border-[#8B3A3A] rounded-xl font-black shadow-md hover:bg-[#8B3A3A] hover:text-white active:scale-95 transition-all whitespace-nowrap flex items-center gap-2"
                    >
                      <i className="fas fa-heart"></i> 志愿服务
                    </button>
                    <button onClick={onCancel} className="px-6 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap">暂罢</button>
                  </div>
                ) : (
                  <button
                    onClick={onCancel}
                    className="px-6 py-2 bg-amber-700 text-white rounded-xl font-black shadow-md hover:bg-amber-800 active:scale-95 transition-all whitespace-nowrap"
                  >
                    完成公共探索
                  </button>
                )
              ) : (
                <button
                  onClick={onCancel}
                  className="px-6 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap"
                >
                  关闭
                </button>
              )}
            </>
          ) : (
            <div className="w-full flex justify-between items-center">
              <div className="text-sm text-stone-600 whitespace-nowrap">
                {mode === 'confucian' && `品读进度：${femaleRead.length} / 4`}
                {mode === 'talented' && `墨痕进度：${talentedRead.length} / 4`}
                {mode === 'pioneer' && `研究方向：${pioneerRead.length} / 2`}
                {mode === 'poet' && `吟咏进度：${poetChanted.length} / 4`}
                {mode === 'painter' && `画像进度：${painterSketched.length} / 4`}
                {mode === 'volunteer' && `服务进度：${volunteerCompleted.length} / 3`}
              </div>
              <div className="flex gap-3">
                {(activePioneer || activePoet || activePainterTarget || activeVolunteer) && (
                  <button
                    onClick={() => { setActivePioneer(null); setActivePoet(null); setActivePainterTarget(null); setActiveVolunteer(null); }}
                    className="px-4 py-2 bg-stone-200 text-stone-700 rounded-xl font-black hover:bg-stone-300 transition-all mr-2 whitespace-nowrap"
                  >
                    ← 返回目录
                  </button>
                )}
                {(!activePioneer && !activePoet && !activePainterTarget && !activeVolunteer) && (
                  <button
                    onClick={() => setMode('public')}
                    className="px-4 py-2 bg-stone-200 text-stone-700 rounded-xl font-black hover:bg-stone-300 transition-all whitespace-nowrap"
                  >
                    ← 返回公共探索
                  </button>
                )}
                <button
                  onClick={onCancel}
                  className="px-4 py-2 bg-stone-300 text-stone-700 rounded-xl font-black hover:bg-stone-400 transition-all whitespace-nowrap"
                >
                  关闭
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>

    {/* 将详情提取出来单独渲染，保持与主流程的解耦和独立层级 */}
    {showTalentedDetail && renderTalentedFemaleDetail()}
    {activeFemale && mode === 'confucian' && renderConfucianFemaleDetail()}

    {centerFeedback && (
      <div className="fixed inset-0 z-[400] flex items-center justify-center pointer-events-none">
        <div className="absolute inset-0 bg-black/30 pointer-events-auto" onClick={() => setCenterFeedback('')}></div>
        <div className="relative bg-white border-2 border-[#8B3A3A] rounded-lg px-8 py-5 shadow-2xl max-w-sm text-center animate-fade-in pointer-events-auto">
          <p className="text-base font-bold text-[#8B3A3A] leading-relaxed">{centerFeedback}</p>
        </div>
      </div>
    )}

    <style>{`
      .custom-scrollbar::-webkit-scrollbar {
        width: 4px;
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: transparent;
        border-radius: 10px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #DCD3C0;
        border-radius: 10px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: #8B3A3A;
      }
      @keyframes fade-in { 
        from { opacity: 0; transform: translateY(10px); } 
        to { opacity: 1; transform: translateY(0); } 
      }
      .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
      
      .perspective-1000 { perspective: 1000px; }
      
      /* 清除浮动的工具类 */
      .clear-both::after {
        content: "";
        display: table;
        clear: both;
      }
    `}</style>
  </>
);
};

export default HongLouAction;
