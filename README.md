# Whiskey Maturing Simulation

A strategic turn-based economic simulation where players manage whiskey batches, casks, and the business of aging spirits over simulated time.

**Status:** MVP in development

**For architecture & design details, see [DESIGN.md](DESIGN.md)**

## Quick Start

### Prerequisites
- Node.js 18+

### Installation

```bash
npm install
```

### Running the Game

```bash
npm run dev
# or
npm start
```

Open [http://localhost:3000/](http://localhost:3000/) in your browser.

The dev server reloads automatically on code changes.

### Building for Production

```bash
npm run build
npm run preview  # Test production build locally
```

## Project Structure

```
src/
├── components/        # React UI components
├── store/            # Zustand game state
├── types/            # TypeScript interfaces
└── utils/            # Pure functions (time, pricing, etc.)
```

## Game Basics

### MVP Gameplay

1. **Create batches** - Buy whiskey from market or create internally
2. **Store in casks** - Age batches in different cask types
3. **Advance time** - Click buttons to progress (weeks/months/seasons/years)
4. **Monitor quality** - Watch batches improve then gradually degrade over time
5. **Sell for profit** - Higher quality + longer age = higher market value

### Starting Capital
You begin with **£500** to invest in batches and casks.

### Controls
- **Week +1**, **Month +1**, **Season +1**, **Year +1** buttons for time progression
- Turn-based system (no real-time progression)

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript
- **State**: Zustand (lightweight, persistent)
- **Storage**: localStorage (MVP), Supabase (future)
- **Styling**: Inline styles (MVP), will use Tailwind + shadcn/ui later

## Available Scripts

### Development
```bash
npm run dev        # Start dev server (port 3000)
npm start          # Alias for dev
npm run build      # Create production build
npm run preview    # Preview production build locally
npm run test       # Run tests in watch mode
```

## Project Phases

**Phase 1 (MVP):**
- Single-player turns-based game
- Basic batch & cask management
- Simple quality evolution & pricing
- localStorage persistence

**Phase 2:**
- Blending system (mix batches)
- Flavor mechanics
- Tuned economy

**Phase 3:**
- Supabase backend integration
- Market exchange (sell between players)
- Leaderboards

**Phase 4:**
- Competitions
- Advanced hidden metrics
- Multiplayer interactions

## Important Design Decisions

### Time System
Turn-based only - no real-time progression. Player controls time advancement via buttons.

### State Management
Zustand with localStorage persistence. All game state centralized in `src/store/gameStore.ts`.

### Supabase Readiness
Architecture designed for easy migration to Supabase when multiplayer features are added. Currently client-side only.

### Single-Player Foundation
This is a single-player game with future multiplayer interactions limited to market exchanges and leaderboards.

## Documentation

- [DESIGN.md](DESIGN.md) - Architecture, game mechanics, phase planning

## Debugging

**View game state:**
```javascript
// In browser console
localStorage.getItem('whiskey-game-store')
```

**Zustand DevTools:**
Install [Redux DevTools extension](https://github.com/reduxjs/redux-devtools) for state inspection.

## Next Steps

- [ ] Test full game loop end-to-end
- [ ] Tune economy balance (pricing curves, starting capital)
- [ ] Verify localStorage persistence
- [ ] Phase 2: Implement blending mechanics
- [ ] Add Tailwind + shadcn/ui styling

## License

See [LICENSE](LICENSE)
