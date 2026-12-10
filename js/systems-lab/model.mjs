// One fictional delivery route, using positions on the SVG's schematic map.
export const VEHICLE_ID = 'DEMO-01';
export const ZONE = Object.freeze({ x: 306, y: 65, width: 215, height: 161 });
export const ROUTE = Object.freeze([
  { x: 61, y: 174 },
  { x: 162, y: 174 },
  { x: 202, y: 135 },
  { x: 420, y: 135 },
]);
export const DRIVE_MS = 1800;

const segments = ROUTE.slice(1).map((to, index) => {
  const from = ROUTE[index];
  return { from, to, length: Math.hypot(to.x - from.x, to.y - from.y) };
});
const routeLength = segments.reduce((sum, segment) => sum + segment.length, 0);

export function positionOnRoute(progress) {
  let remaining = Math.max(0, Math.min(progress, 1)) * routeLength;
  for (const { from, to, length } of segments) {
    if (remaining <= length) {
      const t = remaining / length;
      return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
    }
    remaining -= length;
  }
  return ROUTE.at(-1);
}

export function isInsideZone({ x, y }) {
  return x >= ZONE.x && x <= ZONE.x + ZONE.width
    && y >= ZONE.y && y <= ZONE.y + ZONE.height;
}

export function startRun() {
  return { progress: 0, inside: false, event: null };
}

export function advanceRun(previous, progress) {
  const nextProgress = Math.max(previous.progress, Math.min(progress, 1));
  const inside = isInsideZone(positionOnRoute(nextProgress));
  const entered = !previous.inside && inside;
  return {
    progress: nextProgress,
    inside,
    event: previous.event ?? (entered ? {
      type: 'geofence.entered', vehicleId: VEHICLE_ID, zoneId: 'demo-depot',
    } : null),
  };
}
