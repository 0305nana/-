import React, { useState, useEffect, useCallback } from 'react';
import Login from './components/Login';
import RoleSelect from './components/RoleSelect';
import GameView from './components/GameView';
import Gallery from './components/Gallery';
import HUD from './components/HUD';
import CultivationDiary from './components/CultivationDiary';
import CultivationEnding from './components/CultivationEnding';
import ArtifactDetails from './components/ArtifactDetails';
// 导入我们新写的组件
import ClockTowerAction from './components/actions/ClockTowerAction'; 
import GinkgoPathAction from './components/actions/GinkgoPathAction';
import { RoleType, GameState, EraType } from './types';
import { MOCK_MESSAGES, SUDA_MARKERS } from './constants';
import { getArtifactImage } from './artifactImages';

const CULTIVATION_PER_LANDMARK = 10;
const CULTIVATION_MAX = 70;

const ROLE_REQUIRED_ARTIFACTS: Record<RoleType, string[]> = {
  [RoleType.CONFUCIAN]: [
    '竹简书签',
    '登科名录（附名页）',
    '景海芳华录',
    '东吴门印记',
    '钟声记忆',
    '银杏书笺',
    '精正楼明信片',
  ],
  [RoleType.TALENTED]: [
    '半阕词笺',
    '文脉流长·品字笺',
    '红楼墨痕册',
    '东吴门印记',
    '钟声记忆',
    '银杏书笺',
    '精正楼明信片',
  ],
  [RoleType.VOLUNTEER]: [
    '志愿者徽章',
    '志愿讲解证（文星阁）',
    '景海芳华·志愿之星',
    '东吴门印记',
    '钟声记忆',
    '银杏书笺',
    '精正楼明信片',
  ],
  [RoleType.PIONEER]: [
    '科研笔记：建筑物理',
    '文星阁考察笔记',
    '景海女师科学遗产研究文集',
    '东吴门印记',
    '钟声记忆',
    '精正楼明信片',
  ],
  [RoleType.POET]: [
    '初秋绝句',
    '清诗补全笺',
    '景海诗叶集·品读卷',
    '东吴门印记',
    '钟声记忆',
    '银杏书笺',
    '精正楼明信片',
  ],
  [RoleType.PAINTER]: [
    '北校门水墨速写',
    '手绘方塔图',
    '才女手绘肖像',
    '东吴门印记',
    '钟声记忆',
    '银杏书笺',
    '精正楼明信片',
  ],
};

const ARTIFACT_ALIASES: Record<string, string[]> = {
  钟声记忆: ['钟声记忆', '钟声记忆书签'],
};

const LANDMARK_IDS = new Set([
  'north-gate',
  'wenxin-pavilion',
  'old-gate',
  'bell-tower',
  'jingzheng-hall',
  'red-building',
  'ginkgo-path',
]);

const ITEM_TO_LANDMARK: Record<string, string> = {
  // north-gate
  '竹简书签': 'north-gate',
  '半阕词笺': 'north-gate',
  '科研笔记：建筑物理': 'north-gate',
  '初秋绝句': 'north-gate',
  '志愿者徽章': 'north-gate',
  '北校门水墨速写': 'north-gate',

  // ginkgo-path
  '银杏书笺': 'ginkgo-path',

  // bell-tower
  '钟声记忆': 'bell-tower',

  // jingzheng-hall
  '精正楼明信片': 'jingzheng-hall',

  // wenxin-pavilion
  '登科名录（附名页）': 'wenxin-pavilion',
  '清诗补全笺': 'wenxin-pavilion',
  '手绘方塔图': 'wenxin-pavilion',
  '文星墨卷': 'wenxin-pavilion',
  '文脉流长·品字笺': 'wenxin-pavilion',
  '文星阁考察笔记': 'wenxin-pavilion',
  '志愿讲解证（文星阁）': 'wenxin-pavilion',
  '文明引导记录': 'wenxin-pavilion',
  '环保小卫士徽章': 'wenxin-pavilion',

  // old-gate
  '东吴门印记': 'old-gate',

  // red-building
  '景海芳华录': 'red-building',
  '红楼墨痕册': 'red-building',
  '景海女师科学遗产研究文集': 'red-building',
  '景海诗叶集·品读卷': 'red-building',
  '才女手绘肖像': 'red-building',
  '景海芳华·志愿之星': 'red-building',
  '红楼探索笔记': 'red-building',
};

