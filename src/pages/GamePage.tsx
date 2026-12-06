import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { GAMES_MAP } from '../data/gamesCatalog';
import { AlgoPathGame } from '../games/algopath/AlgoPathGame';
import { CyberShieldGame } from '../games/cybershield/CyberShieldGame';
import { EcoSortGame } from '../games/ecosort/EcoSortGame';
import { FinSmartGame } from '../games/finsmart/FinSmartGame';
import { NutriBalanceGame } from '../games/nutribalance/NutriBalanceGame';
import type { GameId } from '../types/game';

export const GamePage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();

  if (!gameId || !(gameId in GAMES_MAP)) {
    return <Navigate to="/" replace />;
  }

  const typedId = gameId as GameId;

  switch (typedId) {
    case 'cybershield':
      return <CyberShieldGame />;
    case 'ecosort':
      return <EcoSortGame />;
    case 'algopath':
      return <AlgoPathGame />;
    case 'finsmart':
      return <FinSmartGame />;
    case 'nutribalance':
      return <NutriBalanceGame />;
  }
};
