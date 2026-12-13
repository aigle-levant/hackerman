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

function HomePage() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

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

  const uniqueCities = Array.from(
    new Set(hackathons.map((h) => h.city && h.city.trim()).filter(Boolean))
  );

  const locationTiles = uniqueCities.slice(0, 4).map((city) => ({
    code: city.slice(0, 2).toUpperCase(),
    label: city,
    count: hackathons.filter((h) => (h.city && h.city.trim()) === city).length,
    to: `/hackathons?city=${encodeURIComponent(city)}`,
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
            `${h.name} ${h.description} ${h.theme || ''}`
              .toLowerCase()
              .includes('ai')
          ).length
        : '—',
      to: '/hackathons?q=AI',
    },
    {
      code: 'FN',
      label: 'FinTech & Payments',
      count: hackathons.length
        ? hackathons.filter((h) =>
            `${h.name} ${h.description} ${h.theme || ''}`
              .toLowerCase()
              .includes('fintech')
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
        </div>

        {/* Right Radar Panel */}
        <aside className="radar-panel" aria-label="Starting soonest events">
          <div className="radar-topbar">
            <span className="radar-title">STARTING SOONEST</span>
            <Link to="/hackathons" className="radar-view-all">
              View all &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="radar-empty">
              Connecting to backend API for upcoming hackathons...
            </div>
          ) : apiError ? (
            <div className="radar-empty">
              Live events will appear here once the Tomcat backend is running.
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
