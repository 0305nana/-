import React from 'react';
import { RoleType } from '../types';
import NorthGateAction from './actions/NorthGateAction';
import WenxinPavilionAction from './actions/WenxinPavilionAction';
import HongLouAction from './actions/HongLouAction';
import DongWuMenAction from './actions/DongWuMenAction'; 
import ClockTowerAction from './actions/ClockTowerAction';
import GinkgoPathAction from './actions/GinkgoPathAction';
// 👇 1. 引入新做好的精正楼组件
import JingzhengHallAction from './actions/JingzhengHallAction';

export interface ActionProps {
  role: RoleType;
  onComplete: (item: string, feedback: string) => void;
  onPublicComplete: (item: string, feedback: string) => void;
  onCancel: () => void;
  nickname?: string;
}

const SpecialAction: React.FC<ActionProps & { markerId: string }> = ({ 
  markerId, 
  role, 
  onComplete, 
  onPublicComplete,
  onCancel, 
  nickname 
}) => {
  console.log('Current Marker ID triggered:', markerId);

  switch (markerId) {
    // 北大门（入口）的特殊互动
    case 'north-gate':
      return <NorthGateAction role={role} onComplete={onComplete} onCancel={onCancel} />;
    
    // 东吴老校门（东吴门）的专属公共剧情
    case 'old-gate':
      return (
        <DongWuMenAction
          role={role}
          onComplete={onComplete}
          onPublicComplete={onPublicComplete}
          onCancel={onCancel}
          userNickname={nickname}
        />
      );
    
    // 文星阁
    case 'wenxin-pavilion':
      return (
        <WenxinPavilionAction 
          role={role} 
          onComplete={onComplete} 
          onCancel={onCancel} 
          userNickname={nickname}
        />
      );

    // 红楼
    case 'red-building':
      return (
        <HongLouAction
          role={role}
          onComplete={onComplete}
          onPublicComplete={onPublicComplete}
          onCancel={onCancel}
          userNickname={nickname}
        />
      );

    // 钟楼
    case 'bell-tower':
      return (
        <ClockTowerAction
          role={role}
          onComplete={onComplete}
          onPublicComplete={onPublicComplete}
          onCancel={onCancel}
          userNickname={nickname}
        />
      );

    // 银杏路（银杏拾光雅集）
    case 'ginkgo-path':
      return (
        <GinkgoPathAction
          role={role}
          onComplete={onComplete}
          onCancel={onCancel}
        />
      );

    // 👇 2. 新增：精正楼（孙堂纪事）
    case 'jingzheng-hall':
      return (
        <JingzhengHallAction
          role={role}
          onComplete={onComplete}
          onCancel={onCancel}
          userNickname={nickname}
        />
      );

    default:
      // 默认回退UI
      return (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200]">
          <div className="bg-white p-8 rounded-3xl text-center shadow-2xl animate-scale-in max-w-xs">
            <div className="w-16 h-16 bg-red-50 text-red-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-seedling text-2xl"></i>
            </div>
            <h3 className="font-black text-gray-900 mb-2">感悟文脉</h3>
            <p className="text-xs text-gray-500 mb-6 italic">此地宁静祥和，正适合静心体悟苏大的百年底蕴。</p>
            <button 
              onClick={() => onComplete('心流碎片', '你感到神清气爽，正气值似乎提升了。')} 
              className="w-full bg-red-800 text-white py-3 rounded-xl font-black shadow-lg active:scale-95 transition-all"
            >
              完成体悟
            </button>
          </div>
        </div>
      );
  }
};

export default SpecialAction;
