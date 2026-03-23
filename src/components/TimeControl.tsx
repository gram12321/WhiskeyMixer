import React from 'react';
import { useGameStore } from '../store/gameStore';
import { formatGameTime } from '../utils/time';

export default function TimeControl() {
  const advanceTime = useGameStore((state) => state.advanceTime);
  const currentTime = useGameStore((state) => state.currentTime);

  const handleAdvanceWeek = () => {
    advanceTime();
  };

  const handleAdvanceMonth = () => {
    for (let i = 0; i < 4; i++) {
      advanceTime();
    }
  };

  const handleAdvanceSeason = () => {
    for (let i = 0; i < 12; i++) {
      advanceTime();
    }
  };

  const handleAdvanceYear = () => {
    for (let i = 0; i < 52; i++) {
      advanceTime();
    }
  };

  return (
    <div style={{ border: '2px solid #333', padding: '15px', marginBottom: '20px' }}>
      <h3>Time: {formatGameTime(currentTime)}</h3>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button onClick={handleAdvanceWeek}>Week +1</button>
        <button onClick={handleAdvanceMonth}>Month +1</button>
        <button onClick={handleAdvanceSeason}>Season +1</button>
        <button onClick={handleAdvanceYear}>Year +1</button>
      </div>
    </div>
  );
}