const normalizeCompletedLandmarks = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  const ids = value.filter((v): v is string => typeof v === 'string');
  return ids.filter((id, idx) => LANDMARK_IDS.has(id) && ids.indexOf(id) === idx);
};

const inferCompletedLandmarksFromInventory = (inventory: unknown): string[] => {
  if (!Array.isArray(inventory)) return [];
  const completed = new Set<string>();
  for (const entry of inventory) {
    if (typeof entry !== 'string') continue;
    const markerId = ITEM_TO_LANDMARK[entry];
    if (markerId) completed.add(markerId);
  }
  return [...completed];
};

const cultivationFromCompleted = (completedLandmarks: string[]) =>
  Math.min(completedLandmarks.length * CULTIVATION_PER_LANDMARK, CULTIVATION_MAX);

const hasArtifact = (inventory: string[], requiredArtifact: string): boolean => {
  const candidates = ARTIFACT_ALIASES[requiredArtifact] || [requiredArtifact];
  return candidates.some((artifact) => inventory.includes(artifact));
};

const getArtifactProgress = (inventory: string[], role: RoleType | null) => {
  if (!role) {
    return { requiredCount: 0, collectedCount: 0 };
  }

  const requiredArtifacts = ROLE_REQUIRED_ARTIFACTS[role];
  const collectedCount = requiredArtifacts.filter((artifact) => hasArtifact(inventory, artifact)).length;
  return { requiredCount: requiredArtifacts.length, collectedCount };
};

const getCurrentTaskByMarkerId = (markerId: string) => {
  const marker = SUDA_MARKERS.find((m) => m.id === markerId);
  return marker ? `当前站点：${marker.name}` : '探索校园，体悟百年文脉';
};

interface DiaryUnlockHint {
  landmark: string;
  interaction: string;
}

const ARTIFACT_UNLOCK_HINTS: Record<string, DiaryUnlockHint> = {
  // 北大门
  '竹简书签': { landmark: '北大门', interaction: '礼门初叩' },
  '半阕词笺': { landmark: '北大门', interaction: '半阕开篇' },
  '科研笔记：建筑物理': { landmark: '北大门', interaction: '建筑测记' },
  '初秋绝句': { landmark: '北大门', interaction: '初秋落句' },
  '志愿者徽章': { landmark: '北大门', interaction: '微笑迎新' },
  '北校门水墨速写': { landmark: '北大门', interaction: '水墨起稿' },

  // 文星阁（方塔）
  '登科名录（附名页）': { landmark: '文星阁（方塔）', interaction: '文脉登阁' },
  '文脉流长·品字笺': { landmark: '文星阁（方塔）', interaction: '品字问墨' },
  '文星阁考察笔记': { landmark: '文星阁（方塔）', interaction: '方塔测绘' },
  '清诗补全笺': { landmark: '文星阁（方塔）', interaction: '清诗补全' },
  '志愿讲解证（文星阁）': { landmark: '文星阁（方塔）', interaction: '志愿讲解' },
  '手绘方塔图': { landmark: '文星阁（方塔）', interaction: '方塔定形' },

  // 红楼
  '景海芳华录': { landmark: '红楼', interaction: '景海女杰' },
  '红楼墨痕册': { landmark: '红楼', interaction: '寻芳问墨' },
  '景海女师科学遗产研究文集': { landmark: '红楼', interaction: '科学遗产' },
  '景海诗叶集·品读卷': { landmark: '红楼', interaction: '词心寻芳' },
  '景海芳华·志愿之星': { landmark: '红楼', interaction: '芳华守护' },
  '才女手绘肖像': { landmark: '红楼', interaction: '人物点睛' },

  // 公共地标
  '东吴门印记': { landmark: '东吴老校门', interaction: '校训拼合' },
  '钟声记忆': { landmark: '钟楼', interaction: '钟声记忆' },
  '银杏书笺': { landmark: '银杏路', interaction: '银杏拾光' },
  '精正楼明信片': { landmark: '精正楼', interaction: '孙堂纪事' },
};

