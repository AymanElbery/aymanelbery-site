import { ROUTE, VEHICLE_ID, ZONE } from './model.mjs';

const routePoints = ROUTE.map(({ x, y }) => `${x},${y}`).join(' ');
const map = `
  <svg class="sl-map-art" viewBox="0 0 580 270" focusable="false" aria-hidden="true">
    <defs>
      <pattern id="sl-map-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M24 0H0V24" fill="none" stroke="currentColor" stroke-opacity=".13"/>
      </pattern>
    </defs>
    <path class="sl-map-block" d="M22 37h125v106H22z M172 37h74v55h-74z M25 204h131v42H25z M179 204h100v42H179z M273 20h264v22H273z"/>
    <rect width="580" height="270" fill="url(#sl-map-grid)"/>
    <path class="sl-map-road" d="M-10 174h172l40-39h387 M161 175v105 M260 0v135 M553 135v145"/>
    <rect class="sl-zone" x="${ZONE.x}" y="${ZONE.y}" width="${ZONE.width}" height="${ZONE.height}" rx="15"/>
    <path class="sl-depot" d="M400 96l17-13 17 13v16h-34z M409 112v-12h16v12"/>
    <polyline class="sl-route" points="${routePoints}"/>
    <circle class="sl-map-target" cx="420" cy="135" r="17"/>
    <g data-sl-car transform="translate(61 174)">
      <circle class="sl-car-dot" r="15"/>
      <path class="sl-car-icon" d="M-6 -4h7v7h-7z M1 -2h3l3 3v2H1z M-4 3a1.5 1.5 0 1 0 3 0 M3 3a1.5 1.5 0 1 0 3 0"/>
    </g>
  </svg>`;

// Only internal constants are used here. Translated text is set with textContent.
export const markup = `
  <div class="sl-shell">
    <div class="sl-grid">
      <div class="sl-map">
        <div class="sl-map-label"><span data-sl-copy="map"></span><bdi>${VEHICLE_ID}</bdi></div>
        ${map}
        <div class="sl-map-key"><span aria-hidden="true"></span><span data-sl-copy="zone"></span></div>
      </div>
      <div class="sl-dashboard">
        <div class="sl-kicker" data-sl-copy="demo"></div>
        <div class="sl-status">
          <span data-sl-copy="status"></span>
          <strong data-sl-status></strong>
        </div>
        <div class="sl-log" role="status" aria-atomic="true">
          <span data-sl-event-icon aria-hidden="true" class="sl-event-icon">○</span>
          <div>
            <strong data-sl-event></strong>
            <p data-sl-event-detail></p>
          </div>
        </div>
        <div class="sl-actions">
          <button type="button" class="sl-primary" data-sl-move></button>
          <button type="button" class="sl-secondary" data-sl-reset data-sl-copy="reset" disabled></button>
        </div>
      </div>
    </div>
    <details class="sl-details">
      <summary data-sl-copy="details"></summary>
      <div class="sl-details-body">
        <ol class="sl-flow">
          <li><bdi>GPS</bdi><p data-sl-copy="gps"></p></li>
          <li><bdi>Geofence</bdi><p data-sl-copy="geofence"></p></li>
          <li><bdi>Dashboard</bdi><p data-sl-copy="dashboard"></p></li>
        </ol>
        <div class="sl-payload">
          <strong data-sl-copy="event"></strong>
          <p data-sl-empty data-sl-copy="emptyPayload"></p>
          <pre dir="ltr" data-sl-payload hidden></pre>
        </div>
      </div>
    </details>
  </div>`;
