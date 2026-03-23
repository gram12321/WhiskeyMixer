import React from 'react';
import { useGameStore } from '../store/gameStore';

export default function GameDashboard() {
  const playerName = useGameStore((state) => state.name);
  const balance = useGameStore((state) => state.balance);
  const totalAssets = useGameStore((state) => state.getTotalAssets());
  const batches = useGameStore((state) => state.batches);
  const casks = useGameStore((state) => state.casks);

  return (
    <div>
      <h2>Dashboard</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ border: '1px solid #ccc', padding: '15px' }}>
          <h3>Player: {playerName}</h3>
          <p>Cash: £{(balance / 100).toFixed(2)}</p>
          <p>Total Assets: £{(totalAssets / 100).toFixed(2)}</p>
        </div>

        <div style={{ border: '1px solid #ccc', padding: '15px' }}>
          <h3>Inventory Status</h3>
          <p>Batches: {batches.length}</p>
          <p>Casks: {casks.length}</p>
          <p>Occupied Casks: {casks.filter((c) => c.batchId).length}</p>
        </div>
      </div>
    </div>
  );
}
