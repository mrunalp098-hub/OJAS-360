import type { KumbhPlaceNode, MapCategory } from '../types/kumbh';

export interface SmartRoutePlan {
  origin: KumbhPlaceNode;
  destination: KumbhPlaceNode;
  distanceKm: number;
  estimatedMinutes: number;
  mode: 'Walk' | 'Shuttle + Walk' | 'Shuttle';
  steps: string[];
  accessibilityNote: string;
}

export function filterPlacesByCategoryAndQuery(
  places: KumbhPlaceNode[],
  category: MapCategory,
  searchQuery: string,
): KumbhPlaceNode[] {
  const q = searchQuery.trim().toLowerCase();
  return places.filter((place) => {
    if (category !== 'all' && place.category !== category) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      place.name,
      place.nativeName ?? '',
      place.zone,
      place.category,
      place.description,
      ...place.facilities,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function computeSmartRoute(
  origin: KumbhPlaceNode,
  destination: KumbhPlaceNode,
): SmartRoutePlan {
  if (origin.id === destination.id) {
    return {
      origin,
      destination,
      distanceKm: 0,
      estimatedMinutes: 0,
      mode: 'Walk',
      steps: [`You are already at ${destination.name}. Check sector signage for gate entry.`],
      accessibilityNote: destination.accessible
        ? 'Wheelchair-friendly ramps and shaded water kiosks available on site.'
        : 'Partial steps at heritage shrine; seek volunteer escort if needed.',
    };
  }

  const dx = origin.x - destination.x;
  const dy = origin.y - destination.y;
  const pixelDist = Math.hypot(dx, dy);

  const sameZone = origin.zone === destination.zone;
  const bothInHeritageCore =
    (origin.zone === 'Nashik Core' || origin.zone === 'Panchavati') &&
    (destination.zone === 'Nashik Core' || destination.zone === 'Panchavati');
  const crossesTrimbak =
    origin.zone === 'Trimbakeshwar' || destination.zone === 'Trimbakeshwar';

  let distanceKm = Number((pixelDist * 0.036).toFixed(1));
  if (crossesTrimbak && origin.zone !== destination.zone) {
    distanceKm = Math.max(26.5, distanceKm);
  } else if (sameZone || bothInHeritageCore) {
    distanceKm = Math.max(0.3, Number((pixelDist * 0.014).toFixed(1)));
  } else {
    distanceKm = Math.max(1.8, distanceKm);
  }

  const steps: string[] = [];
  let mode: SmartRoutePlan['mode'] = 'Walk';
  let estimatedMinutes = 10;

  if (distanceKm <= 2.2) {
    mode = 'Walk';
    estimatedMinutes = Math.max(4, Math.round(distanceKm * 14) + Math.round(destination.crowdWaitMins * 0.25));
    steps.push(`Start at ${origin.name} (${origin.zone}) along the marked pedestrian corridor.`);
    steps.push(
      destination.crowdLevel === 'High'
        ? `Expect moderate-to-heavy foot traffic near ${destination.name} (~${destination.crowdWaitMins} min entry wait). Follow right-hand lane dividers.`
        : `Follow directional pylons (~${distanceKm} km walk) directly to ${destination.name}.`,
    );
    steps.push(
      `Look for the ${destination.facilities[0] ?? 'Helpdesk'} sign at the main approach gate.`,
    );
  } else if (crossesTrimbak && origin.zone !== destination.zone) {
    mode = 'Shuttle + Walk';
    estimatedMinutes = Math.round(distanceKm * 1.9) + destination.walkMinsFromNearestHub;
    steps.push(`Proceed from ${origin.name} to the nearest Kumbh Ring Shuttle bay.`);
    steps.push(`Board the Trimbakeshwar Express Shuttle corridor (~28 km, ~50 min ride along Trimbak Highway).`);
    steps.push(
      `Alight at Trimbakeshwar Outer Shuttle Terminal and walk or take a senior battery buggy (~${destination.walkMinsFromNearestHub} min) to ${destination.name}.`,
    );
  } else {
    mode = 'Shuttle + Walk';
    estimatedMinutes = Math.round(distanceKm * 3.2) + destination.walkMinsFromNearestHub;
    steps.push(`Depart ${origin.name} via the dedicated Kumbh City Shuttle loop.`);
    steps.push(
      `Ride ~${Math.max(1, Number((distanceKm - 0.6).toFixed(1)))} km to the outer pedestrian drop gate nearest ${destination.zone}.`,
    );
    steps.push(
      `Complete the final ~${destination.walkMinsFromNearestHub} min shaded walk along pedestrian-only lanes to ${destination.name}.`,
    );
  }

  const accessibilityNote = destination.accessible
    ? `Step-free & wheelchair-accessible approach available. Peak advisory wait: ~${destination.crowdWaitMins} mins.`
    : `Heritage steps present at ${destination.name}; free battery buggy & volunteer assistance available up to outer gate.`;

  return {
    origin,
    destination,
    distanceKm,
    estimatedMinutes,
    mode,
    steps,
    accessibilityNote,
  };
}
