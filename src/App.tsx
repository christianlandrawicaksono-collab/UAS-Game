import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GamePage } from './pages/GamePage';
import { HomeHub } from './pages/HomeHub';
import { GamificationProvider } from './store/gamification';

export const App: React.FC = () => {
  return (
    <GamificationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeHub />} />
          <Route path="/game/:gameId" element={<GamePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </GamificationProvider>
  );
};

export default App;
