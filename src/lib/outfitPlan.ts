import type { Element } from './wuxing';
import type { ComboRole, WardrobeCategory, WardrobeItem } from './wardrobe';
import type { WeatherCondition, WeatherNow } from './weather';

export type Occasion = 'commute' | 'meeting' | 'casual' | 'sport';

export const OCCASIONS: Occasion[] = ['commute', 'meeting', 'casual', 'sport'];

export type Thickness = 'light' | 'mid' | 'warm' | 'heavy';

export interface OutfitPlan {
  thickness: Thickness;
  layers: '1' | '2' | '3';
  fabricElement: Element;
  umbrella: boolean;
  outerNeeded: boolean;
}

const WET: WeatherCondition[] = ['drizzle', 'rain', 'storm', 'snow'];

/** Temperature + weather + occasion decide thickness, layering and the fabric element. */
export function planOutfit(
  weather: WeatherNow | null,
  element: Element,
  occasion: Occasion,
): OutfitPlan {
  const temp = weather?.tempC;
  let thickness: Thickness = 'mid';
  let layers: OutfitPlan['layers'] = '2';

  if (temp === undefined) {
    thickness = 'mid';
    layers = '2';
  } else if (temp >= 28) {
    thickness = 'light';
    layers = '1';
  } else if (temp >= 23) {
    thickness = 'light';
    layers = '2';
  } else if (temp >= 17) {
    thickness = 'mid';
    layers = '2';
  } else if (temp >= 11) {
    thickness = 'warm';
    layers = '2';
  } else if (temp >= 5) {
    thickness = 'warm';
    layers = '3';
  } else {
    thickness = 'heavy';
    layers = '3';
  }

  if (occasion === 'meeting') {
    layers = layers === '1' ? '2' : '3';
    if (thickness === 'light') thickness = 'mid';
  } else if (occasion === 'sport') {
    layers = '1';
    thickness = temp !== undefined && temp < 12 ? 'mid' : 'light';
  } else if (occasion === 'casual' && layers === '3') {
    layers = '2';
  }

  const umbrella = Boolean(
    weather && (weather.rainChance >= 50 || WET.includes(weather.condition)),
  );
  return {
    thickness,
    layers,
    // Wet days lean on water-element fabrics (leather, coated, close weave) for the outer layer.
    fabricElement: umbrella ? 'water' : element,
    umbrella,
    outerNeeded: layers !== '1' || umbrella || thickness === 'warm' || thickness === 'heavy',
  };
}

const ROLE_CATEGORY: Record<ComboRole, WardrobeCategory[]> = {
  top: ['top'],
  bottom: ['bottom'],
  outer: ['outer'],
  accessory: ['accessory', 'shoes'],
};

export interface ComboPick {
  role: ComboRole;
  item: WardrobeItem;
}

export interface ComboResult {
  picks: ComboPick[];
  missing: ComboRole[];
  /** Element the combination was built around, used by the "add this colour" shortcut. */
  element: Element;
}

/**
 * Picks a real garment for each slot from the items whose element matches today's
 * recommended elements. Items are never repeated across slots.
 */
export function buildWardrobeCombo(
  items: WardrobeItem[],
  best: Element[],
  plan: OutfitPlan,
  occasion: Occasion,
): ComboResult | null {
  const element = best[0] ?? 'earth';
  if (!items.length) return null;

  const rank = (item: WardrobeItem) => {
    const index = best.indexOf(item.element);
    return index === -1 ? 99 : index;
  };
  const matching = items
    .filter((item) => rank(item) < 99)
    .sort((a, b) => rank(a) - rank(b) || b.createdAt - a.createdAt);

  const roles: ComboRole[] =
    occasion === 'sport'
      ? ['top', 'bottom', 'accessory']
      : plan.outerNeeded
        ? ['top', 'bottom', 'outer', 'accessory']
        : ['top', 'bottom', 'accessory'];

  const used = new Set<string>();
  const picks: ComboPick[] = [];
  const missing: ComboRole[] = [];

  for (const role of roles) {
    const categories = ROLE_CATEGORY[role];
    const item = matching.find(
      (candidate) => !used.has(candidate.id) && categories.includes(candidate.category),
    );
    if (item) {
      used.add(item.id);
      picks.push({ role, item });
    } else {
      missing.push(role);
    }
  }

  return { picks, missing, element };
}

/** Element totals for the wardrobe so the user can see gaps in their colour range. */
export function wardrobeElementMix(items: WardrobeItem[]): Record<Element, number> {
  const mix: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  items.forEach((item) => {
    mix[item.element] += 1;
  });
  return mix;
}
