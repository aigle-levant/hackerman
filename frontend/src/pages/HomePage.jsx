import {
  ArrowRight,
  ChartColumn,
  Clock,
  Database,
  DiamondMinus,
  Globe,
  SquareCode,
  SquareLetterH,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchHackathons } from '../services/api';
import { formatDate, isDeadlinePassed } from '../utils/dateUtils';

const WORKFLOW_ROWS = [
  {
    code: '01',
    title: 'Browse Hackathons & Deadlines',
    sub: 'GET /api/hackathons · GET /api/hackathons/{id}',
    tag: 'PUBLIC',
  },
  {
    code: '02',
    title: 'Atomic Team & Member Registration',
    sub: 'POST /api/teams/register · JDBC Transaction',
    tag: 'VALIDATED',
  },
  {
    code: '03',
    title: 'Admin Session Login & Roster View',
    sub: 'POST /api/admin/login · GET /api/admin/hackathons/{id}/teams',
    tag: 'SESSION',
  },
];

function HomePage() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [radarTab, setRadarTab] = useState('soonest');

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setApiError('');
      try {
        const data = await fetchHackathons();
        if (!ignore) {
          setHackathons(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setApiError(err.message || 'Backend offline');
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

  const openHackathons = hackathons.filter(
    (h) => !isDeadlinePassed(h.registrationDeadline)
  );
  const sortedSoonest = [...hackathons].sort((a, b) =>
    String(a.startDate || '').localeCompare(String(b.startDate || ''))
  );
  const firstOpenId = openHackathons[0]?.hackathonId;

  const uniqueLocations = Array.from(
    new Set(hackathons.map((h) => h.location).filter(Boolean))
  );
  const maxTeamCap = hackathons.reduce(
    (max, h) => Math.max(max, Number(h.maxTeamSize) || 0),
    0
  );

  const locationTiles = uniqueLocations.slice(0, 4).map((loc) => ({
    code: loc.slice(0, 2).toUpperCase(),
    label: loc,
    count: hackathons.filter((h) => h.location === loc).length,
    to: `/hackathons?q=${encodeURIComponent(loc.split(' ')[0])}`,
  }));

  const quickTiles = [
    {
      code: 'OP',
      label: 'Open registrations',
      count: hackathons.length ? openHackathons.length : '—',
      to: '/hackathons?status=open',
    },
    {
      code: 'AI',
      label: 'AI & Cloud',
      count: hackathons.length
        ? hackathons.filter((h) =>
            `${h.name} ${h.description}`.toLowerCase().includes('ai')
          ).length
        : '—',
      to: '/hackathons?q=AI',
    },
    {
      code: 'FN',
      label: 'FinTech & Payments',
      count: hackathons.length
        ? hackathons.filter((h) =>
            `${h.name} ${h.description}`.toLowerCase().includes('fintech')
          ).length
        : '—',
      to: '/hackathons?q=FinTech',
    },
    {
      code: 'RM',
      label: 'Online / Virtual',
      count: hackathons.length
        ? hackathons.filter((h) =>
            String(h.location || '').toLowerCase().includes('online')
          ).length
        : '—',
      to: '/hackathons?q=Online',
    },
  ];

  const universeTiles = [...locationTiles, ...quickTiles].slice(0, 8);

  return (
    <div className="container">
      {/* Hero Split */}
      <section className="hero-split">
        <div>
          <div className="hero-pill">
            <span className="hero-pill-dot" />
            <span>LIVE &middot; H4CKERMAN PLATFORM</span>
          </div>

          <h1 className="hero-headline">
            Discover hackathons.
            <br />
            Ship with your <span className="accent-char">squad.</span>
          </h1>

          <p className="hero-description">
            Every campus and community coding event in one place, backed by{' '}
            <span className="hero-highlight">
              real-time MySQL registration
            </span>{' '}
            and team roster management. Browse schedules, verify team limits,
            and lock in your spot before the deadline.
          </p>

          <div className="hero-actions">
            <Link to="/hackathons" className="btn btn-primary">
              Browse Hackathons
            </Link>
            <Link to="/register" className="btn btn-accent">
              Register Team
            </Link>
            <Link to="/admin/login" className="btn btn-secondary">
              Admin Login
            </Link>
          </div>

          <div className="hero-stat-strip">
            <div className="hero-stat-box">
              <div className="hero-stat-num is-white">
                {loading || apiError ? '—' : openHackathons.length}
              </div>
              <div className="hero-stat-label">open now</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-num is-emerald">
                {loading || apiError ? '—' : hackathons.length}
              </div>
              <div className="hero-stat-label">total listed</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-num is-violet">
                {loading || apiError ? '—' : uniqueLocations.length}
              </div>
              <div className="hero-stat-label">locations</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-num is-amber">
                {loading || apiError ? '—' : maxTeamCap}
              </div>
              <div className="hero-stat-label">max squad</div>
            </div>
          </div>
        </div>

        {/* Right Radar Panel */}
        <aside className="radar-panel" aria-label="Starting soonest events">
          <div className="radar-topbar">
            <span className="radar-title">
              {radarTab === 'soonest' ? 'STARTING SOONEST' : 'SYSTEM MODULES'}
            </span>
            <div className="radar-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={radarTab === 'soonest'}
                className={`radar-tab ${radarTab === 'soonest' ? 'active' : ''}`}
                onClick={() => setRadarTab('soonest')}
              >
                Live Radar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={radarTab === 'workflow'}
                className={`radar-tab ${radarTab === 'workflow' ? 'active' : ''}`}
                onClick={() => setRadarTab('workflow')}
              >
                Workflow
              </button>
            </div>
          </div>

          {radarTab === 'workflow' ? (
            <div className="radar-list">
              {WORKFLOW_ROWS.map((row) => (
                <div className="radar-row" key={row.code}>
                  <div className="radar-row-left">
                    <span className="radar-date-pill">{row.code}</span>
                    <div className="radar-row-main">
                      <div className="radar-row-title">{row.title}</div>
                      <div className="radar-row-sub">{row.sub}</div>
                    </div>
                  </div>
                  <div className="radar-row-right">
                    <span className="radar-cap">{row.tag}</span>
                    <span className="radar-bar">
                      <span className="radar-bar-fill" style={{ width: '100%' }} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : loading ? (
            <div className="radar-empty">
              Connecting to backend API for upcoming hackathons...
            </div>
          ) : apiError ? (
            <div className="radar-empty">
              <p style={{ marginBottom: '10px' }}>
                Live events will appear here once the Tomcat backend is running.
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setRadarTab('workflow')}
              >
                View System Workflow
              </button>
            </div>
          ) : sortedSoonest.length === 0 ? (
            <div className="radar-empty">No hackathons found in database.</div>
          ) : (
            <div className="radar-list">
              {sortedSoonest.slice(0, 5).map((item) => {
                const closed = isDeadlinePassed(item.registrationDeadline);
                const isFeatured = item.hackathonId === firstOpenId;

                return (
                  <Link
                    key={item.hackathonId}
                    to={`/hackathons/${item.hackathonId}`}
                    className="radar-row"
                  >
                    <div className="radar-row-left">
                      <span className="radar-date-pill">
                        {formatDate(item.startDate).replace(/,\s*\d{4}$/, '')}
                      </span>
                      <div className="radar-row-main">
                        <div className="radar-row-title-line">
                          {isFeatured && (
                            <span className="radar-featured-tag">FEATURED</span>
                          )}
                          <span className="radar-row-title">{item.name}</span>
                        </div>
                        <div className="radar-row-sub">
                          {item.location} &middot; Deadline{' '}
                          {formatDate(item.registrationDeadline)}
                        </div>
                      </div>
                    </div>

                    <div className="radar-row-right">
                      <span className="radar-cap">Max {item.maxTeamSize}</span>
                      <span className="radar-bar">
                        <span
                          className={`radar-bar-fill ${closed ? 'closed' : ''}`}
                          style={{ width: closed ? '35%' : '90%' }}
                        />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </aside>
      </section>

      {/* Browse the Hackathon Universe */}
      <section className="universe-section">
        <h2>Browse the hackathon universe</h2>
        <div className="universe-grid">
          {universeTiles.map((tile) => (
            <Link key={tile.label} to={tile.to} className="universe-tile">
              <div className="universe-tile-left">
                <span className="universe-code">{tile.code}</span>
                <span className="universe-name">{tile.label}</span>
              </div>
              <span className="universe-count">{tile.count}</span>
            </Link>
          ))}
        </div>
        <div className="universe-links">
          <Link to="/hackathons" className="btn btn-secondary btn-sm">
            All hackathons &rarr;
          </Link>
          <Link to="/register" className="btn btn-secondary btn-sm">
            Team registration &rarr;
          </Link>
        </div>
      </section>

      {/* Also Worth a Look Bento Grid */}
      <section className="worth-section" aria-label="Also worth a look">
        <div className="worth-eyebrow">ALSO WORTH A LOOK</div>

        <div className="bento-grid">
          <Link to="/hackathons" className="bento-card bento-card-large">
            <div className="bento-globe" aria-hidden="true" />
            <div className="bento-card-top">
              <SquareLetterH size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Explore Hackathons</div>
              <p className="bento-card-sub">
                Every event, schedule, and deadline in one view
              </p>
            </div>
          </Link>

          <Link to="/register" className="bento-card bento-card-wide">
            <div className="bento-card-top">
              <Users size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Register Your Squad</div>
              <p className="bento-card-sub">
                Add leader and team members with instant validation
              </p>
            </div>
          </Link>

          <Link to="/hackathons?status=open" className="bento-card">
            <div className="bento-card-top">
              <Clock size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Open Now</div>
              <p className="bento-card-sub">Events accepting teams</p>
            </div>
          </Link>

          <Link to="/hackathons?q=Online" className="bento-card">
            <div className="bento-card-top">
              <Globe size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Remote Events</div>
              <p className="bento-card-sub">Compete from anywhere</p>
            </div>
          </Link>

          <Link to="/stats" className="bento-card">
            <div className="bento-card-top">
              <ChartColumn size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Stats</div>
              <p className="bento-card-sub">The numbers behind the scene</p>
            </div>
          </Link>

          <Link to="/building-h4ckerman" className="bento-card">
            <div className="bento-card-top">
              <SquareCode size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Building H4CKERMAN</div>
              <p className="bento-card-sub">Our college story &amp; stack</p>
            </div>
          </Link>

          <Link to="/admin/login" className="bento-card">
            <div className="bento-card-top">
              <DiamondMinus size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Admin Console</div>
              <p className="bento-card-sub">Inspect teams &amp; rosters</p>
            </div>
          </Link>

          <Link to="/hackathons?status=closed" className="bento-card">
            <div className="bento-card-top">
              <Database size={18} />
              <ArrowRight size={16} className="bento-arrow" />
            </div>
            <div className="bento-card-content">
              <div className="bento-card-title">Past Events</div>
              <p className="bento-card-sub">Browse closed hackathons</p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
