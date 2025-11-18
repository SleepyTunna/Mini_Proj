import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CompassLogo from './CompassLogo';
import '../styles/modern-theme.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { path: '/', label: 'Home', icon: 'fa-home' },
    { path: '/career-path', label: 'Career Paths', icon: 'fa-road' },
    { path: '/roadmap', label: 'Roadmap', icon: 'fa-map' },
    { path: '/flowchart', label: 'Flowchart', icon: 'fa-project-diagram' }
  ];

  return (
    <nav className={`navbar-modern ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center group">
            <div className="mr-3 transform transition-transform duration-300 group-hover:scale-110">
              <CompassLogo className="w-12 h-12" />
            </div>
            <h1 className="text-2xl font-bold text-gradient heading-medium" style={{ color: 'var(--accent-color)' }}>
              Student Compass
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navItems.map((item, index) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 relative overflow-hidden ${
                  location.pathname === item.path
                    ? 'text-[var(--accent-color)] bg-[var(--bg-tertiary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--accent-color)] hover:bg-[var(--bg-tertiary)]'
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
                data-animate="fade-in"
              >
                <i className={`fas ${item.icon} text-sm`}></i>
                <span className="font-semibold">{item.label}</span>
                {location.pathname === item.path && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: 'var(--accent-color)' }}></div>
                )}
              </Link>
            ))}
          </div>

          <button
            className="md:hidden focus:outline-none transition-all duration-300 p-2 rounded-lg"
            style={{ color: 'var(--text-secondary)' }}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
          </button>
        </div>

        {/* Mobile Menu */}
        <div 
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="py-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-3 rounded-lg flex items-center space-x-3 transition-all duration-300 ${
                    location.pathname === item.path
                      ? 'text-[var(--accent-color)] bg-[var(--bg-tertiary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--accent-color)] hover:bg-[var(--bg-tertiary)]'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <i className={`fas ${item.icon} w-5`}></i>
                  <span className="font-semibold">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;