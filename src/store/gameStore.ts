import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { GameState, Batch, Cask, Transaction, GameTime } from '../types';
import {
  initializeGameTime,
  advanceTimeOneWeek,
  calculateBatchAge,
  calculateQualityAtTime,
  calculateMarketPrice,
} from '../utils/time';

interface GameStore extends GameState {
  // Initialization
  startNewGame: (playerName: string) => void;
  loadGame: () => void;

  // Time
  advanceTime: () => void;

  // Batch management
  createBatch: (name: string, source: 'internal' | 'market', baseQuality: number, volume: number, cost: number) => void;
  getBatchWithQuality: (batchId: string) => (Batch & { quality: number; age: number }) | null;

  // Cask management
  createCask: (name: string, type: 'oak' | 'ex-bourbon' | 'ex-sherry', capacity: number, cost: number) => void;
  addBatchToCask: (batchId: string, caskId: string) => void;
  removeBatchFromCask: (caskId: string) => void;

  // Sales
  sellBatch: (batchId: string, price: number) => void;

  // Utilities
  getTotalAssets: () => number;
}

const INITIAL_BALANCE = 50000; // Starting capital in cents

export const useGameStore = create<GameStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        currentTime: initializeGameTime(),
        batches: [],
        casks: [],
        transactions: [],
        balance: INITIAL_BALANCE,
        baseCapital: INITIAL_BALANCE,
        gameStarted: false,
        name: '',

        // ===== INITIALIZATION =====
        startNewGame: (playerName: string) => {
          set({
            currentTime: initializeGameTime(),
            batches: [],
            casks: [],
            transactions: [],
            balance: INITIAL_BALANCE,
            baseCapital: INITIAL_BALANCE,
            gameStarted: true,
            name: playerName,
          });
        },

        loadGame: () => {
          // Zustand + persist middleware handles this automatically
        },

        // ===== TIME =====
        advanceTime: () => {
          set((state) => {
            const newTime = advanceTimeOneWeek(state.currentTime);

            // Update batch qualities based on age
            const updatedBatches = state.batches.map((batch) => {
              const ageInWeeks = calculateBatchAge(batch.createdAt, newTime);
              const newQuality = calculateQualityAtTime(batch.baseQuality, ageInWeeks);
              return { ...batch, currentQuality: newQuality };
            });

            // Degrade cask condition
            const updatedCasks = state.casks.map((cask) => ({
              ...cask,
              condition: Math.max(1, cask.condition - 0.5), // Slow degradation
            }));

            return {
              currentTime: newTime,
              batches: updatedBatches,
              casks: updatedCasks,
            };
          });
        },

        // ===== BATCH MANAGEMENT =====
        createBatch: (name: string, source: 'internal' | 'market', baseQuality: number, volume: number, cost: number) => {
          set((state) => {
            if (state.balance < cost) {
              console.warn('Insufficient funds');
              return state;
            }

            const newBatch: Batch = {
              id: `batch-${Date.now()}`,
              name,
              createdAt: state.currentTime,
              source,
              baseQuality,
              currentQuality: baseQuality,
              flavor: [], // TODO: Assign flavor based on source/quality
              volume,
              cost,
            };

            return {
              batches: [...state.batches, newBatch],
              balance: state.balance - cost,
            };
          });
        },

        getBatchWithQuality: (batchId: string) => {
          const state = get();
          const batch = state.batches.find((b) => b.id === batchId);
          if (!batch) return null;

          const ageInWeeks = calculateBatchAge(batch.createdAt, state.currentTime);
          const quality = calculateQualityAtTime(batch.baseQuality, ageInWeeks);

          return { ...batch, quality, age: ageInWeeks };
        },

        // ===== CASK MANAGEMENT =====
        createCask: (name: string, type: 'oak' | 'ex-bourbon' | 'ex-sherry', capacity: number, cost: number) => {
          set((state) => {
            if (state.balance < cost) {
              console.warn('Insufficient funds');
              return state;
            }

            const newCask: Cask = {
              id: `cask-${Date.now()}`,
              name,
              batchId: null,
              type,
              capacity,
              createdAt: state.currentTime,
              condition: 100,
              cost,
            };

            return {
              casks: [...state.casks, newCask],
              balance: state.balance - cost,
            };
          });
        },

        addBatchToCask: (batchId: string, caskId: string) => {
          set((state) => {
            const batch = state.batches.find((b) => b.id === batchId);
            const cask = state.casks.find((c) => c.id === caskId);

            if (!batch || !cask || cask.batchId !== null) {
              console.warn('Invalid batch/cask or cask already occupied');
              return state;
            }

            return {
              casks: state.casks.map((c) =>
                c.id === caskId ? { ...c, batchId } : c
              ),
            };
          });
        },

        removeBatchFromCask: (caskId: string) => {
          set((state) => ({
            casks: state.casks.map((c) =>
              c.id === caskId ? { ...c, batchId: null } : c
            ),
          }));
        },

        // ===== SALES =====
        sellBatch: (batchId: string, price: number) => {
          set((state) => {
            const batch = state.batches.find((b) => b.id === batchId);
            if (!batch) return state;

            const transaction: Transaction = {
              id: `tx-${Date.now()}`,
              type: 'sale',
              batchId,
              price,
              amount: batch.volume,
              timestamp: state.currentTime,
            };

            return {
              batches: state.batches.filter((b) => b.id !== batchId),
              transactions: [...state.transactions, transaction],
              balance: state.balance + price,
            };
          });
        },

        // ===== UTILITIES =====
        getTotalAssets: () => {
          const state = get();
          let total = state.balance;

          // Add batch value
          state.batches.forEach((batch) => {
            const ageInWeeks = calculateBatchAge(batch.createdAt, state.currentTime);
            const quality = calculateQualityAtTime(batch.baseQuality, ageInWeeks);
            const marketPrice = calculateMarketPrice(batch.baseQuality, quality, ageInWeeks);
            total += marketPrice * batch.volume;
          });

          // Add cask value (depreciate)
          state.casks.forEach((cask) => {
            total += (cask.cost * cask.condition) / 100;
          });

          return total;
        },
      }),
      {
        name: 'whiskey-game-store',
      }
    )
  )
);
