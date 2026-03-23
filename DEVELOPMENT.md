# Development Quick Reference

## File Structure We've Created

### Types (`src/types/index.ts`)
- `GameTime` - Time representation (week, season, year)
- `Batch` - Whiskey entity with quality/volume/cost
- `Cask` - Container for storing batches
- `Transaction` - Record of sales
- `GameState` - Complete game state snapshot

### Store (`src/store/gameStore.ts`)
Zustand store with actions:
- `startNewGame(playerName)` - Initialize game
- `advanceTime()` - Progress one week
- `createBatch()` - Buy whiskey
- `createCask()` - Buy container
- `addBatchToCask()` - Store batch
- `removeBatchFromCask()` - Remove batch
- `sellBatch()` - Sell for profit
- `getTotalAssets()` - Calculate net worth

### Utilities (`src/utils/time.ts`)
Pure functions:
- `advanceTimeOneWeek()` - Time progression
- `calculateBatchAge()` - Age in weeks
- `calculateQualityAtTime()` - Quality evolution formula
- `calculateMarketPrice()` - Price based on quality/age
- Formatters for display

### Components

#### `Game.tsx` (Main)
- Game setup screen (player name entry)
- Main game UI with tab navigation
- Routes to: Dashboard, Batches, Casks, Inventory

#### `GameDashboard.tsx`
Shows:
- Player name & cash balance
- Total assets (cash + batch values + cask values)
- Inventory counts

#### `TimeControl.tsx`
Buttons:
- Week +1 (1 week)
- Month +1 (4 weeks)
- Season +1 (12 weeks)
- Year +1 (52 weeks)

#### `BatchManagement.tsx`
- Create new batch form
- List all batches with:
  - Current quality
  - Age in weeks
  - Market price per liter
  - Total value
  - Sell button

#### `CaskManagement.tsx`
- Create new cask form
- List all casks with:
  - Type (oak, ex-bourbon, ex-sherry)
  - Capacity
  - Condition %
  - Batch contents
  - Dropdown to add/remove batches

#### `Inventory.tsx`
Summary view:
- Financial dashboard (cash, invested, total assets)
- All batches in table format
- All casks in table format

## Key Mechanics Implemented

### Quality Evolution
```
0-130 weeks:     Improves asymptotically (0.3 × baseQuality max gain)
130-260 weeks:   Plateau at peak (baseQuality + 30%)
260+ weeks:      Gradual decay toward 50% of base
```

### Pricing
```
Price = (500 pence/liter × qualityMultiplier) + ageBonus
qualityMultiplier = currentQuality / 50
ageBonus = log(weeks + 1) × 10
```

### Cask Condition
- Starts at 100%
- Degrades 0.5% per week
- Residual value = original cost × (condition / 100)

## Game Flow

1. Player enters name on startup
2. Game initializes with:
   - £500 starting capital
   - Empty batches & casks
   - Time = Week 0, Spring, Year 1
3. Player creates batches (buy whiskey)
4. Player creates casks (buy containers)
5. Player assigns batches to casks (maturation)
6. Player advances time
7. Qualities update automatically as time passes
8. Player can sell batches for profit
9. Cash balance updates
10. Loop: buy more, invest, wait, sell

## Debugging Quick Tips

### localStorage
```javascript
// In browser console
JSON.parse(localStorage.getItem('whiskey-game-store'))
```

### Reset Game
```javascript
localStorage.removeItem('whiskey-game-store')
// Refresh page
```

### Inspect Store State
```javascript
import { useGameStore } from './store/gameStore'
// In component:
const state = useGameStore()
console.log(state)
```

## Future Enhancements (Checklist)

### UI/UX
- [ ] Add Tailwind CSS
- [ ] Add shadcn/ui components
- [ ] Improve form validation
- [ ] Add loading states
- [ ] Mobile responsive design

### Game Mechanics
- [ ] Blending system (mix batches)
- [ ] Batch flavor tags (fruity, spicy, woody, etc.)
- [ ] Cask type effects on quality
- [ ] Random quality variance
- [ ] Market purchases with variety

### Backend
- [ ] Supabase setup
- [ ] Player authentication
- [ ] Shared market listings
- [ ] Leaderboards

### Testing
- [ ] Unit tests for time functions
- [ ] Unit tests for pricing
- [ ] Component tests
- [ ] E2E game flow tests

## Common Development Tasks

### Adding a New Feature

1. **Define types** → Add to `src/types/index.ts`
2. **Add store logic** → Update `src/store/gameStore.ts`
3. **Add calculations** → Add to `src/utils/time.ts` if needed
4. **Create component** → Add to `src/components/`
5. **Wire it up** → Import in `Game.tsx` and add tab/section

### Running Locally

```bash
npm run dev          # Start dev server
npm start            # Alias for dev
npm run build        # Build for production
npm run preview      # Test production build
npm run test         # Run tests
```

### Dev Server URL
http://localhost:3000/

### Already Running?
The dev server may already be running in the "Codespaces: server" terminal.
If you need to restart it:
1. Kill the existing process (Ctrl+C in that terminal)
2. Run `npm run dev` again

---

**Last Updated:** MVP Architecture Complete
