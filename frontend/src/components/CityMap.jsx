import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/dateUtils';

const CITY_COORDINATES = {
  chennai: [13.0827, 80.2707],
  pune: [18.5204, 73.8567],
  rasipuram: [11.4606, 78.1774],
  coimbatore: [11.0168, 76.9558],
  patiala: [30.3398, 76.3869],
  mailam: [12.1264, 79.6194],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  hyderabad: [17.385, 78.4867],
  mumbai: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  'new delhi': [28.6139, 77.209],
  kolkata: [22.5726, 88.3639],
};

function createCityMarkerIcon(count) {
  const size = 22 + Math.min(Math.max(count - 1, 0), 5) * 4;
  return L.divIcon({
    className: 'city-map-marker-wrap',
    html: `<span class="city-map-marker" style="width:${size}px;height:${size}px;">${count}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2) - 4],
  });
}

function FitCityBounds({ markers }) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
    if (markers.length === 0) return;
    if (markers.length === 1) {
      map.setView(markers[0].coords, 7);
      return;
    }
    const bounds = L.latLngBounds(markers.map((m) => m.coords));
    map.fitBounds(bounds, { padding: [24, 24], maxZoom: 6 });
  }, [map, markers]);

  return null;
}

function CityMap({ cityGroups }) {
  const mappedCities = cityGroups
    .map((group) => {
      const coords = CITY_COORDINATES[group.city.toLowerCase()];
      return coords ? { ...group, coords } : null;
    })
    .filter(Boolean);

  if (mappedCities.length === 0) {
    return (
      <p className="field-hint">
        No physical city coordinates available to display on the map.
      </p>
    );
  }

  return (
    <div className="city-map-container">
      <MapContainer
        center={[21.0, 78.5]}
        zoom={4}
        minZoom={3}
        maxZoom={12}
        scrollWheelZoom
        className="city-map-leaflet"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitCityBounds markers={mappedCities} />

        {mappedCities.map((group) => (
          <Marker
            key={group.city}
            position={group.coords}
            icon={createCityMarkerIcon(group.events.length)}
          >
            <Popup maxWidth={270}>
              <div className="city-popup">
                <div className="city-popup-head">
                  <strong>{group.city}</strong>
                  <span className="city-popup-count mono">
                    {group.events.length} hackathon
                    {group.events.length === 1 ? '' : 's'}
                  </span>
                </div>

                <ul className="city-popup-list">
                  {group.events.map((ev) => (
                    <li key={ev.hackathonId} className="city-popup-item">
                      <Link
                        to={`/hackathons/${ev.hackathonId}`}
                        className="city-popup-title"
                      >
                        {ev.name}
                      </Link>
                      {ev.theme && (
                        <div className="city-popup-meta">{ev.theme}</div>
                      )}
                      <div className="city-popup-meta mono">
                        {formatDate(ev.startDate)} &ndash;{' '}
                        {formatDate(ev.endDate)}
                      </div>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/hackathons?city=${encodeURIComponent(group.city)}`}
                  className="city-popup-filter-link"
                >
                  Filter {group.city} events &rarr;
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default CityMap;
