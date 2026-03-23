# Architecture Overview

## Data Flow

```
┌─────────────────────────────────────────────┐
│         Zustand Store (gameStore.ts)        │
│  ┌───────────────────────────────────────┐  │
│  │ State:                                │  │
│  │ - currentTime (GameTime)              │  │
│  │ - batches (Batch[])                   │  │
│  │ - casks (Cask[])                      │  │
│  │ - balance (number)                    │  │
│  │ - transactions (Transaction[])        │  │
│  └───────────────────────────────────────┘  │
│  ┌───────────────────────────────────────┐  │
│  │ Actions:                              │  │
│  │ - advanceTime()                       │  │
│  │ - createBatch()                       │  │
│  │ - createCask()                        │  │
│  │ - addBatchToCask()                    │  │
│  │ - sellBatch()                         │  │
│  │ - getTotalAssets()                    │  │
│  └───────────────────────────────────────┘  │
│            │                                 │
│            ↓                                 │
│  ┌───────────────────────────────────────┐  │
│  │  localStorage (persistence)           │  │
│  │  Key: 'whiskey-game-store'            │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
         ↑ Subscribe & Mutate ↓
         │                    │
┌────────┴────────────────────┴───────┐
│       React Components               │
│                                      │
│  Game (entry point & routing)       │
│    ├─ GameSetup (initial screen)    │
│    └─ GameDashboard                 │
│    ├─ TimeControl                   │
│    ├─ BatchManagement               │
│    ├─ CaskManagement                │
│    └─ Inventory                     │
└──────────────────────────────────────┘
```

## Component Hierarchy

```
<App />
  └─ <Game />
     ├─ <GameSetup />  (conditional: not gameStarted)
     └─ [When gameStarted]
        ├─ <TimeControl />
        ├─ Navigation Tabs
        └─ Current Tab Component:
           ├─ <GameDashboard />
           ├─ <BatchManagement />
           ├─ <CaskManagement />
           └─ <Inventory />
```

## State Mutation Flow

### Time Advancement
```
User clicks "Week +1"
    ↓
advanceTime() action called
    ↓
Calculate new GameTime
    ↓
For each batch: recalculate quality based on age
    ↓
For each cask: degrade condition by 0.5%
    ↓
Update store state
    ↓
localStorage auto-persists
    ↓
Subscribed components re-render
```

### Creating a Batch
```
User fills form & clicks "Create Batch"
    ↓
createBatch(name, source, quality, volume, cost)
    ↓
Validate balance >= cost
    ↓
Deduct cost from balance
    ↓
Create Batch object with ID & currentTime
    ↓
Add to batches array
    ↓
Store persists
    ↓
BatchManagement component refreshes
```

### Selling a Batch
```
User clicks "Sell" on batch
    ↓
calculateMarketPrice(baseQuality, currentQuality, ageInWeeks)
    ↓
Total price = price/liter × volume
    ↓
sellBatch(batchId, totalPrice)
    ↓
Create Transaction record
    ↓
Add balance
    ↓
Remove batch from array
    ↓
Store persists
    ↓
Dashboard & Inventory update
```

## Calculation Chain

### Quality Over Time
```
calculateBatchAge(createdAt, currentTime)
    ↓ (returns weeks)
calculateQualityAtTime(baseQuality, ageInWeeks)
    ↓ (returns 1-100 quality score)
    ├─ If age < 130 weeks: asymptotic improvement
    ├─ If 130 ≤ age < 260: plateau
    └─ If age ≥ 260: degradation
```

### Market Price
```
calculateMarketPrice(baseQuality, currentQuality, ageInWeeks)
    ↓
basePrice = 500 pence/liter
qualityMultiplier = currentQuality / 50
ageBonus = log(ageInWeeks + 1) × 10
    ↓
totalPrice = (basePrice × qualityMultiplier) + ageBonus
    ↓ (multiply by volume for batch total)
```

## Storage Schema

