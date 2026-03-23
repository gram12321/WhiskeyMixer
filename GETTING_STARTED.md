# Getting Started - First Playtest

## Initial Setup ✅

All scaffolding is complete! The game is built and ready to play.

### What's Running
- `npm install zustand` already completed
- `src/` has all game logic
- Build verified (zero errors)
- Game state persists to localStorage automatically

---

## Playing the Game

### Start the Dev Server

```bash
npm run dev
```

This starts Vite dev server on **http://localhost:3000/**

The "Codespaces: server" terminal may already have the server running. If so, just open the URL in your browser.

### First Play Session

1. **Enter your name** on the startup screen
2. **You start with £500** to invest
3. **Create a batch** (Batches tab)
   - Name: "Test Batch"
   - Source: "Market Purchase"
   - Base Quality: 75
   - Volume: 100 liters
   - Cost: 5000 pence (£50)
4. **Create a cask** (Casks tab)
   - Name: "Oak Barrel 1"
   - Type: "Oak"
   - Capacity: 200 liters
   - Cost: 10000 pence (£100)
5. **Assign batch to cask** (Casks tab)
   - Select dropdown in the cask row
   - Choose "Test Batch"
6. **Advance time** (Time controls)
   - Click "Year +1" (advances 52 weeks)
   - Quality should improve
7. **Check inventory** (Inventory tab)
   - See batch value has increased
8. **Check dashboard** (Dashboard tab)
   - Total assets increased
9. **Sell the batch** (Batches tab)
   - Click "Sell" button
   - Cash balance increases
   - Batch disappears from list

---

## What to Test

### Core Mechanics ✅
- [ ] Game saves after each action (refresh page, state persists)
- [ ] Time progression updates quality correctly
- [ ] Selling batches calculates price correctly
- [ ] Balance updates properly
- [ ] Can't create item if insufficient funds (disabled button)

### Quality Evolution
After creating a batch, advance time and watch quality:
- 0-2.5 years: Quality improves from base value
- 2.5-5 years: Quality plateaus at peak
- 5+ years: Quality starts degrading

Create a batch, advance to ~6+ years, sell it to see the decay effect.

### Economics
Try different batch qualities to see how pricing changes:
- Base quality 50: Lower sale price
- Base quality 90: Higher sale price
- Age bonus: Older batches (same quality) sell for more

---

## Debugging Checklists

### If Something Feels Wrong

**Check localStorage:**
```javascript
// In browser console (F12)
JSON.parse(localStorage.getItem('whiskey-game-store'))
```

**Reset game:**
```javascript
localStorage.removeItem('whiskey-game-store')
// Then refresh page
```

**Check calculations manually:**
```javascript
// In console after creating a batch that's ~104 weeks old:
// Should be in final growth phase
const { calculateQualityAtTime } = require('./src/utils/time')
calculateQualityAtTime(75, 104)  // Returns ~88
```

---

## Known MVP Limitations

⚠️ **No validation on inputs** - accepts any numbers
⚠️ **No error messages** - check console if something breaks
⚠️ **Can't undo actions** - manually reset localStorage if needed
⚠️ **No tooltips** - refer to docs for mechanics
⚠️ **Inline styles only** - not pretty yet
⚠️ **Forms don't validate** - negative costs accepted

These will be fixed in later phases.

---

## If It Breaks

### Blank page?
1. Check browser console (F12) for errors
2. Verify server is running: `npm run dev`
3. Check URL is http://localhost:3000/
4. Hard refresh (Cmd/Ctrl + Shift + R)

### Build fails?
```bash
npm run build
```
Should show 0 errors. If not, check console output for details.

### Need to restart?
```bash
npm run dev
# Opens on :3000
```

---

## Playtesting Notes

As you play, consider:

1. **Does game feel fun?**
   - Is progression rewarding?
   - Does time advancement feel right?

2. **Do economics work?**
   - Are profits reasonable for investment?
   - Is starting £500 enough?
   - Do prices scale sensibly?

3. **Any confusing mechanics?**
   - Quality evolution unexplained in UI
   - Price calculation mysterious?

4. **UI clarity?**
   - Tables hard to read?
   - Navigation confusing?
   - Numbers formatted awkwardly?

Document your findings - they'll guide Phase 2!

---

## File Reference for Quick Changes

If you want to tweak mechanics:

- **Starting capital**: `src/store/gameStore.ts` line 61 (`INITIAL_BALANCE`)
- **Quality formula**: `src/utils/time.ts` `calculateQualityAtTime()`
- **Pricing formula**: `src/utils/time.ts` `calculateMarketPrice()`
- **Cask degradation**: `src/store/gameStore.ts` line 103 (change `0.5`)
- **UI layout**: Each component in `src/components/`

---

## Next Steps After Playtesting

1. **Document economy feedback**
   - Prices too high/low?
   - Starting capital right?
   - Game duration reasonable?

2. **Gather UX feedback**
   - What's confusing?
   - What could be clearer?
   - Any frustrations?

3. **Plan Phase 2**
   - Add blending mechanics?
   - Improve styling?
   - Add more batch types?

---

## Emergency Helpful Commands

```bash
# Check that Zustand is installed
npm list zustand

# Rebuild if code looks stale
npm run build

# Check what's in localStorage
localStorage.getItem('whiskey-game-store')

# Clear all app data
localStorage.clear()

# See all npm scripts
npm run
```

---

## You're Ready! 🎉

The MVP is playable. Go test it out and have fun!

**Remember:** This is MVP quality code - it prioritizes functionality over polish. 

Report findings → We'll improve → Phase 2 features!

---

**Questions?** Refer to:
- [DESIGN.md](DESIGN.md) - How game mechanics work
- [ARCHITECTURE.md](ARCHITECTURE.md) - How code is organized  
- [DEVELOPMENT.md](DEVELOPMENT.md) - File-by-file reference
- [SCAFFOLD_SUMMARY.md](SCAFFOLD_SUMMARY.md) - What was built
