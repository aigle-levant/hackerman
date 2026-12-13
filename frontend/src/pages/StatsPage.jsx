import { Calendar, Layers, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CityMap from '../components/CityMap';
import { LoadingBox, StatusAlert } from '../components/StatusAlert';
import { fetchHackathons } from '../services/api';
import { formatDate, isDeadlinePassed } from '../utils/dateUtils';

function formatMonthLabel(dateStr) {
  if (!dateStr || dateStr.length < 7) return 'Unknown';
  const [year, month] = dateStr.split('-');
  const d = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 7);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function StatsPage() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchHackathons();
        if (!ignore) {
          setHackathons(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load hackathon statistics.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const total = hackathons.length;
  const openEvents = hackathons.filter(
    (h) => !isDeadlinePassed(h.registrationDeadline)
  );
  const virtualEvents = hackathons.filter((h) =>
    String(h.location || '').toLowerCase().includes('online')
  );
  const inPersonCount = total - virtualEvents.length;

  // City grouping for map (physical cities) + separate Online Events count
  const physicalCityMap = new Map();
  let onlineCityCount = 0;

  hackathons.forEach((h) => {
    const cityLabel = h.city && h.city.trim();
    if (!cityLabel) return;

    if (cityLabel.toLowerCase() === 'online') {
      onlineCityCount += 1;
      return;
    }

    const existing = physicalCityMap.get(cityLabel) || [];
    existing.push(h);
    physicalCityMap.set(cityLabel, existing);
  });

  const cityGroups = Array.from(physicalCityMap.entries())
    .map(([city, events]) => ({ city, events }))
    .sort((a, b) => b.events.length - a.events.length);

  // Monthly schedule breakdown
  const monthMap = new Map();
  hackathons.forEach((h) => {
    const key = String(h.startDate || '').slice(0, 7) || 'Unknown';
    monthMap.set(key, (monthMap.get(key) || 0) + 1);
  });
  const monthRows = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, count]) => ({
      key,
      label: formatMonthLabel(key),
      count,
    }));

  const upcomingDeadlines = [...openEvents].sort((a, b) =>
    String(a.registrationDeadline || '').localeCompare(
      String(b.registrationDeadline || '')
    )
  );

  const openPct = total ? Math.round((openEvents.length / total) * 100) : 0;
  const virtualPct = total ? Math.round((virtualEvents.length / total) * 100) : 0;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>The numbers behind H4CKERMAN</h1>
          <p className="page-subtitle">
            Live breakdown of active hackathons, locations, registration
            windows, and team capacity limits.
          </p>
        </div>

        <Link to="/hackathons" className="btn btn-primary btn-sm">
          Browse Hackathons &rarr;
        </Link>
      </div>

      <StatusAlert type="error" message={error} />

      {loading ? (
        <LoadingBox message="Computing live hackathon stats..." />
      ) : (
        !error && (
          <>
          {/* 2-Column Breakdown */}
          <section className="stats-two-col">
            <div className="surface-card stats-panel">
              <div className="stats-panel-head">
                <span className="heading-with-icon">
                  <Layers size={17} style={{ color: 'var(--emerald)' }} />
                  <h2>Registration &amp; Format Split</h2>
                </span>
              </div>

              <div className="stats-bar-group">
                <div className="stats-bar-meta">
                  <span>Open for registration</span>
                  <span className="mono">
                    {openEvents.length} / {total} ({openPct}%)
                  </span>
                </div>
                <div className="stats-track">
                  <div
                    className="stats-fill is-emerald"
                    style={{ width: `${openPct}%` }}
                  />
                </div>
              </div>

              <div className="stats-bar-group">
                <div className="stats-bar-meta">
                  <span>In-person venues</span>
                  <span className="mono">
                    {inPersonCount} / {total} (
                    {total ? 100 - virtualPct : 0}%)
                  </span>
                </div>
                <div className="stats-track">
                  <div
                    className="stats-fill is-violet"
                    style={{ width: `${total ? 100 - virtualPct : 0}%` }}
                  />
                </div>
              </div>

              <div className="stats-bar-group">
                <div className="stats-bar-meta">
                  <span>Online / Virtual</span>
                  <span className="mono">
                    {virtualEvents.length} / {total} ({virtualPct}%)
                  </span>
                </div>
                <div className="stats-track">
                  <div
                    className="stats-fill is-amber"
                    style={{ width: `${virtualPct}%` }}
                  />
                </div>
              </div>

              <div className="stats-divider" />

              <div className="stats-panel-head" style={{ marginBottom: '12px' }}>
                <span className="heading-with-icon">
                  <Calendar size={16} style={{ color: 'var(--primary)' }} />
                  <h2>Events by Month</h2>
                </span>
              </div>

              {monthRows.length === 0 ? (
                <p className="field-hint">No schedule data available.</p>
              ) : (
                monthRows.map((row) => {
                  const pct = total ? Math.round((row.count / total) * 100) : 0;
                  return (
                    <div className="stats-bar-group" key={row.key}>
                      <div className="stats-bar-meta">
                        <span>{row.label}</span>
                        <span className="mono">{row.count} event(s)</span>
                      </div>
                      <div className="stats-track">
                        <div
                          className="stats-fill is-violet"
                          style={{ width: `${Math.max(pct, 12)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="surface-card stats-panel city-map-panel">
              <div className="stats-panel-head stats-panel-head-row">
                <span className="heading-with-icon">
                  <MapPin size={17} style={{ color: 'var(--emerald)' }} />
                  <h2>Hackathons by City</h2>
                </span>
                <span className="online-events-pill mono">
                  Online Events: {onlineCityCount}
                </span>
              </div>

              <CityMap cityGroups={cityGroups} />
            </div>
          </section>

          {/* Upcoming Deadlines Table */}
          <section className="surface-card admin-panel">
            <div className="admin-panel-header">
              <div>
                <h2 style={{ marginBottom: '4px' }}>
                  Urgent Registration Deadlines
                </h2>
                <p className="page-subtitle">
                  Top 3 open hackathons with the soonest registration cutoffs.
                </p>
              </div>
              <span className="badge badge-open">
                <span className="status-dot" />
                {upcomingDeadlines.length} Open
              </span>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="empty-box">
                No open registration deadlines right now.
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="teams-table">
                  <thead>
                    <tr>
                      <th>Hackathon</th>
                      <th>Location</th>
                      <th>Event Dates</th>
                      <th>Reg. Deadline</th>
                      <th>Max Team</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingDeadlines.slice(0, 3).map((item) => (
                      <tr key={item.hackathonId}>
                        <td>
                          <strong>{item.name}</strong>
                        </td>
                        <td>{item.location}</td>
                        <td className="mono">
                          {formatDate(item.startDate)} –{' '}
                          {formatDate(item.endDate)}
                        </td>
                        <td className="mono">
                          {formatDate(item.registrationDeadline)}
                        </td>
                        <td className="mono">{item.maxTeamSize}</td>
                        <td>
                          <Link
                            to={`/hackathons/${item.hackathonId}/register`}
                            className="btn btn-primary btn-sm"
                          >
                            Register
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
        )
      )}
    </div>
  );
}

export default StatsPage;
