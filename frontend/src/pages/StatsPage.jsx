import { Calendar, ChartColumn, Layers, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingBox, StatusAlert } from '../components/StatusAlert';
import { fetchHackathons } from '../services/api';
import { formatDate, isDeadlinePassed } from '../utils/dateUtils';

function getDurationDays(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(diff, 1);
}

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
  const closedEvents = hackathons.filter((h) =>
    isDeadlinePassed(h.registrationDeadline)
  );
  const virtualEvents = hackathons.filter((h) =>
    String(h.location || '').toLowerCase().includes('online')
  );
  const inPersonCount = total - virtualEvents.length;

  const avgTeamSize = total
    ? (
        hackathons.reduce((sum, h) => sum + (Number(h.maxTeamSize) || 0), 0) /
        total
      ).toFixed(1)
    : '0';

  const maxTeamSize = hackathons.reduce(
    (max, h) => Math.max(max, Number(h.maxTeamSize) || 0),
    0
  );

  const avgDuration = total
    ? (
        hackathons.reduce(
          (sum, h) => sum + getDurationDays(h.startDate, h.endDate),
          0
        ) / total
      ).toFixed(1)
    : '0';

  // Location breakdown
  const locationMap = new Map();
  hackathons.forEach((h) => {
    const loc = h.location || 'Unspecified';
    locationMap.set(loc, (locationMap.get(loc) || 0) + 1);
  });
  const locationRows = Array.from(locationMap.entries())
    .map(([location, count]) => ({ location, count }))
    .sort((a, b) => b.count - a.count);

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

  // Team size distribution
  const sizeMap = new Map();
  hackathons.forEach((h) => {
    const size = Number(h.maxTeamSize) || 0;
    sizeMap.set(size, (sizeMap.get(size) || 0) + 1);
  });
  const sizeRows = Array.from(sizeMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([size, count]) => ({ size, count }));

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
          <div className="hero-pill" style={{ marginBottom: '12px' }}>
            <span className="hero-pill-dot" />
            <span>LIVE ANALYTICS &middot; H4CKERMAN</span>
          </div>
          <h1 className="heading-with-icon">
            <ChartColumn size={26} style={{ color: 'var(--emerald)' }} />
            <span>The numbers behind H4CKERMAN</span>
          </h1>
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
          {/* KPI Cards */}
          <section className="stats-kpi-grid" aria-label="Key platform metrics">
            <div className="surface-card stats-kpi-card">
              <div className="stats-kpi-label">Total Hackathons</div>
              <div className="stats-kpi-value is-white">{total}</div>
              <div className="stats-kpi-sub">
                {locationRows.length} unique location(s)
              </div>
            </div>

            <div className="surface-card stats-kpi-card">
              <div className="stats-kpi-label">Open Registrations</div>
              <div className="stats-kpi-value is-emerald">
                {openEvents.length}
              </div>
              <div className="stats-kpi-sub">{openPct}% currently open</div>
            </div>

            <div className="surface-card stats-kpi-card">
              <div className="stats-kpi-label">Closed / Past</div>
              <div className="stats-kpi-value is-violet">
                {closedEvents.length}
              </div>
              <div className="stats-kpi-sub">Deadline passed</div>
            </div>

            <div className="surface-card stats-kpi-card">
              <div className="stats-kpi-label">Max Squad Limit</div>
              <div className="stats-kpi-value is-amber">{maxTeamSize}</div>
              <div className="stats-kpi-sub">
                Avg {avgTeamSize} members &middot; {avgDuration}d avg duration
              </div>
            </div>
          </section>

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

            <div className="surface-card stats-panel">
              <div className="stats-panel-head">
                <span className="heading-with-icon">
                  <MapPin size={17} style={{ color: 'var(--emerald)' }} />
                  <h2>Hackathons by Location</h2>
                </span>
              </div>

              {locationRows.length === 0 ? (
                <p className="field-hint">No location records found.</p>
              ) : (
                locationRows.map((row) => {
                  const pct = total ? Math.round((row.count / total) * 100) : 0;
                  return (
                    <Link
                      key={row.location}
                      to={`/hackathons?q=${encodeURIComponent(
                        row.location.split(' ')[0]
                      )}`}
                      className="stats-location-link"
                    >
                      <div className="stats-bar-meta">
                        <span>{row.location}</span>
                        <span className="mono">{row.count}</span>
                      </div>
                      <div className="stats-track">
                        <div
                          className="stats-fill is-emerald"
                          style={{ width: `${Math.max(pct, 14)}%` }}
                        />
                      </div>
                    </Link>
                  );
                })
              )}

              <div className="stats-divider" />

              <div className="stats-panel-head" style={{ marginBottom: '12px' }}>
                <h2>Team Size Limits</h2>
              </div>

              <div className="stats-size-chips">
                {sizeRows.map((row) => (
                  <div className="stat-box" key={row.size}>
                    <div className="stat-label">Up to {row.size} members</div>
                    <div className="stat-value mono">
                      {row.count} hackathon{row.count === 1 ? '' : 's'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Upcoming Deadlines Table */}
          <section className="surface-card admin-panel">
            <div className="admin-panel-header">
              <div>
                <h2 style={{ marginBottom: '4px' }}>
                  Upcoming Registration Deadlines
                </h2>
                <p className="page-subtitle">
                  Open hackathons ordered by soonest registration cutoff.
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
                    {upcomingDeadlines.map((item) => (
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
