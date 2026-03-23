import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { calculateBatchAge, calculateMarketPrice } from '../utils/time';

export default function BatchManagement() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    source: 'internal' as 'internal' | 'market',
    baseQuality: 50,
    volume: 100,
    cost: 5000,
  });

  const batches = useGameStore((state) => state.batches);
  const currentTime = useGameStore((state) => state.currentTime);
  const createBatch = useGameStore((state) => state.createBatch);
  const sellBatch = useGameStore((state) => state.sellBatch);
  const balance = useGameStore((state) => state.balance);

  const handleCreateBatch = () => {
    createBatch(formData.name, formData.source, formData.baseQuality, formData.volume, formData.cost);
    setFormData({
      name: '',
      source: 'internal',
      baseQuality: 50,
      volume: 100,
      cost: 5000,
    });
    setShowForm(false);
  };

  const handleSell = (batchId: string, volume: number, baseQuality: number, cost: number) => {
    const batch = batches.find((b) => b.id === batchId);
    if (batch) {
      const ageInWeeks = calculateBatchAge(batch.createdAt, currentTime);
      const pricePerUnit = calculateMarketPrice(baseQuality, batch.currentQuality, ageInWeeks);
      const totalPrice = pricePerUnit * volume;
      sellBatch(batchId, totalPrice);
    }
  };

  return (
    <div>
      <h2>Batches</h2>
      <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '15px' }}>
        {showForm ? 'Cancel' : 'Create New Batch'}
      </button>

      {showForm && (
        <div style={{ border: '1px solid #999', padding: '15px', marginBottom: '15px' }}>
          <h3>New Batch</h3>
          <label>
            Name:
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Highland Malt 2024"
            />
          </label>

          <label style={{ display: 'block', marginTop: '10px' }}>
            Source:
            <select
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value as 'internal' | 'market' })}
            >
              <option value="internal">Internal</option>
              <option value="market">Market Purchase</option>
            </select>
          </label>

          <label style={{ display: 'block', marginTop: '10px' }}>
            Base Quality (1-100):
            <input
              type="number"
              min="1"
              max="100"
              value={formData.baseQuality}
              onChange={(e) => setFormData({ ...formData, baseQuality: parseInt(e.target.value) })}
            />
          </label>

          <label style={{ display: 'block', marginTop: '10px' }}>
            Volume (liters):
            <input
              type="number"
              min="1"
              value={formData.volume}
              onChange={(e) => setFormData({ ...formData, volume: parseInt(e.target.value) })}
            />
          </label>

          <label style={{ display: 'block', marginTop: '10px' }}>
            Cost (pence):
            <input
              type="number"
              min="0"
              value={formData.cost}
              onChange={(e) => setFormData({ ...formData, cost: parseInt(e.target.value) })}
            />
          </label>

          <button
            onClick={handleCreateBatch}
            style={{ marginTop: '10px' }}
            disabled={!formData.name || balance < formData.cost}
          >
            Create Batch
          </button>
        </div>
      )}

      <div>
        <h3>Your Batches</h3>
        {batches.length === 0 ? (
          <p>No batches yet.</p>
        ) : (
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #333' }}>
                <th style={{ textAlign: 'left', padding: '8px' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Quality</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Age (weeks)</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Volume</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Sale Price</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((batch) => {
                const ageInWeeks = calculateBatchAge(batch.createdAt, currentTime);
                const pricePerUnit = calculateMarketPrice(batch.baseQuality, batch.currentQuality, ageInWeeks);
                const totalPrice = pricePerUnit * batch.volume;

                return (
                  <tr key={batch.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '8px' }}>{batch.name}</td>
                    <td style={{ padding: '8px' }}>{batch.currentQuality.toFixed(1)}</td>
                    <td style={{ padding: '8px' }}>{ageInWeeks}</td>
                    <td style={{ padding: '8px' }}>{batch.volume}L</td>
                    <td style={{ padding: '8px' }}>£{(totalPrice / 100).toFixed(2)}</td>
                    <td style={{ padding: '8px' }}>
                      <button onClick={() => handleSell(batch.id, batch.volume, batch.baseQuality, batch.cost)}>
                        Sell
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
