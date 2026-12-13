import { DiamondMinus, SquareLetterH } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="nav-left">
          <Link to="/" className="brand">
            <img
              src="/logo.png"
              alt="H4CKERMAN logo"
              className="brand-logo"
            />
            <span>H4CKERMAN</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className="nav-link">
              Home
            </NavLink>
            <NavLink to="/hackathons" className="nav-link">
              Compete
            </NavLink>
            <NavLink to="/register" className="nav-link">
              Register Team
            </NavLink>
            <NavLink to="/stats" className="nav-link">
              Stats
            </NavLink>
          </nav>
        </div>

        <div className="nav-actions">
          <NavLink to="/admin/login" className="btn btn-ghost btn-sm">
            <DiamondMinus size={15} />
            <span>Admin Login</span>
          </NavLink>
          <Link to="/hackathons" className="btn btn-primary btn-sm">
            <SquareLetterH size={15} />
            <span>Explore Events</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
