import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';

export default function CaskManagement() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'oak' as 'oak' | 'ex-bourbon' | 'ex-sherry',
    capacity: 200,
    cost: 10000,
  });

  const casks = useGameStore((state) => state.casks);
  const batches = useGameStore((state) => state.batches);
  const createCask = useGameStore((state) => state.createCask);
  const addBatchToCask = useGameStore((state) => state.addBatchToCask);
  const removeBatchFromCask = useGameStore((state) => state.removeBatchFromCask);
  const balance = useGameStore((state) => state.balance);

  const handleCreateCask = () => {
    createCask(formData.name, formData.type, formData.capacity, formData.cost);
    setFormData({
      name: '',
      type: 'oak',
      capacity: 200,
      cost: 10000,
    });
    setShowForm(false);
  };

  return (
    <div>
      <h2>Casks</h2>
      <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '15px' }}>
        {showForm ? 'Cancel' : 'Create New Cask'}
      </button>

      {showForm && (
        <div style={{ border: '1px solid #999', padding: '15px', marginBottom: '15px' }}>
          <h3>New Cask</h3>
          <label>
            Name:
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Oak Barrel #1"
            />
          </label>

          <label style={{ display: 'block', marginTop: '10px' }}>
            Type:
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as 'oak' | 'ex-bourbon' | 'ex-sherry' })}
            >
              <option value="oak">Oak</option>
              <option value="ex-bourbon">Ex-Bourbon</option>
              <option value="ex-sherry">Ex-Sherry</option>
            </select>
          </label>

          <label style={{ display: 'block', marginTop: '10px' }}>
            Capacity (liters):
            <input
              type="number"
              min="1"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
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
            onClick={handleCreateCask}
            style={{ marginTop: '10px' }}
            disabled={!formData.name || balance < formData.cost}
          >
            Create Cask
          </button>
        </div>
      )}

      <div>
        <h3>Your Casks</h3>
        {casks.length === 0 ? (
          <p>No casks yet.</p>
        ) : (
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #333' }}>
                <th style={{ textAlign: 'left', padding: '8px' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Type</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Capacity</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Condition</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Content</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {casks.map((cask) => {
                const batchInCask = batches.find((b) => b.id === cask.batchId);

                return (
                  <tr key={cask.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '8px' }}>{cask.name}</td>
                    <td style={{ padding: '8px' }}>{cask.type}</td>
                    <td style={{ padding: '8px' }}>{cask.capacity}L</td>
                    <td style={{ padding: '8px' }}>{cask.condition.toFixed(1)}%</td>
                    <td style={{ padding: '8px' }}>
                      {batchInCask ? (
                        <span>{batchInCask.name}</span>
                      ) : (
                        <span style={{ color: '#999' }}>Empty</span>
                      )}
                    </td>
                    <td style={{ padding: '8px' }}>
                      {!batchInCask ? (
                        <select
                          onChange={(e) => {
                            if (e.target.value) {
                              addBatchToCask(e.target.value, cask.id);
                              e.target.value = '';
                            }
                          }}
                          style={{ fontSize: '12px' }}
                        >
                          <option value="">Add Batch...</option>
                          {batches
                            .filter((b) => !casks.some((c) => c.batchId === b.id))
                            .map((batch) => (
                              <option key={batch.id} value={batch.id}>
                                {batch.name}
                              </option>
                            ))}
                        </select>
                      ) : (
                        <button onClick={() => removeBatchFromCask(cask.id)}>Remove</button>
                      )}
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