const getMissingDiaryRequirements = (inventory: string[], role: RoleType | null) => {
  if (!role) return [];
  const requiredArtifacts = ROLE_REQUIRED_ARTIFACTS[role];
  return requiredArtifacts
    .filter((artifact) => !hasArtifact(inventory, artifact))
    .map((artifact) => ({
      artifact,
      hint: ARTIFACT_UNLOCK_HINTS[artifact] || { landmark: '未知地标', interaction: '对应互动' },
    }));
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('suda_game_state_v4');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const inventory = Array.isArray(parsed.inventory)
          ? parsed.inventory
              .filter((v: unknown): v is string => typeof v === 'string')
              .filter((item: string) => item !== 'motto-master')
          : [];
        const completedFromSave = normalizeCompletedLandmarks(parsed.completedLandmarks);
        const completedLandmarks =
          completedFromSave.length > 0 ? completedFromSave : inferCompletedLandmarksFromInventory(inventory);
        return {
            ...parsed,
            isLoggedIn: parsed.isLoggedIn || false,
            inventory,
            messages: parsed.messages || MOCK_MESSAGES,
            currentEra: parsed.currentEra || EraType.ERA_MODERN,
            currentTask: parsed.currentTask || '前往北校门开启修行',
            completedLandmarks,
            integrityPoints: cultivationFromCompleted(completedLandmarks),
            hasReviewedDiary: Boolean(parsed.hasReviewedDiary),
        } as GameState;
      } catch (e) {
        console.error("Failed to parse game state", e);
      }
    }
    return {
      isLoggedIn: false,
      role: null,
      nickname: '东吴探索者',
      integrityPoints: 0,
      eruditionPoints: 0,
      visitedMarkers: [],
      completedLandmarks: [],
      activeMarkerId: null,
      showDialog: false,
      showGallery: false,
      unlockedFragments: [],
      inventory: [],
      currentEra: EraType.ERA_MODERN,
      currentTask: '前往北校门开启修行',
      messages: MOCK_MESSAGES,
      hasReviewedDiary: false,
    };
  });

  // 控制直达特殊地标的显示状态
  const [showGinkgo, setShowGinkgo] = useState(false);
  const [showClockTower, setShowClockTower] = useState(false); 
  const [showDiary, setShowDiary] = useState(false);
  const [showCultivationEnding, setShowCultivationEnding] = useState(false);
  const [showArtifactDetails, setShowArtifactDetails] = useState(false);
  const [activeArtifact, setActiveArtifact] = useState<string | null>(null);
  
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [feedback, setFeedback] = useState<{item: string, msg: string, isDuplicate?: boolean, isSystem?: boolean} | null>(null);

  const { requiredCount, collectedCount } = getArtifactProgress(gameState.inventory, gameState.role);
  const diaryProgressText = `${collectedCount}/${requiredCount} 法宝`;
  const isDiaryUnlocked =
    !!gameState.role &&
    gameState.integrityPoints >= CULTIVATION_MAX &&
    requiredCount > 0 &&
    collectedCount === requiredCount;
  const endCultivationUnlocked = isDiaryUnlocked && gameState.hasReviewedDiary;
  const feedbackItemImage = feedback ? getArtifactImage(feedback.item) : null;

  useEffect(() => {
    if (gameState.isLoggedIn) {
      localStorage.setItem('suda_game_state_v4', JSON.stringify(gameState));
    }
  }, [gameState]);

  const handleLoginSuccess = (nickname: string) => {
    setGameState((prev: GameState) => ({ 
      ...prev, 
      nickname,
      isLoggedIn: true 
    }));
  };

  const handleRoleSelect = (role: RoleType) => {
    setGameState((prev: GameState) => ({
      ...prev,
      role
    }));
  };

  const handleLogout = () => {
    localStorage.removeItem('suda_game_state_v4');
    setShowExitConfirm(false);
    setShowDiary(false);
    setShowCultivationEnding(false);
    setShowArtifactDetails(false);
    setActiveArtifact(null);
    setGameState({
      isLoggedIn: false,
      role: null,
      nickname: '东吴探索者',
      integrityPoints: 0,
      eruditionPoints: 0,
      visitedMarkers: [],
      completedLandmarks: [],
      activeMarkerId: null,
      showDialog: false,
      showGallery: false,
      unlockedFragments: [],
      inventory: [],
      currentEra: EraType.ERA_MODERN,
      currentTask: '前往北校门开启修行',
      messages: MOCK_MESSAGES,
      hasReviewedDiary: false,
    });
  };

  const handleUpdateStats = useCallback((points: { integrity?: number; erudition?: number }, fragmentId?: string) => {
    setGameState((prev: GameState) => ({
      ...prev,
      integrityPoints: Math.min(
        Math.max(0, prev.integrityPoints + (points.integrity || 0)),
        CULTIVATION_MAX
      ),
      eruditionPoints: prev.eruditionPoints + (points.erudition || 0),
      unlockedFragments: fragmentId && !prev.unlockedFragments.includes(fragmentId) 
        ? [...prev.unlockedFragments, fragmentId] 
        : prev.unlockedFragments
    }));
  }, []);

  const handleVisitMarker = useCallback((markerId: string) => {
    // 【关键修复】恢复直接拦截逻辑：点击这俩地标不走对话框，直接弹出界面
    if (markerId === 'ginkgo-path') {
      setGameState(prev => ({
        ...prev,
        activeMarkerId: 'ginkgo-path',
        currentTask: getCurrentTaskByMarkerId('ginkgo-path'),
      }));
      setShowGinkgo(true);
      return;
    }

    // 其他地标走普通NPC对话框流程
    setGameState((prev: GameState) => {
      const shouldUpdateVisited = markerId !== 'north-gate';
      return {
        ...prev,
        activeMarkerId: markerId,
        showDialog: true,
        currentTask: getCurrentTaskByMarkerId(markerId),
        visitedMarkers: (shouldUpdateVisited && !prev.visitedMarkers.includes(markerId))
          ? [...prev.visitedMarkers, markerId] 
          : prev.visitedMarkers
      };
    });
  }, []);

  const handlePublicComplete = useCallback((item: string, msg: string) => {
    let isDuplicate = false;

    setGameState(prev => {
      isDuplicate = prev.inventory.includes(item);
      const markerId = prev.activeMarkerId;

      let nextVisitedMarkers = prev.visitedMarkers;
      if (markerId && !prev.visitedMarkers.includes(markerId)) {
        nextVisitedMarkers = [...prev.visitedMarkers, markerId];
      }

      let nextCompletedLandmarks = prev.completedLandmarks;
      if (markerId && LANDMARK_IDS.has(markerId) && !prev.completedLandmarks.includes(markerId)) {
        nextCompletedLandmarks = [...prev.completedLandmarks, markerId];
      }

      return {
        ...prev,
        inventory: isDuplicate ? prev.inventory : [...prev.inventory, item],
        visitedMarkers: nextVisitedMarkers,
        completedLandmarks: nextCompletedLandmarks,
        integrityPoints: cultivationFromCompleted(nextCompletedLandmarks),
        currentTask: markerId ? getCurrentTaskByMarkerId(markerId) : prev.currentTask,
      };
    });

    setFeedback({
      item,
      msg: isDuplicate ? '阁下此前已获得该道具，修行贵在精诚，不可贪多。' : msg,
      isDuplicate,
    });

    setTimeout(() => setFeedback(null), 5000);
  }, []);

  const handleDiaryClick = useCallback(() => {
    if (isDiaryUnlocked) {
      setShowDiary(true);
      return;
    }

    const cultivationGap = Math.max(0, CULTIVATION_MAX - gameState.integrityPoints);
    const missingRequirements = getMissingDiaryRequirements(gameState.inventory, gameState.role);
    const missingRequirementText = missingRequirements
      .map(({ artifact, hint }, idx) => `${idx + 1}. ${hint.landmark}「${hint.interaction}」（缺少「${artifact}」）`)
      .join('\n');

    const detailText = missingRequirements.length > 0
      ? `还需完成以下互动：\n${missingRequirementText}`
      : `还需补齐当前角色法宝（当前 ${diaryProgressText}）。`;

    setFeedback({
      item: '修行日记',
      msg: `尚未解锁修行日记。\n修为进度：${gameState.integrityPoints}/70${cultivationGap > 0 ? `（还差 ${cultivationGap}）` : ''}。\n${detailText}`,
      isDuplicate: true,
      isSystem: true,
    });
    setTimeout(() => setFeedback(null), 5000);
  }, [diaryProgressText, gameState.integrityPoints, gameState.inventory, gameState.role, isDiaryUnlocked]);

  const handleDiaryReadComplete = useCallback(() => {
    setGameState((prev: GameState) => (
      prev.hasReviewedDiary ? prev : { ...prev, hasReviewedDiary: true }
    ));
  }, []);

  const handleSpecialComplete = (item: string, msg: string) => {
    const isAlreadyOwned = gameState.inventory.includes(item);
    
    // 自动补发属性和碎片
    if (!isAlreadyOwned) {
      if (item === '银杏书笺') {
        handleUpdateStats({ erudition: 15 }, 'ginkgo-collector');
      } else if (item === '钟声记忆') {
        handleUpdateStats({ integrity: 0 }, 'motto-master');
      }
    }
    
    setGameState(prev => {
      let newVisitedMarkers = prev.visitedMarkers;
      const markerId = prev.activeMarkerId;
      if (markerId && !prev.visitedMarkers.includes(markerId)) {
        newVisitedMarkers = [...prev.visitedMarkers, markerId];
      }

      let nextCompletedLandmarks = prev.completedLandmarks;
      if (markerId && LANDMARK_IDS.has(markerId) && !prev.completedLandmarks.includes(markerId)) {
        nextCompletedLandmarks = [...prev.completedLandmarks, markerId];
      }

      return {
        ...prev,
        inventory: isAlreadyOwned ? prev.inventory : [...prev.inventory, item],
        showDialog: false,
        activeMarkerId: null,
        visitedMarkers: newVisitedMarkers,
        completedLandmarks: nextCompletedLandmarks,
        integrityPoints: cultivationFromCompleted(nextCompletedLandmarks),
        currentTask: markerId ? getCurrentTaskByMarkerId(markerId) : prev.currentTask
      };
    });

    setFeedback({ 
      item, 
      msg: isAlreadyOwned ? "阁下此前已获得该道具，修行贵在精诚，不可贪多。" : msg,
      isDuplicate: isAlreadyOwned
    });

    setTimeout(() => setFeedback(null), 5000);
  };

  const handleOpenArtifactDetails = useCallback((item?: string) => {
    setActiveArtifact(item || null);
    setShowArtifactDetails(true);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setGameState((prev: GameState) => ({ ...prev, showDialog: false, activeMarkerId: null }));
  }, []);

  const handleLaunchStandaloneAction = useCallback((markerId: string) => {
    if (markerId !== 'bell-tower') return;

    setGameState((prev: GameState) => ({
      ...prev,
      showDialog: false,
    }));
    setShowClockTower(true);
  }, []);

  if (!gameState.isLoggedIn) {
    return <Login onLogin={handleLoginSuccess} />;
  }

  if (gameState.isLoggedIn && !gameState.role) {
    return <RoleSelect onSelect={handleRoleSelect} />;
  }

  return (
    <div className="relative w-full h-screen flex bg-[#f5efe0] overflow-hidden">
      <aside className="w-64 h-full bg-[#fdf6e3] border-r-2 border-red-800/20 shadow-2xl z-50 flex flex-col p-6 overflow-y-auto custom-scrollbar">
        <HUD.Left 
          gameState={gameState} 
          onAvatarClick={() => setGameState((p: GameState) => ({ ...p, showGallery: true }))}
          onExitRequest={() => setShowExitConfirm(true)}
          onArtifactClick={handleOpenArtifactDetails}
        />
      </aside>

      <main className="flex-1 h-full relative p-4 md:p-8 flex items-center justify-center">
        <div className="w-full h-full max-w-5xl bg-white rounded-[2rem] shadow-2xl border-4 border-white overflow-hidden relative">
            <div className="absolute inset-0 border-[12px] border-red-800/5 pointer-events-none z-10 rounded-[1.5rem]"></div>
            <GameView 
                gameState={gameState} 
                onVisit={handleVisitMarker} 
                onCloseDialog={handleCloseDialog}
                onLaunchStandaloneAction={handleLaunchStandaloneAction}
                onUpdateStats={handleUpdateStats}
                onSpecialComplete={handleSpecialComplete}
                onPublicComplete={handlePublicComplete}
            />
        </div>
      </main>

      <aside className="w-64 h-full bg-[#fdf6e3] border-l-2 border-red-800/20 shadow-2xl z-50 flex flex-col p-6 overflow-y-auto custom-scrollbar">
        <HUD.Right 
            gameState={gameState} 
            onEraChange={(era: EraType) => setGameState((p: GameState) => ({ ...p, currentEra: era }))}
            onDiaryClick={handleDiaryClick}
            onEndCultivationClick={() => setShowCultivationEnding(true)}
            diaryUnlocked={isDiaryUnlocked}
            endCultivationUnlocked={endCultivationUnlocked}
            diaryProgressText={diaryProgressText}
        />
      </aside>

      {/* 道具获得通知 */}
      {feedback && (
        <div className="fixed top-12 left-1/2 -translate-x-1/2 z-[300] bg-white border-2 border-amber-400 p-6 rounded-3xl shadow-2xl flex items-center gap-6 animate-bounce-in">
          <div className={`w-16 h-16 ${feedback.isDuplicate ? 'bg-gray-100 text-gray-400 border-gray-200' : 'bg-amber-50 text-amber-600 border-amber-200'} rounded-2xl flex items-center justify-center border overflow-hidden`}>
            {feedbackItemImage ? (
              <img
                src={feedbackItemImage}
                alt={feedback.item}
                className={`w-full h-full object-cover ${feedback.isDuplicate ? 'grayscale opacity-70' : ''}`}
              />
            ) : (
              <i className={`fas ${feedback.isSystem ? 'fa-book' : feedback.isDuplicate ? 'fa-info-circle' : 'fa-gift'} text-3xl`}></i>
            )}
          </div>
          <div>
            <h4 className="text-red-950 font-black">
              {feedback.isSystem ? '系统提示' : feedback.isDuplicate ? '提示：已获得该道具' : `获得道具：${feedback.item}`}
            </h4>
            <p className="text-xs text-gray-500 max-w-md mt-1 whitespace-pre-line">{feedback.msg}</p>
          </div>
        </div>
      )}

      {showArtifactDetails && (
        <ArtifactDetails
          inventory={gameState.inventory}
          initialItem={activeArtifact}
          onClose={() => {
            setShowArtifactDetails(false);
            setActiveArtifact(null);
          }}
        />
      )}

      {gameState.showGallery && <Gallery unlockedIds={gameState.unlockedFragments} onClose={() => setGameState((p: GameState) => ({ ...p, showGallery: false }))} />}
      {showDiary && gameState.role && (
        <CultivationDiary
          role={gameState.role}
          nickname={gameState.nickname}
          onReadComplete={handleDiaryReadComplete}
          onClose={() => setShowDiary(false)}
        />
      )}
      {showCultivationEnding && (
        <CultivationEnding onClose={() => setShowCultivationEnding(false)} />
      )}
      
      {/* 银杏路收集游戏界面 */}
      {showGinkgo && (
        <GinkgoPathAction 
          onComplete={(item, msg) => {
            handleSpecialComplete(item, msg);
            setShowGinkgo(false); // 完成后关闭界面
          }} 
          onCancel={() => {
            setShowGinkgo(false);
            setGameState(prev => ({ ...prev, activeMarkerId: null }));
          }} 
        />
      )}

      {/* 钟楼探索界面 */}
      {showClockTower && (
        <ClockTowerAction
          role={gameState.role!}
          onComplete={(item, msg) => {
            handleSpecialComplete(item, msg);
            setShowClockTower(false); // 完成后关闭界面
          }}
          onPublicComplete={(item, msg) => {
            handleSpecialComplete(item, msg);
            setShowClockTower(false);
          }}
          onCancel={() => {
            setShowClockTower(false);
            setGameState(prev => ({ ...prev, activeMarkerId: null }));
          }}
          userNickname={gameState.nickname}
        />
      )}

      {/* 退出确认弹窗 */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-6 bg-red-950/70 backdrop-blur-2xl animate-fade-in">
          <div className="bg-[#fdf6e3] w-full max-w-sm rounded-[3.5rem] p-10 shadow-[0_50px_100px_rgba(0,0,0,0.7)] border-4 border-white relative overflow-hidden animate-dialog-pop text-center">
            <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-red-900 via-red-700 to-red-900"></div>
            <div className="relative w-28 h-28 mx-auto mb-8 mt-2">
              <div className="absolute inset-0 bg-red-800/10 rounded-full animate-pulse scale-125 blur-2xl"></div>
              <div className="relative w-full h-full bg-white rounded-full p-2.5 shadow-2xl border-4 border-red-800/10 flex items-center justify-center">
                <img 
                  src="picture/others/校徽.png" 
                  alt="苏州大学校徽" 
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://api.dicebear.com/7.x/initials/svg?seed=SUDA";
                  }}
                />
              </div>
            </div>
            <h3 className="text-2xl font-black text-red-950 mb-3 tracking-tight">暂别苏大校园？</h3>
            <div className="flex items-center justify-center gap-3 mb-8 opacity-40">
              <span className="h-px w-8 bg-red-800"></span>
              <span className="text-[10px] text-red-800 font-black tracking-widest uppercase">Departure Confirmation</span>
              <span className="h-px w-8 bg-red-800"></span>
            </div>
            <p className="text-base text-red-900/70 leading-relaxed mb-10 font-medium italic">
              “修行未竟，此刻若即刻离开，<br/>
              当前的<span className="text-red-800 font-black border-b-2 border-red-800/20">正气修为</span>与<span className="text-red-800 font-black border-b-2 border-red-800/20">法宝道具</span>将随风而散。<br/>
              确定要结束本次探索吗？”
            </p>
            <div className="flex flex-col gap-4">
              <button 
                onClick={handleLogout}
                className="w-full py-5 bg-red-800 text-white rounded-2xl font-black text-lg shadow-[0_15px_35px_rgba(153,27,27,0.4)] hover:bg-red-900 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <i className="fas fa-check-circle text-amber-400"></i>
                确定退出
              </button>
              <button 
                onClick={() => setShowExitConfirm(false)}
                className="w-full py-5 bg-white/60 text-red-950 rounded-2xl font-black text-lg border-2 border-red-800/5 hover:bg-white hover:border-red-800/20 transition-all active:scale-95 shadow-sm"
              >
                继续修行
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #CFC5B4; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #8B3A3A; }

        @keyframes bounce-in {
          0% { transform: translate(-50%, -100%) scale(0.8); opacity: 0; }
          70% { transform: translate(-50%, 0) scale(1.05); opacity: 1; }
          100% { transform: translate(-50%, 0) scale(1); opacity: 1; }
        }
        .animate-bounce-in { animation: bounce-in 0.6s cubic-bezier(0.17, 0.67, 0.83, 0.67) forwards; }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        @keyframes dialog-pop {
          from { opacity: 0; transform: scale(0.8) translateY(50px); filter: blur(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
        }
        .animate-dialog-pop { animation: dialog-pop 0.5s cubic-bezier(0.19, 1, 0.22, 1) forwards; }
      `}</style>
    </div>
  );
};

export default App;
