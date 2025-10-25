import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import type { User } from "@shared/schema";
import { useState } from "react";

interface OriginalLayoutProps {
  children: React.ReactNode;
}

export function OriginalLayout({ children }: OriginalLayoutProps) {
  const [location] = useLocation();
  const { data: user, isLoading } = useQuery<User>({ queryKey: ['/api/auth/me'] });
  const [sidebarMinimized, setSidebarMinimized] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [openSportDropdown, setOpenSportDropdown] = useState<string | null>(null);

  // Logout handler
  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  // Toggle sidebar
  const toggleSidebar = () => {
    setSidebarMinimized(!sidebarMinimized);
    document.body.classList.toggle('sidebar-minimized');
  };

  // Toggle sport dropdown
  const toggleSportDropdown = (sport: string) => {
    setOpenSportDropdown(openSportDropdown === sport ? null : sport);
  };

  if (isLoading) {
    return (
      <div className="app flex-row align-items-center">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="clearfix">
                <h4 className="pt-3">Loading...</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'owner': return 'Owner';
      case 'admin': return 'Admin';
      case 'master': return 'Admin'; // Backward compatibility
      case 'supermaster': return 'SuperMaster';
      case 'bettor': return 'Bettor';
      default: return role;
    }
  };

  return (
    <>
      <header className="app-header navbar">
        <button className="navbar-toggler sidebar-toggler d-lg-none mr-auto" type="button" data-toggle="sidebar-show">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="logo-bar">
          <Link href="/">
            <span className="green-logo-text d-sm-down-none">
              BetPro
            </span>
          </Link>
        </div>

        <button className="navbar-toggler sidebar-toggler d-md-down-none" type="button" onClick={toggleSidebar} data-testid="button-toggle-sidebar">
          <span className="navbar-toggler-icon"></span>
        </button>

        <ul className="nav navbar-nav d-md-down-none">
          <li className="nav-item px-3">
            <Link href="/" className="nav-link">Dashboard</Link>
          </li>
          <li className="nav-item px-3">
            <Link href="/users" className="nav-link">Users</Link>
          </li>
          <li className="nav-item px-3">
            <Link href="/report" className="nav-link">Reports</Link>
          </li>
        </ul>

        <ul className="nav navbar-nav ml-auto">
          <li className="nav-item px-2 dropdown" style={{ position: 'relative' }}>
            <a 
              className="nav-link dropdown-toggle" 
              href="#" 
              role="button" 
              aria-haspopup="true" 
              aria-expanded={userDropdownOpen}
              onClick={(e) => { e.preventDefault(); setUserDropdownOpen(!userDropdownOpen); }}
              data-testid="button-user-dropdown"
            >
              {user.username} ({getRoleLabel(user.role)}) <i className="fas fa-caret-down"></i>
            </a>
            {userDropdownOpen && (
              <div className="dropdown-menu dropdown-menu-right" style={{ display: 'block' }}>
                <a className="dropdown-item" href="/profile">
                  <i className="fa fa-user"></i> Profile
                </a>
                <a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }} data-testid="button-logout">
                  <i className="fa fa-sign-out"></i> Logout
                </a>
              </div>
            )}
          </li>
          <li className="nav-item">
            <a className="nav-link" href="#" role="button" aria-haspopup="true" aria-expanded="false">
              <strong>B:</strong> <span className="wallet-balance" data-testid="text-balance">0</span>
              <strong>Exp:</strong> <span className="wallet-exposure" data-testid="text-exposure">0</span>
            </a>
          </li>
        </ul>
      </header>

      <div className="app-body">
        <div className="sidebar">
          <nav className="sidebar-nav">
            <ul className="nav">
              <li className="nav-item">
                <Link href="/" className="nav-link">
                  <i className="nav-icon fas fa-tachometer-alt fa-inverse"></i> Dashboard
                </Link>
              </li>
              <li className="nav-item">
                <Link href="/users" className="nav-link">
                  <i className="nav-icon fas fa-users fa-inverse"></i> Users
                </Link>
              </li>
              <li className="nav-item">
                <Link href="/position" className="nav-link">
                  <i className="nav-icon fas fa-funnel-dollar fa-inverse"></i> Current Position
                </Link>
              </li>
              <li className="nav-item">
                <Link href="/report" className="nav-link">
                  <i className="nav-icon fas fa-money-check fa-inverse"></i> Reports
                </Link>
              </li>
              <li className="nav-item">
                <Link href="/lock" className="nav-link">
                  <i className="nav-icon fas fa-unlock-alt fa-inverse"></i> Bet Lock
                </Link>
              </li>
              <li className="nav-item">
                <Link href="/star" className="nav-link">
                  <i className="nav-icon fas fa-star fa-inverse"></i> Star Casino
                </Link>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/casino/world">
                  <i className="nav-icon fas fa-globe fa-inverse"></i> World Casino
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="/casino/betfair">
                  <i className="nav-icon fas fa-globe fa-inverse"></i> BetFair Games
                </a>
              </li>

              <li className={`nav-item nav-dropdown ${openSportDropdown === 'soccer' ? 'open' : ''}`}>
                <a className="nav-link nav-dropdown-toggle" href="#" onClick={(e) => { e.preventDefault(); toggleSportDropdown('soccer'); }}>
                  <img src="/img/v2/soccer.svg" alt="Soccer" />
                  Soccer
                </a>
                <ul className="nav-dropdown-items" style={{ display: openSportDropdown === 'soccer' ? 'block' : 'none' }}>
                  <li className="nav-item">
                    <Link href="/markets/soccer" className="nav-link">View All Matches</Link>
                  </li>
                </ul>
              </li>

              <li className={`nav-item nav-dropdown ${openSportDropdown === 'tennis' ? 'open' : ''}`}>
                <a className="nav-link nav-dropdown-toggle" href="#" onClick={(e) => { e.preventDefault(); toggleSportDropdown('tennis'); }}>
                  <img src="/img/v2/tennis.svg" alt="Tennis" />
                  Tennis
                </a>
                <ul className="nav-dropdown-items" style={{ display: openSportDropdown === 'tennis' ? 'block' : 'none' }}>
                  <li className="nav-item">
                    <Link href="/markets/tennis" className="nav-link">View All Matches</Link>
                  </li>
                </ul>
              </li>

              <li className={`nav-item nav-dropdown ${openSportDropdown === 'cricket' ? 'open' : ''}`}>
                <a className="nav-link nav-dropdown-toggle" href="#" onClick={(e) => { e.preventDefault(); toggleSportDropdown('cricket'); }}>
                  <img src="/img/v2/cricket.svg" alt="Cricket" />
                  Cricket
                </a>
                <ul className="nav-dropdown-items" style={{ display: openSportDropdown === 'cricket' ? 'block' : 'none' }}>
                  <li className="nav-item">
                    <Link href="/markets/cricket" className="nav-link">View All Matches</Link>
                  </li>
                </ul>
              </li>

              <li className={`nav-item nav-dropdown ${openSportDropdown === 'horse' ? 'open' : ''}`}>
                <a className="nav-link nav-dropdown-toggle" href="#" onClick={(e) => { e.preventDefault(); toggleSportDropdown('horse'); }}>
                  <img src="/img/v2/horse.svg" alt="Horse Racing" />
                  Horse Race
                </a>
                <ul className="nav-dropdown-items" style={{ display: openSportDropdown === 'horse' ? 'block' : 'none' }}>
                  <li className="nav-item">
                    <Link href="/markets/horse" className="nav-link">View All Races</Link>
                  </li>
                </ul>
              </li>

              <li className={`nav-item nav-dropdown ${openSportDropdown === 'greyhound' ? 'open' : ''}`}>
                <a className="nav-link nav-dropdown-toggle" href="#" onClick={(e) => { e.preventDefault(); toggleSportDropdown('greyhound'); }}>
                  <img src="/img/v2/greyhound-racing.svg" alt="Greyhound" />
                  Greyhound
                </a>
                <ul className="nav-dropdown-items" style={{ display: openSportDropdown === 'greyhound' ? 'block' : 'none' }}>
                  <li className="nav-item">
                    <Link href="/markets/greyhound" className="nav-link">View All Races</Link>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>

          <button className="sidebar-minimizer brand-minimizer" type="button" onClick={toggleSidebar} data-testid="button-sidebar-minimizer"></button>
        </div>

        <main className="main">
          <div className="container-fluid">
            <div className="animated fadeIn">
              {children}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