### localStorage Structure
```javascript
{
  "whiskey-game-store": {
    "state": {
      "currentTime": { week: 0, season: 0, year: 1 },
      "name": "PlayerName",
      "batches": [
        {
          "id": "batch-1234567890",
          "name": "Highland Malt",
          "createdAt": { week: 0, season: 0, year: 1 },
          "source": "market",
          "baseQuality": 75,
          "currentQuality": 75,
          "flavor": [],
          "volume": 100,
          "cost": 5000
        }
        // ... more batches
      ],
      "casks": [
        {
          "id": "cask-1234567890",
          "name": "Oak Barrel #1",
          "batchId": "batch-1234567890",  // or null if empty
          "type": "oak",
          "capacity": 200,
          "createdAt": { week: 0, season: 0, year: 1 },
          "condition": 100,
          "cost": 10000
        }
        // ... more casks
      ],
      "transactions": [
        {
          "id": "tx-1234567890",
          "type": "sale",
          "batchId": "batch-xxx",
          "amount": 100,
          "price": 75000,
          "timestamp": { week: 5, season: 1, year: 1 }
        }
      ],
      "balance": 45000,
      "baseCapital": 50000,
      "gameStarted": true
    },
    "version": 0
  }
}
```

## Performance Characteristics

### Memory Usage
- **Batches array**: O(n) - one entry per batch owned
- **Casks array**: O(c) - one entry per cask owned
- **Transactions array**: O(t) - historical record

Typical game might have: 5-20 batches, 3-10 casks, 10-100 transactions at any time → negligible memory footprint

### Computation
- **advanceTime()**: O(b + c) calculations per click
  - b = number of batches (recalc quality)
  - c = number of casks (degrade condition)
  - Each is ~5 math operations
  - Negligible even at 1000 items

- **getTotalAssets()**: O(b + c) scan
  - Sum of all asset values
  - Acceptable to call per render

### Storage
- **Per state write**: ~2-10KB depending on items
- **localStorage write frequency**: Every state mutation
- **localStorage limit**: 5-10MB typically available
  - Can store 500-1000+ complete game snapshots
  - Not a practical limit for single-player game

## Extension Points

### Adding Market Exchange (Phase 3)
```typescript
// Add to types/index.ts
interface MarketListing {
  id: string;
  playerId: string;
  batchId: string;
  price: number;
  createdAt: GameTime;
}

// In gameStore.ts
// Add action: buyFromMarket(listingId)
// Add action: listBatchForSale(batchId, price)
```

### Adding Multiplayer (Phase 3+)
```typescript
// Add to gameStore persistence:
// - Persist balance & total_assets to Supabase
// - Track market transactions server-side
// - Leave batch/cask state client-only
```

### Adding Blending (Phase 2)
```typescript
// Add to types/index.ts
interface BlendRecipe {
  id: string;
  name: string;
  batches: {batchId: string; proportion: number}[];
  createdAt: GameTime;
  flavor: string[]; // Combined from component batches
}

// In gameStore.ts
// Add action: createBlend(recipe)
```

## Testing Strategy

### Unit Tests (src/**/*.test.ts)
- **Time utils**: Edge cases (year rollover, peak/decay points)
- **Pricing function**: Various quality & age combinations
- **Store actions**: Balance calculations, array operations

### Integration Tests
- **Game flow**: Start → Create → Advance → Sell → Verify balance
- **Storage**: Persist → Reload → Verify state matches

### E2E Tests (future)
- Full game session with Playwright/Cypress
- Test all major UI flows

## Future Optimization Opportunities

1. **Memoization**: Cache quality calculations if needed
2. **Batch updates**: Debounce localStorage writes (not necessary for MVP)
3. **Pagination**: If game grows to 1000s of items
4. **Web Workers**: Offload heavy calculations (unlikely needed)
5. **IndexedDB**: Upgrade from localStorage for larger persistence

---

**Architecture Status**: Complete for MVP
**Last Updated**: After initial scaffolding
