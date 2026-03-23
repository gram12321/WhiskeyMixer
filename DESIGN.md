# Whiskey Maturing Game - Design Document

## Overview

A turn-based single-player economic simulation where players manage whiskey batches, casks, and the economics of aging spirits over simulated time. The core tension: let whiskey mature (increase value) while maintaining liquidity to fund operations.

## Architecture

### State Management: Zustand

We use Zustand for centralized game state management with localStorage persistence. All state mutations happen through the store, enabling:
- Easy time-travel debugging (via Zustand devtools)
- Automatic localStorage persistence
- Simple component subscriptions

**Store location:** `src/store/gameStore.ts`

### Project Structure

```
src/
├── components/          # React UI components
│   ├── Game.tsx        # Main orchestrator (routing, setup)
│   ├── GameDashboard.tsx
│   ├── TimeControl.tsx
│   ├── BatchManagement.tsx
│   ├── CaskManagement.tsx
│   └── Inventory.tsx
├── store/               # Zustand stores
│   └── gameStore.ts    # Core game state + actions
├── types/               # TypeScript interfaces
│   └── index.ts        # GameState, Batch, Cask, Transaction, GameTime
├── utils/               # Pure functions
│   └── time.ts         # Time progression, quality calculations, pricing logic
└── App.jsx             # Entry point
```

## Core Concepts

### GameTime System

**Turn-based progression, no real-time:**
- 52 weeks per year = 12 weeks per season = 4 seasons
- Player clicks "Advance Time" button to progress
- All game mechanics (quality evolution, cask degradation) tied to game time, not real-time

**Tracking:**
```typescript
GameTime {
  week: 0-11,
  season: 0-3,
  year: 1+
}
```

### Batch (Whiskey)

**Core asset representing a volume of whiskey:**
- `baseQuality`: Hidden for MVP (known only to player after discovery)
- `currentQuality`: Visible, evolves over time based on age and cask type
- `volume`: Amount in liters (affects price/value)
- `source`: 'internal' (produced) or 'market' (purchased)

**Quality Evolution:**
- Improves asymptotically over ~2.5 years (peak)
- Plateau from 2.5-5 years
- Gradual decay after 5 years

### Cask (Container)

**Infrastructure asset for storing batches:**
- Three types: Oak, Ex-Bourbon, Ex-Sherry (different maturation effects, future feature)
- Condition degrades slowly over time
- Residual value: original cost × (condition / 100)

### Economy

**Starting Capital:** £500 (50,000 pence for precision)

**Batch Pricing:**
$$\text{Price} = (\text{BasePrice} \times \text{QualityMultiplier}) + \text{AgeBonus}$$

Where:
- BasePrice = 500 pence/liter (configurable)
- QualityMultiplier = currentQuality / 50
- AgeBonus = log(weeks) × 10 (logarithmic age value - prevents infinite early profit)

## MVP Game Loop

1. **Start Game** → Enter player name, initialize with £500
2. **Create Batch** → Buy whiskey from market (cost deducted immediately)
3. **Create Cask** → Buy container (cost deducted immediately)
4. **Add Batch to Cask** → Store batch for maturation
5. **Advance Time** → Click week/month/season/year buttons
6. **Monitor Quality** → View real-time quality updates as time passes
7. **Sell Batch** → Receive payment based on quality and age
8. **Repeat** or **Fail** if balance runs out

## Future Phases

### Phase 2: Blending & Market
- Mix multiple batches to create unique flavor profiles
- Market exchange (sell to other players, buy from market)
- Price discovery based on demand

### Phase 3: Leaderboards & Multiplayer
- Supabase integration for persistence
- Global leaderboards (highest assets, fastest growth, etc.)
- Shared market pricing

### Phase 4: Advanced Mechanics
- Hidden metrics (character flavor notes, wood type effects)
- Quality variance by cask type
- Production bottlenecks (limited cask availability)
- Competitions (sell specific flavor profiles for bonuses)

## Future Supabase Integration

**Not required for MVP.** When multiplayer features are added:

**Tables needed:**
- `players` (id, username, password_hash, created_at)
- `market_listings` (id, player_id, batch_id, price, created_at)
- `transactions` (id, buyer_id, seller_id, batch_id, price, timestamp)
- `leaderboard_snapshots` (id, player_id, total_assets, timestamp)

**Key principles:**
- Each player has isolated game state (no shared progression)
- Market is the ONLY shared mechanic
- Real-time subscriptions for market price updates

## Storage Strategy

**MVP: localStorage only**
- Save `GameState` to localStorage on every state mutation
- Load on app start
- Zustand + persist middleware handles this automatically

**Future: localStorage + Supabase**
- Keep local copy in localStorage for offline play
- Sync to Supabase on market transactions
- Leaderboards calculated server-side from snapshots

## Tech Debt & Simplifications (for MVP)

1. **No TypeScript strictness** - components accept `any` for rapid development
2. **No styling framework** - inline styles for speed (will add Tailwind + shadcn/ui later)
3. **No error handling** - console warnings only
4. **No analytics** - no event tracking yet
5. **Batch flavor tags** - empty array, placeholder for future feature
6. **Cask types** - three types defined, no mechanical differences yet (future phase 2)

## Next Steps

1. ✅ Create core types and stores
2. ✅ Implement game mechanics (time, quality, pricing)
3. ✅ Create MVP component UI
4. [ ] Test game loop end-to-end
5. [ ] Tune economy balance (starting capital, pricing curves)
6. [ ] Add localStorage persistence verification
7. [ ] Build Phase 2 (blending, flavor mechanics)
8. [ ] Implement Supabase backend & multiplayer

## Debugging

**To inspect game state:**
```javascript
// In browser console
localStorage.getItem('whiskey-game-store')
```

**Zustand devtools:**
- Install Redux DevTools browser extension
- Game state mutations visible in Redux tab (Zustand uses same protocol)

## Performance Notes

- All calculations are pure functions (time.ts) - no performance issues at MVP scale
- Zustand re-renders only affected components (selector-based subscriptions)
- localStorage writes every state update (acceptable for MVP, can batch later)
