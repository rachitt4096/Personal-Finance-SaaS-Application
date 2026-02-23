import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { logout, user } = useAuth();

  return (
    <div className="app-shell">
      <header>
        <h1>Personal Finance SaaS</h1>
        <div className="header-meta">
          <span>{user ? user.fullName : 'Guest'}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <nav>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/transactions">Transactions</Link>
      </nav>

      <main>{children}</main>
    </div>
  );
};

export default Layout;
