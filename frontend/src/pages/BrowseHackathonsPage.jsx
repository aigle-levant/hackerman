import { SquareLetterH } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import HackathonCard from '../components/HackathonCard';
import { LoadingBox, StatusAlert } from '../components/StatusAlert';
import { fetchHackathons } from '../services/api';
import { formatDate, isDeadlinePassed } from '../utils/dateUtils';

function BrowseHackathonsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('startDate');

  const searchTerm = searchParams.get('q') || '';
  const statusParam = searchParams.get('status');
  const statusFilter =
    statusParam === 'open' || statusParam === 'closed' ? statusParam : 'all';

  function updateFilters(nextQ, nextStatus) {
    const params = {};
    if (nextQ) params.q = nextQ;
    if (nextStatus && nextStatus !== 'all') params.status = nextStatus;
    setSearchParams(params, { replace: true });
  }

  useEffect(() => {
    let ignore = false;

    async function loadHackathons() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchHackathons();
        if (!ignore) {
          setHackathons(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load hackathons.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadHackathons();
    return () => {
      ignore = true;
    };
  }, []);

  const featuredHackathon =
    hackathons.find((h) => !isDeadlinePassed(h.registrationDeadline)) ||
    hackathons[0] ||
    null;

  const filteredHackathons = hackathons
    .filter((item) => {
      const closed = isDeadlinePassed(item.registrationDeadline);
      if (statusFilter === 'open' && closed) return false;
      if (statusFilter === 'closed' && !closed) return false;

      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.location || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'deadline') {
        return String(a.registrationDeadline || '').localeCompare(
          String(b.registrationDeadline || '')
        );
      }
      return String(a.startDate || '').localeCompare(String(b.startDate || ''));
    });

  const hasActiveFilters =
    searchTerm.trim() !== '' || statusFilter !== 'all' || sortBy !== 'startDate';

  function resetFilters() {
    setSortBy('startDate');
    setSearchParams({});
  }

  return (
    <div className="container">
      <div className="compete-header">
        <h1 className="heading-with-icon">
          <SquareLetterH size={24} style={{ color: 'var(--emerald)' }} />
          <span>Compete</span>
        </h1>
        <p className="compete-subtitle">
          Sharpen your skills with coding events and hackathons on H4CKERMAN.
        </p>
      </div>

      <StatusAlert type="error" message={error} />

      {!loading && !error && featuredHackathon && (
        <>
          <div className="section-rule">Featured</div>
          <section className="featured-banner" aria-label="Featured hackathon">
            <div>
              <div className="featured-eyebrow">
                {isDeadlinePassed(featuredHackathon.registrationDeadline)
                  ? 'ARCHIVED CHALLENGE'
                  : 'REGISTRATION OPEN'}
              </div>
              <h2>{featuredHackathon.name}</h2>
              <p className="featured-meta">
                {featuredHackathon.location} &middot;{' '}
                {formatDate(featuredHackathon.startDate)} –{' '}
                {formatDate(featuredHackathon.endDate)}
              </p>
              <div className="hero-actions" style={{ marginBottom: 0 }}>
                <Link
                  to={`/hackathons/${featuredHackathon.hackathonId}`}
                  className="btn btn-secondary btn-sm"
                >
                  View Details
                </Link>
                {!isDeadlinePassed(featuredHackathon.registrationDeadline) && (
                  <Link
                    to={`/hackathons/${featuredHackathon.hackathonId}/register`}
                    className="btn btn-primary btn-sm"
                  >
                    Join Now
                  </Link>
                )}
              </div>
            </div>

            <div className="prize-box">
              <span className="prize-box-label">Max Squad Size</span>
              <span className="prize-box-value">
                {featuredHackathon.maxTeamSize} Members
              </span>
            </div>
          </section>
        </>
      )}

      <div className="filter-toolbar">
        <div className="filter-controls">
          <select
            className="filter-select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => updateFilters(searchTerm, e.target.value)}
          >
            <option value="all">Status: All</option>
            <option value="open">Status: Open</option>
            <option value="closed">Status: Closed</option>
          </select>

          <div className="search-input-wrap">
            <span className="search-input-icon" aria-hidden="true">
              <SquareLetterH size={16} />
            </span>
            <input
              type="search"
              className="search-input"
              placeholder="Search hackathons or locations..."
              value={searchTerm}
              onChange={(e) => updateFilters(e.target.value, statusFilter)}
            />
          </div>
        </div>

        <select
          className="filter-select"
          aria-label="Sort hackathons"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="startDate">Sort: Start Date</option>
          <option value="deadline">Sort: Reg. Deadline</option>
        </select>
      </div>

      {hasActiveFilters && (
        <div className="filter-chips">
          {statusFilter !== 'all' && (
            <span className="chip">
              Status: {statusFilter === 'open' ? 'Open' : 'Closed'}
              <button
                type="button"
                className="chip-remove"
                aria-label="Clear status filter"
                onClick={() => updateFilters(searchTerm, 'all')}
              >
                &times;
              </button>
            </span>
          )}
          {searchTerm.trim() !== '' && (
            <span className="chip">
              Search: {searchTerm.trim()}
              <button
                type="button"
                className="chip-remove"
                aria-label="Clear search filter"
                onClick={() => updateFilters('', statusFilter)}
              >
                &times;
              </button>
            </span>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>
      )}

      {loading ? (
        <LoadingBox message="Loading hackathons..." />
      ) : !error && filteredHackathons.length === 0 ? (
        <div className="surface-card empty-box">
          {hackathons.length === 0
            ? 'No hackathons are available right now. Check back soon!'
            : 'No hackathons match your current search or filter.'}
        </div>
      ) : (
        <div className="hackathon-grid">
          {filteredHackathons.map((hackathon) => (
            <HackathonCard
              key={hackathon.hackathonId}
              hackathon={hackathon}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseHackathonsPage;
