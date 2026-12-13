import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import BrowseHackathonsPage from './pages/BrowseHackathonsPage';
import BuildingHackermanPage from './pages/BuildingHackermanPage';
import HackathonDetailsPage from './pages/HackathonDetailsPage';
import HomePage from './pages/HomePage';
import StatsPage from './pages/StatsPage';
import TeamRegistrationPage from './pages/TeamRegistrationPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/hackathons" element={<BrowseHackathonsPage />} />
            <Route path="/hackathons/:id" element={<HackathonDetailsPage />} />
            <Route
              path="/hackathons/:id/register"
              element={<TeamRegistrationPage />}
            />
            <Route path="/register" element={<TeamRegistrationPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route
              path="/building-h4ckerman"
              element={<BuildingHackermanPage />}
            />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <div className="footer-col-title">Explore</div>
                <ul className="footer-links">
                  <li>
                    <Link to="/">Home</Link>
                  </li>
                  <li>
                    <Link to="/hackathons">All Hackathons</Link>
                  </li>
                  <li>
                    <Link to="/hackathons?status=open">Open Events</Link>
                  </li>
                  <li>
                    <Link to="/hackathons?status=closed">Past Events</Link>
                  </li>
                  <li>
                    <Link to="/stats">Stats</Link>
                  </li>
                </ul>
              </div>

              <div>
                <div className="footer-col-title">Participants</div>
                <ul className="footer-links">
                  <li>
                    <Link to="/register">Register a Team</Link>
                  </li>
                  <li>
                    <Link to="/hackathons?q=Online">Remote Hackathons</Link>
                  </li>
                  <li>
                    <Link to="/hackathons?q=AI">AI &amp; Cloud</Link>
                  </li>
                  <li>
                    <Link to="/hackathons?q=FinTech">FinTech</Link>
                  </li>
                </ul>
              </div>

              <div>
                <div className="footer-col-title">Organizers</div>
                <ul className="footer-links">
                  <li>
                    <Link to="/admin/login">Admin Login</Link>
                  </li>
                  <li>
                    <Link to="/admin/dashboard">Admin Dashboard</Link>
                  </li>
                  <li>
                    <Link to="/building-h4ckerman">Building H4CKERMAN</Link>
                  </li>
                </ul>
              </div>

              <div className="footer-project-card">
                <div className="footer-project-heading">JAVA MINI PROJECT</div>
                <div className="footer-team-label">TEAM MEMBERS:</div>
                <ul className="footer-team-list">
                  <li>SUBRAMANIAN PRAJANYA [2026178027],</li>
                  <li>ARPIT KOSHY MATHEW [2026178014],</li>
                  <li>RESHA A [2026178013]</li>
                </ul>
                <Link to="/building-h4ckerman" className="footer-story-link">
                  Building H4CKERMAN &rarr;
                </Link>
              </div>
            </div>

            <div className="footer-bottom">
              <span className="mono">
                &copy; 2026 H4CKERMAN &mdash; Hackathon Management System
              </span>
              <span className="mono">
                React + Vite &middot; Jakarta Servlets &middot; MySQL
              </span>
            </div>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
