import { Link } from 'react-router-dom';

const STACK_ITEMS = [
  {
    layer: 'FRONTEND',
    title: 'React 19 + Vite',
    detail:
      'Single-page application built with functional components, Hooks, React Router, and custom responsive CSS.',
  },
  {
    layer: 'API LAYER',
    title: 'Jakarta Servlets',
    detail:
      'RESTful endpoints using plain HttpServlet, Gson JSON serialization, CORS headers, and HttpSession admin authentication.',
  },
  {
    layer: 'DATA ACCESS',
    title: 'JDBC + MySQL 8',
    detail:
      'PreparedStatements, try-with-resources, and atomic JDBC transactions across hackathons, teams, and team_members.',
  },
  {
    layer: 'SERVER',
    title: 'Apache Tomcat 10.1',
    detail:
      'Manual javac compilation against Jakarta EE 6.0 / Servlet API and WAR deployment without Spring, Maven, or Gradle.',
  },
];

function BuildingHackermanPage() {
  return (
    <div className="container">
      <Link to="/" className="back-link">
        &larr; Back to Home
      </Link>

      <article className="surface-card details-card" style={{ marginBottom: '24px' }}>
        <div className="hero-pill" style={{ marginBottom: '14px' }}>
          <span className="hero-pill-dot" />
          <span>ORIGIN STORY &amp; ARCHITECTURE</span>
        </div>

        <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', marginBottom: '16px' }}>
          Building H<span style={{ color: 'var(--emerald)' }}>4</span>CKERMAN
        </h1>

        <p style={{ fontSize: '1.05rem', color: 'var(--text-heading)', maxWidth: '760px' }}>
          &ldquo;We were a bunch of college kids who faced difficulty in keeping
          track of hackathons, often missed major hackathon dates, and so we
          built this.&rdquo;
        </p>

        <p style={{ maxWidth: '760px', marginBottom: '0' }}>
          Instead of scattering registration deadlines across group chats,
          spreadsheets, and posters, H4CKERMAN brings every event timeline,
          squad limit, and team signup into one dedicated platform—alongside a
          session-protected organizer dashboard to review registered teams and
          members cleanly.
        </p>
      </article>

      <section style={{ marginBottom: '28px' }}>
        <div className="section-rule">Architecture &amp; Stack</div>
        <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {STACK_ITEMS.map((item) => (
            <article className="surface-card feature-card" key={item.title}>
              <div
                className="mono"
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--emerald)',
                  letterSpacing: '0.08em',
                  marginBottom: '8px',
                }}
              >
                {item.layer}
              </div>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <article className="surface-card details-card">
        <h2 style={{ marginBottom: '12px' }}>Layered Backend &amp; Database Design</h2>
        <p style={{ marginBottom: '18px' }}>
          The Java backend follows a clean layered package structure under{' '}
          <code className="mono">com.hackathon</code> (<code className="mono">db</code>,{' '}
          <code className="mono">model</code>, <code className="mono">dao</code>,{' '}
          <code className="mono">service</code>, and{' '}
          <code className="mono">servlet</code>), backed by three normalized MySQL
          tables (<code className="mono">hackathons</code>,{' '}
          <code className="mono">teams</code>, and{' '}
          <code className="mono">team_members</code>) with foreign keys and a
          per-hackathon unique team name constraint.
        </p>

        <div className="hero-actions" style={{ marginBottom: 0 }}>
          <Link to="/hackathons" className="btn btn-primary">
            Explore Hackathons
          </Link>
          <Link to="/register" className="btn btn-secondary">
            Register a Team
          </Link>
        </div>
      </article>
    </div>
  );
}

export default BuildingHackermanPage;
