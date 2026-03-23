import React from 'react';
import { useGameStore } from '../store/gameStore';
import { calculateBatchAge, calculateQualityAtTime, calculateMarketPrice } from '../utils/time';

export default function Inventory() {
  const batches = useGameStore((state) => state.batches);
  const casks = useGameStore((state) => state.casks);
  const currentTime = useGameStore((state) => state.currentTime);
  const balance = useGameStore((state) => state.balance);
  const getTotalAssets = useGameStore((state) => state.getTotalAssets);

  const totalAssets = getTotalAssets();

  return (
    <div>
      <h2>Inventory Overview</h2>

      <div style={{ marginBottom: '30px' }}>
        <h3>Financial Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
          <div style={{ border: '1px solid #ccc', padding: '15px' }}>
            <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#666' }}>Cash Balance</p>
            <p style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>£{(balance / 100).toFixed(2)}</p>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '15px' }}>
            <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#666' }}>Invested Value</p>
            <p style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>
              £{((totalAssets - balance) / 100).toFixed(2)}
            </p>
          </div>
          <div style={{ border: '1px solid #0a0', padding: '15px', backgroundColor: '#eaeaea' }}>
            <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#666' }}>Total Assets</p>
            <p style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>£{(totalAssets / 100).toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h3>Batches ({batches.length})</h3>
        {batches.length === 0 ? (
          <p>No batches in inventory.</p>
        ) : (
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #333', backgroundColor: '#f0f0f0' }}>
                <th style={{ textAlign: 'left', padding: '8px' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Quality</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Age</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Volume</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Price/L</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Total Value</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((batch) => {
                const ageInWeeks = calculateBatchAge(batch.createdAt, currentTime);
                const quality = calculateQualityAtTime(batch.baseQuality, ageInWeeks);
                const pricePerUnit = calculateMarketPrice(batch.baseQuality, quality, ageInWeeks);
                const totalValue = pricePerUnit * batch.volume;

                return (
                  <tr key={batch.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '8px' }}>{batch.name}</td>
                    <td style={{ padding: '8px' }}>{quality.toFixed(1)}</td>
                    <td style={{ padding: '8px' }}>{ageInWeeks} wks</td>
                    <td style={{ padding: '8px' }}>{batch.volume}L</td>
                    <td style={{ padding: '8px' }}>£{(pricePerUnit / 100).toFixed(2)}</td>
                    <td style={{ padding: '8px', fontWeight: 'bold' }}>£{(totalValue / 100).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div>
        <h3>Casks ({casks.length})</h3>
        {casks.length === 0 ? (
          <p>No casks in inventory.</p>
        ) : (
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #333', backgroundColor: '#f0f0f0' }}>
                <th style={{ textAlign: 'left', padding: '8px' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Type</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Capacity</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Condition</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Content</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Residual Value</th>
              </tr>
            </thead>
            <tbody>
              {casks.map((cask) => {
                const batchInCask = batches.find((b) => b.id === cask.batchId);
                const residualValue = (cask.cost * cask.condition) / 100;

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
                    <td style={{ padding: '8px' }}>£{(residualValue / 100).toFixed(2)}</td>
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
