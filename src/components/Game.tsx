import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { formatGameTime } from '../utils/time';
import GameDashboard from './GameDashboard';
import TimeControl from './TimeControl';
import BatchManagement from './BatchManagement';
import CaskManagement from './CaskManagement';
import Inventory from './Inventory';

export default function Game() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'batches' | 'casks' | 'inventory'>('dashboard');
  const gameStarted = useGameStore((state) => state.gameStarted);

  if (!gameStarted) {
    return <GameSetup />;
  }

  return (
    <div style={{ padding: '20px' }}>
      <header style={{ marginBottom: '20px' }}>
        <h1>Whiskey Maturing Simulation</h1>
        <p>Time: {formatGameTime(useGameStore((state) => state.currentTime))}</p>
      </header>

      <TimeControl />

      <nav style={{ marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('dashboard')}
          style={{ fontWeight: activeTab === 'dashboard' ? 'bold' : 'normal' }}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('batches')}
          style={{ fontWeight: activeTab === 'batches' ? 'bold' : 'normal', marginLeft: '10px' }}
        >
          Batches
        </button>
        <button
          onClick={() => setActiveTab('casks')}
          style={{ fontWeight: activeTab === 'casks' ? 'bold' : 'normal', marginLeft: '10px' }}
        >
          Casks
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          style={{ fontWeight: activeTab === 'inventory' ? 'bold' : 'normal', marginLeft: '10px' }}
        >
          Inventory
        </button>
      </nav>

      <main>
        {activeTab === 'dashboard' && <GameDashboard />}
        {activeTab === 'batches' && <BatchManagement />}
        {activeTab === 'casks' && <CaskManagement />}
        {activeTab === 'inventory' && <Inventory />}
      </main>
    </div>
  );
}

function GameSetup() {
  const [playerName, setPlayerName] = useState('');
  const startNewGame = useGameStore((state) => state.startNewGame);

  const handleStart = () => {
    if (playerName.trim()) {
      startNewGame(playerName);
    }
  };

  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h1>Welcome to Whiskey Maturing Simulation</h1>
      <p>Enter your name to start:</p>
      <input
        type="text"
        value={playerName}
        onChange={(e) => setPlayerName(e.target.value)}
        placeholder="Your name"
        style={{ padding: '8px', marginRight: '10px' }}
        onKeyPress={(e) => e.key === 'Enter' && handleStart()}
      />
      <button onClick={handleStart} style={{ padding: '8px 16px' }}>
        Start Game
      </button>
    </div>
  );
}
