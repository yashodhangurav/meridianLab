import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { SplitButton } from './SplitButton';

const NAV_ITEMS: { label: string; to: string }[] = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Patients', to: '/patients' },
  { label: 'Tests', to: '/tests' },
  { label: 'Reports', to: '/reports' },
  { label: 'Schedule', to: '/schedule' },
  { label: 'Protocols', to: '/protocols' },
  { label: 'Settings', to: '/settings' },
];

export const Header: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const { pathname } = useLocation();

  // Close mobile drawer on route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const darkSections = document.querySelectorAll<HTMLElement>('[data-header-theme="light"]');
      let nextTheme: 'dark' | 'light' = 'dark';
      darkSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 40 && rect.bottom >= 40) {
          nextTheme = 'light';
        }
      });
      setTheme(nextTheme);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  return (
    <>
      <header
        className={`w-full fixed left-0 top-0 z-50 header ${menuOpen ? 'menu--active' : ''}`}
        data-theme={theme}
      >
        <div className="container pt-20 lg:pt-10 pb-10 flex justify-between items-center gap-x-16 h-60 lg:h-50 z-10 relative">
          <div className="flex flex-shrink-0">
            <Link
              className="btn btn--secondary header-logo"
              to="/"
              aria-label="Meridian Diagnostic Lab Manager Home"
            >
              <div className="btn__text">
                <BrandMark size="sm" />
              </div>
            </Link>
          </div>

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex justify-between items-center gap-x-14 flex-grow justify-end"
          >
            <ul className="flex items-center gap-x-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.to} className="relative">
                  <SplitButton
                    label={item.label}
                    variant="secondary"
                    icon="none"
                    to={item.to}
                    navLink
                  />
                </li>
              ))}
            </ul>

            <div className="flex-shrink-0">
              <SplitButton
                label="Register Patient"
                variant="secondary"
                icon="arrow-right"
                to="/patients/new"
                navLink
              />
            </div>
          </nav>

          <div className="lg:hidden flex items-center gap-x-8">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="relative size-32 flex justify-center items-center rounded-xs text-current group backdrop-blur-sm bg-navy-800/10 border border-white/20"
            >
              <span
                className={`absolute w-14 h-[0.15rem] bg-current transition-transform duration-300 ${
                  menuOpen ? 'rotate-45 translate-y-0' : '-translate-y-[0.3rem]'
                }`}
              />
              <span
                className={`absolute w-14 h-[0.15rem] bg-current transition-transform duration-300 ${
                  menuOpen ? '-rotate-45 translate-y-0' : 'translate-y-[0.3rem]'
                }`}
              />
            </button>
          </div>

          <span className="bl !opacity-20 !w-auto right-0 mx-20 hidden lg:block" />
        </div>
      </header>

      {/* Mobile Full-Screen Drawer matching Glyphic clip-path navigation */}
      <nav
        aria-label="Mobile Navigation"
        className={`fixed inset-0 z-40 bg-clinical-surface text-navy-800 pt-90 px-20 pb-30 flex flex-col justify-between lg:hidden mobile-drawer ${
          menuOpen ? 'is-open' : ''
        }`}
      >
        <div className="flex flex-col gap-y-8 pt-10 overflow-y-auto">
          <p className="text--dot uppercase text-xs opacity-60 mb-6">Lab Navigation</p>
          <NavLink
            to="/"
            end
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `h2 py-10 border-b border-navy-800/15 flex items-center justify-between ${
                isActive ? 'text-medical-600 font-medium' : ''
              }`
            }
          >
            <span>Overview</span>
            <span className="text-sm opacity-50">→</span>
          </NavLink>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `h2 py-10 border-b border-navy-800/15 flex items-center justify-between ${
                  isActive ? 'text-medical-600 font-medium' : ''
                }`
              }
            >
              <span>{item.label}</span>
              <span className="text-sm opacity-50">→</span>
            </NavLink>
          ))}
        </div>

        <div className="pt-20">
          <SplitButton
            label="Register New Patient"
            variant="primary"
            size="large"
            className="w-full"
            to="/patients/new"
            onClick={() => setMenuOpen(false)}
          />
        </div>
      </nav>
    </>
  );
};
