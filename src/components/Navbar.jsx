import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { 
  FaSearch, 
  FaBell, 
  FaUserCircle, 
  FaBriefcase, 
  FaBuilding, 
  FaFileAlt,
  FaUsers,
  FaChartLine,
  FaChevronDown,
  FaHome,
  FaDoorOpen,
  FaEye
} from "react-icons/fa";

const linkClass = "block px-3 py-2 rounded-lg hover:bg-blue-50 text-gray-700 aria-[current=page]:bg-gradient-to-r aria-[current=page]:from-blue-500 aria-[current=page]:to-sky-400 aria-[current=page]:text-white font-medium transition-colors";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  // Detect scroll for glassmorphism effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Public navigation links (visible to everyone)
  const publicLinks = [
    { to: "/", label: "Home", icon: <FaHome className="text-lg" /> },
    { to: "/public-jobs", label: "Browse Jobs", icon: <FaEye className="text-lg" /> },
    
    { to: "/about", label: "About", icon: <FaBuilding className="text-lg" /> },
  ];

  // Job Seeker navigation links (only visible when logged in as job seeker)
  const seekerLinks = [
    { to: "/dashboard", label: "Dashboard", icon: <FaChartLine className="text-lg" /> },
    { to: "/jobs", label: "Job Board", icon: <FaBriefcase className="text-lg" /> },
    { to: "/applications", label: "Applications", icon: <FaFileAlt className="text-lg" /> },
    { to: "/cv", label: "CV Builder", icon: <FaFileAlt className="text-lg" /> },
    { to: "/account", label: "Account", icon: <FaUserCircle className="text-lg" /> },
  ];

  const employerLinks = [
    { to: "/employer/dashboard", label: "Dashboard", icon: <FaChartLine className="text-lg" /> },
    { to: "/employer/post-job", label: "Post Job", icon: <FaBriefcase className="text-lg" /> },
    { to: "/employer/manage-jobs", label: "Manage Jobs", icon: <FaBuilding className="text-lg" /> },
    { to: "/employer/applications", label: "Applications", icon: <FaUsers className="text-lg" /> },
    { to: "/employer/account", label: "Account", icon: <FaUserCircle className="text-lg" /> },
  ];

  const adminLinks = [
    { to: "/admin/dashboard", label: "Dashboard", icon: <FaChartLine className="text-lg" /> },
    { to: "/admin/users", label: "Users", icon: <FaUsers className="text-lg" /> },
    { to: "/admin/approve-employers", label: "Approve Employers", icon: <FaBuilding className="text-lg" /> },
    { to: "/admin/cv-templates", label: "CV Templates", icon: <FaFileAlt className="text-lg" /> },
  ];

  // Determine which links to show based on user role and authentication
  const getNavigationLinks = () => {
    if (!user || !user.role) {
      return publicLinks;
    }
    
    switch(user.role) {
      case "ADMIN":
        return adminLinks;
      case "EMPLOYER":
        return employerLinks;
      case "JOB_SEEKER":
        return seekerLinks;
      default:
        return publicLinks;
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setUserMenuOpen(false);
    setMenuOpen(false);
  };

  const getRoleDisplay = (role) => {
    if (!role) return "Guest";
    
    const roles = {
      "JOB_SEEKER": "Job Seeker",
      "EMPLOYER": "Employer",
      "ADMIN": "Administrator"
    };
    return roles[role] || role;
  };

  const getUserInitial = () => {
    if (!user || !user.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  const getUsername = () => {
    if (!user || !user.email) return "User";
    return user.email.split('@')[0];
  };

  const getUserEmail = () => {
    if (!user || !user.email) return "Not logged in";
    return user.email;
  };

  const navigationLinks = getNavigationLinks();
  const isAuthenticated = user && user.role;

  return (
    <header 
      className={`border-b sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/80 backdrop-blur-lg shadow-lg border-sky-100/50' 
          : 'bg-white shadow-sm border-gray-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className={`h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-sky-400 flex items-center justify-center transition-all duration-300 ${
                isScrolled ? 'shadow-lg shadow-sky-200' : 'shadow-md'
              }`}>
                <span className="text-white font-bold text-xl">🧭</span>
              </div>
              <div>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent">
                  Career Compass
                </span>
                <p className="text-xs text-gray-500 -mt-1">Career Platform</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navigationLinks.slice(0, 4).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                    isActive
                      ? `bg-gradient-to-r from-blue-500 to-sky-400 text-white ${
                          isScrolled ? 'shadow-lg shadow-sky-200/50' : 'shadow-md'
                        }`
                      : `text-gray-700 hover:text-blue-600 ${
                          isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'
                        }`
                  }`
                }
              >
                {link.icon}
                <span>{link.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Side - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Search Icon */}
            <NavLink
              to={!isAuthenticated ? "/public-jobs" : 
                   user.role === "JOB_SEEKER" ? "/jobs" : 
                   user.role === "EMPLOYER" ? "/employer/manage-jobs" : "/admin/users"}
              className={`p-2 rounded-lg text-gray-600 hover:text-blue-600 transition-all duration-300 ${
                isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'
              }`}
              title="Search Jobs"
            >
              <FaSearch />
            </NavLink>
            
            

            {/* User Menu / Auth Buttons */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={`flex items-center space-x-3 px-4 py-2 rounded-lg transition-all duration-300 ${
                    isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'
                  }`}
                >
                  <div className={`h-8 w-8 rounded-full bg-gradient-to-r from-blue-500 to-sky-400 flex items-center justify-center text-white font-semibold transition-all duration-300 ${
                    isScrolled ? 'shadow-md shadow-sky-200/50' : ''
                  }`}>
                    {getUserInitial()}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900">{getUsername()}</p>
                    <p className="text-xs text-gray-500">{getRoleDisplay(user.role)}</p>
                  </div>
                  <FaChevronDown className={`text-gray-400 transition-transform duration-300 ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* User Dropdown */}
                {userMenuOpen && (
                  <div className={`absolute right-0 mt-2 w-64 rounded-xl shadow-xl py-2 z-50 transition-all duration-300 border ${
                    isScrolled 
                      ? 'bg-white/95 backdrop-blur-lg border-sky-100/50' 
                      : 'bg-white border-gray-100'
                  }`}>
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{getUserEmail()}</p>
                      <p className="text-xs text-gray-500 mt-1">{getRoleDisplay(user.role)}</p>
                    </div>
                    
                    {navigationLinks.map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        className={`flex items-center space-x-3 px-4 py-3 text-gray-700 transition-colors ${
                          isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <div className="text-blue-500">{link.icon}</div>
                        <span>{link.label}</span>
                      </Link>
                    ))}
                    
                    <div className="border-t border-gray-100 pt-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-3 w-full hover:bg-red-50 text-red-600 transition-colors"
                      >
                        <FaDoorOpen />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `px-4 py-2 font-medium rounded-lg transition-all duration-300 ${
                      isActive
                        ? `text-blue-700 ${isScrolled ? 'bg-sky-50/70' : 'bg-blue-50'}`
                        : `text-blue-600 hover:text-blue-700 ${isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'}`
                    }`
                  }
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    `px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-all duration-300 ${
                      isActive
                        ? `bg-gradient-to-r from-blue-600 to-sky-500 text-white ${isScrolled ? 'shadow-lg shadow-sky-200/50' : 'shadow-sm'}`
                        : `bg-gradient-to-r from-blue-500 to-sky-400 text-white ${isScrolled ? 'shadow-lg shadow-sky-200/50' : 'shadow-sm'}`
                    }`
                  }
                >
                  Get Started
                </NavLink>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className={`md:hidden p-2 rounded-lg transition-all duration-300 ${
              isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'
            }`}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg
              className="w-6 h-6 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={`md:hidden border-t shadow-lg transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/95 backdrop-blur-lg border-sky-100/50' 
            : 'bg-white border-gray-100'
        }`}>
          <div className="px-4 pt-4 pb-6 space-y-1">
            {/* Navigation Links */}
            {navigationLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-all duration-300 ${
                    isActive
                      ? `bg-gradient-to-r from-blue-500 to-sky-400 text-white ${isScrolled ? 'shadow-md shadow-sky-200/50' : ''}`
                      : `text-gray-700 ${isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'}`
                  }`
                }
                onClick={() => setMenuOpen(false)}
              >
                <div className={link.label === "Home" ? "text-lg" : ""}>
                  {link.icon}
                </div>
                <span>{link.label}</span>
              </NavLink>
            ))}

            {/* Auth Links */}
            {!isAuthenticated ? (
              <div className="pt-4 space-y-2">
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `block px-4 py-3 text-center rounded-lg font-medium transition-all duration-300 ${
                      isActive
                        ? `${isScrolled ? 'bg-sky-50/70' : 'bg-blue-50'} text-blue-600`
                        : `text-blue-600 ${isScrolled ? 'hover:bg-sky-50/70' : 'hover:bg-blue-50'}`
                    }`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    `block px-4 py-3 text-center rounded-lg font-medium hover:opacity-90 transition-all duration-300 ${
                      isActive
                        ? `bg-gradient-to-r from-blue-600 to-sky-500 text-white ${isScrolled ? 'shadow-lg shadow-sky-200/50' : 'shadow-sm'}`
                        : `bg-gradient-to-r from-blue-500 to-sky-400 text-white ${isScrolled ? 'shadow-lg shadow-sky-200/50' : 'shadow-sm'}`
                    }`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  Get Started
                </NavLink>
              </div>
            ) : (
              <div className="pt-4 border-t border-gray-100 space-y-2">
                <div className={`px-4 py-3 rounded-lg transition-all duration-300 ${
                  isScrolled ? 'bg-sky-50/70' : 'bg-blue-50'
                }`}>
                  <p className="text-sm font-medium text-gray-900">{getUserEmail()}</p>
                  <p className="text-xs text-gray-500 mt-1">{getRoleDisplay(user.role)}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-3 bg-red-50 text-red-600 font-medium rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center space-x-2"
                >
                  <FaDoorOpen />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
