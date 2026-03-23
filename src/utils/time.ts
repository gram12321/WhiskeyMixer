import { GameTime } from '../types';

const WEEKS_PER_SEASON = 12;
const SEASONS_PER_YEAR = 4;
const SEASON_NAMES = ['Spring', 'Summer', 'Fall', 'Winter'];

export function initializeGameTime(): GameTime {
  return { week: 0, season: 0, year: 1 };
}

export function advanceTimeOneWeek(time: GameTime): GameTime {
  let { week, season, year } = time;

  week += 1;

  if (week >= WEEKS_PER_SEASON) {
    week = 0;
    season += 1;

    if (season >= SEASONS_PER_YEAR) {
      season = 0;
      year += 1;
    }
  }

  return { week, season, year };
}

export function getSeasonName(season: number): string {
  return SEASON_NAMES[season % SEASONS_PER_YEAR];
}

export function formatGameTime(time: GameTime): string {
  return `Week ${time.week + 1}, ${getSeasonName(time.season)} Y${time.year}`;
}

/**
 * Calculate age of batch in weeks
 */
export function calculateBatchAge(createdAt: GameTime, currentTime: GameTime): number {
  const createdWeeks = createdAt.year * 52 + createdAt.season * 12 + createdAt.week;
  const currentWeeks = currentTime.year * 52 + currentTime.season * 12 + currentTime.week;
  return currentWeeks - createdWeeks;
}

/**
 * Simple quality evolution: improves with age up to a peak, then degrades
 * Base quality is the starting point, peak is around 2-3 years (104-156 weeks)
 */
export function calculateQualityAtTime(
  baseQuality: number,
  ageInWeeks: number
): number {
  const peakWeek = 130; // ~2.5 years
  const decayStart = 260; // ~5 years

  if (ageInWeeks < peakWeek) {
    // Quality improves asymptotically
    const improvement = (baseQuality * 0.3) * (1 - Math.exp(-ageInWeeks / 30));
    return Math.min(baseQuality + improvement, 100);
  } else if (ageInWeeks < decayStart) {
    // Peak quality maintained
    return baseQuality + (baseQuality * 0.3);
  } else {
    // Quality decays
    const decayFactor = 1 - (ageInWeeks - decayStart) / (52 * 10);
    return Math.max(
      (baseQuality + baseQuality * 0.3) * decayFactor,
      baseQuality * 0.5
    );
  }
}

/**
 * Calculate market price based on batch quality and age
 */
export function calculateMarketPrice(
  baseQuality: number,
  currentQuality: number,
  ageInWeeks: number
): number {
  const ageBonus = Math.log(ageInWeeks + 1) * 10; // Logarithmic age value
  const qualityMultiplier = currentQuality / 50; // 50 is baseline
  const basePrice = 500; // Base price per liter (in cents for simplicity)

  return Math.round(basePrice * qualityMultiplier + ageBonus);
}
