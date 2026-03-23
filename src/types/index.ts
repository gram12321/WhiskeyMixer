/**
 * Core game types
 * Minimal set for MVP - expand as needed
 */

export interface GameTime {
  week: number; // 0-11
  season: number; // 0-3 (Spring, Summer, Fall, Winter)
  year: number;
}

export interface Batch {
  id: string;
  name: string;
  createdAt: GameTime;
  source: 'internal' | 'market';
  baseQuality: number; // 1-100 (hidden until discovered)
  currentQuality: number; // Evolves over time
  flavor: string[]; // Simple tags for now: 'fruity', 'spicy', 'woody', etc.
  volume: number; // liters
  cost: number; // Purchase cost if from market
}

export interface Cask {
  id: string;
  name: string;
  batchId: string | null;
  type: 'oak' | 'ex-bourbon' | 'ex-sherry'; // Simple types for MVP
  capacity: number; // liters
  createdAt: GameTime;
  condition: number; // 1-100, degrades over time
  cost: number;
}

export interface Transaction {
  id: string;
  type: 'sale' | 'purchase';
  batchId?: string;
  caskId?: string;
  amount: number;
  price: number;
  timestamp: GameTime;
}

export interface GameState {
  // Time
  currentTime: GameTime;

  // Inventory
  batches: Batch[];
  casks: Cask[];
  transactions: Transaction[];

  // Economy
  balance: number;
  baseCapital: number;

  // Meta
  gameStarted: boolean;
  name: string;
}
