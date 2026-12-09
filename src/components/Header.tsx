import React, { useEffect, useState } from 'react';
import { BrandMark } from './BrandMark';
import { SplitButton } from './SplitButton';

interface HeaderProps {
  currentRoute: 'home' | 'faqs';
  onNavigate: (route: 'home' | 'faqs', anchor?: string) => void;
  onOpenRegistration: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  onOpenRegistration,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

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

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Dashboard', anchor: 'dashboard' },
    { label: 'Patients', anchor: 'patients' },
    { label: 'Reports', anchor: 'reports' },
    { label: 'Schedule', anchor: 'contact-us' },
  ];

  const handleLinkClick = (e: React.MouseEvent, anchor?: string, route: 'home' | 'faqs' = 'home') => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(route, anchor);
  };

  return (
    <>
      <header
        className={`w-full fixed left-0 top-0 z-50 header ${menuOpen ? 'menu--active' : ''}`}
        data-theme={theme}
      >
        <div className="container pt-20 lg:pt-10 pb-10 flex justify-between items-center lg:grid lg:gap-x-20 lg:grid-cols-3 laptop:grid-cols-2 h-60 lg:h-50 z-10 relative">
          <div className="flex">
            <a
              className="btn btn--secondary header-logo"
              href="/"
              onClick={(e) => handleLinkClick(e, 'top', 'home')}
              aria-label="Meridian Diagnostic Lab Manager Home"
            >
              <div className="btn__text">
                <BrandMark size="sm" />
              </div>
            </a>
          </div>

          <div className="hidden lg:flex justify-between items-center col-span-2 laptop:col-span-1">
            <ul role="menu" className="flex gap-x-3">
              {navItems.map((item) => (
                <li key={item.anchor} className="relative">
                  <SplitButton
                    label={item.label}
                    variant="secondary"
                    icon="none"
                    href={`/#${item.anchor}`}
                    onClick={(e) => handleLinkClick(e, item.anchor, 'home')}
                  />
                </li>
              ))}
              <li className="relative">
                <SplitButton
                  label="Protocols"
                  variant="secondary"
                  icon="none"
                  href="/faqs"
                  active={currentRoute === 'faqs'}
                  onClick={(e) => handleLinkClick(e, undefined, 'faqs')}
                />
              </li>
            </ul>

            <div>
              <SplitButton
                label="Register Patient"
                variant="secondary"
                icon="arrow-right"
                onClick={onOpenRegistration}
              />
            </div>
          </div>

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
      <div
        className={`fixed inset-0 z-40 bg-clinical-surface text-navy-800 pt-90 px-20 pb-30 flex flex-col justify-between lg:hidden mobile-drawer ${
          menuOpen ? 'is-open' : ''
        }`}
      >
        <div className="flex flex-col gap-y-12 pt-20">
          <p className="text--dot uppercase text-xs opacity-60 mb-10">Lab Navigation</p>
          {navItems.map((item) => (
            <a
              key={item.anchor}
              href={`/#${item.anchor}`}
              onClick={(e) => handleLinkClick(e, item.anchor, 'home')}
              className="h2 py-12 border-b border-navy-800/15 flex items-center justify-between"
            >
              <span>{item.label}</span>
              <span className="text-sm opacity-50">→</span>
            </a>
          ))}
          <a
            href="/faqs"
            onClick={(e) => handleLinkClick(e, undefined, 'faqs')}
            className="h2 py-12 border-b border-navy-800/15 flex items-center justify-between"
          >
            <span>Protocols & FAQs</span>
            <span className="text-sm opacity-50">→</span>
          </a>
        </div>

        <div className="pt-20">
          <SplitButton
            label="Register New Patient"
            variant="primary"
            size="large"
            className="w-full"
            onClick={() => {
              setMenuOpen(false);
              onOpenRegistration();
            }}
          />
        </div>
      </div>
    </>
  );
};
