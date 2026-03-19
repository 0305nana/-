
export enum RoleType {
  CONFUCIAN = 'CONFUCIAN',   // 东吴儒生
  TALENTED = 'TALENTED',     // 红楼才女
  VOLUNTEER = 'VOLUNTEER',   // 苏大志愿者
  PIONEER = 'PIONEER',       // 科研先锋
  POET = 'POET',             // 文星词人
  PAINTER = 'PAINTER'        // 银杏画家
}

export enum EraType {
  ERA_1900 = '1900',
  ERA_1952 = '1952',
  ERA_MODERN = 'MODERN'
}

export interface Message {
  id: string;
  name: string;
  text: string;
  time: string;
}

export interface GameMarker {
  id: string;
  name: string;
  x: number;
  y: number;
  type: 'puzzle' | 'dialog' | 'collect';
  icon: string;
  imageUrl?: string;
  description: string;
  era?: EraType;
}

export interface GameState {
  isLoggedIn: boolean;
  role: RoleType | null;
  nickname: string;
  integrityPoints: number;
  eruditionPoints: number;
  visitedMarkers: string[];
  completedLandmarks: string[];
  activeMarkerId: string | null;
  showDialog: boolean;
  showGallery: boolean;
  unlockedFragments: string[];
  inventory: string[]; // 道具栏
  currentEra: EraType;
  currentTask: string;
  messages: Message[];
  hasReviewedDiary: boolean;
}

export interface DialogOption {
  text: string;
  points?: {
    integrity?: number;
    erudition?: number;
  };
  fragmentId?: string;
  isSpecialAction?: boolean; // 是否触发特殊互动
}

export interface DialogContent {
  title: string;
  npcName: string;
  npcImage?: string; // 新增：支持自定义 NPC 或地标头像
  text: string[] | Record<string, string[]>; // 支持全角色或分角色文本
  options?: DialogOption[] | Record<string, DialogOption[]>;
}
