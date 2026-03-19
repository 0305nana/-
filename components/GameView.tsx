import React from 'react';
import MapView from './MapView';
import Dialog from './Dialog';
import { GameState } from '../types';
import { NARRATIVES } from '../constants';

interface GameViewProps {
  gameState: GameState;
  onVisit: (id: string) => void;
  onCloseDialog: () => void;
  onLaunchStandaloneAction: (markerId: string) => void;
  onUpdateStats: (points: { integrity?: number; erudition?: number }, fragmentId?: string) => void;
  onSpecialComplete: (item: string, feedback: string) => void;
  onPublicComplete: (item: string, feedback: string) => void;
}

const GameView: React.FC<GameViewProps> = ({
  gameState,
  onVisit,
  onCloseDialog,
  onLaunchStandaloneAction,
  onUpdateStats,
  onSpecialComplete,
  onPublicComplete,
}) => {
  const activeNarrative = gameState.activeMarkerId ? NARRATIVES[gameState.activeMarkerId] : null;

  return (
    <div className="w-full h-full relative">
      <MapView gameState={gameState} onVisit={onVisit} />

      {gameState.showDialog && activeNarrative && gameState.role && gameState.activeMarkerId && (
        <Dialog
          markerId={gameState.activeMarkerId}
          content={activeNarrative}
          role={gameState.role}
          nickname={gameState.nickname}
          onOptionClick={(points, fragmentId) => {
            onUpdateStats(points || {}, fragmentId);
            onCloseDialog();
          }}
          onLaunchStandaloneAction={onLaunchStandaloneAction}
          onSpecialComplete={onSpecialComplete}
          onPublicComplete={onPublicComplete}
          onClose={onCloseDialog}
        />
      )}
    </div>
  );
};

export default GameView;

