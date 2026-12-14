import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LabSettings } from '../types/lab';
import { BrandMark } from './BrandMark';
import { SplitButton } from './SplitButton';

interface FooterProps {
  settings: LabSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const navLink = (to: string, label: string, end = false) => (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) => `link ${isActive ? 'is-active' : ''}`}
    >
      {label}
    </NavLink>
  );

  return (
    <footer
      data-header-theme="light"
      className="w-full relative z-[30] bg-navy-900 text-[#E8EFFB] flex flex-col px-20 pt-40 lg:min-h-[65vh]"
    >
      <div className="bg-navy-900 relative z-2 border-b border-navy-950 flex-grow flex flex-col">
        <div className="pb-20 flex-grow flex flex-col gap-y-40 mb-60 lg:mb-0 lg:grid md:grid-cols-12 md:gap-x-20">
          {/* Col 1-4 */}
          <div className="mb-20 lg:mb-0 col-span-4">
            <div className="relative">
              <p className="mb-10 uppercase opacity-35 text-xs">Clinician Updates</p>
              <form onSubmit={handleSubscribe} className="relative">
                <div className="form-control">
                  <input
                    placeholder="Clinician Email*"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subscribed) setSubscribed(false);
                    }}
                    className="lab-underline-input light !pr-130 !py-16"
                  />
                </div>
                <div className="absolute bottom-8 right-0">
                  <SplitButton type="submit" label="Notify" variant="light" />
                </div>
              </form>
              {subscribed && (
                <p className="mt-12 text-sm text-teal-100">
                  Email captured locally for alert preferences.
                </p>
              )}
            </div>
          </div>

          {/* Col 7-8: Workspace */}
          <div className="col-start-6 laptop:col-start-7 col-span-2">
            <p className="uppercase opacity-35 mb-16 text-xs">Workspace</p>
            <ul className="space-y-6">
              <li>{navLink('/', 'Landing Overview', true)}</li>
              <li>{navLink('/dashboard', 'Dashboard')}</li>
              <li>{navLink('/patients', 'Patients')}</li>
              <li>{navLink('/tests', 'Test Catalog')}</li>
              <li>{navLink('/reports', 'Lab Reports')}</li>
              <li>{navLink('/schedule', 'Appointments')}</li>
            </ul>
          </div>

          {/* Col 9-10: Operations */}
          <div className="col-span-2">
            <p className="uppercase opacity-35 mb-16 text-xs">Operations</p>
            <ul className="space-y-6">
              <li>{navLink('/patients/new', 'Register Patient')}</li>
              <li>{navLink('/settings', 'Doctors & Settings')}</li>
              <li>{navLink('/protocols', 'Protocols & FAQs')}</li>
            </ul>
          </div>

          {/* Col 11-12: Laboratory */}
          <div className="col-span-3 laptop:col-span-2">
            <p className="uppercase opacity-35 mb-16 text-xs">Laboratory</p>
            <div className="max-w-[22rem] mb-10 text-sm opacity-85">
              <p className="mb-4">{settings.labName || 'Meridian Lab'}</p>
              <p className="mb-0 text-xs opacity-70">
                {settings.address || 'Configure address in Settings'}
              </p>
            </div>
            {settings.email ? (
              <a className="link link--underline text-sm" href={`mailto:${settings.email}`}>
                {settings.email}
              </a>
            ) : (
              <Link className="link link--underline text-sm" to="/settings">
                Configure in Settings
              </Link>
            )}
          </div>
        </div>

        <div className="opacity-40 mb-20 flex flex-col gap-y-16 lg:grid lg:grid-cols-12 lg:gap-x-20 leading-none text-sm">
          <div className="lg:order-last col-span-3 laptop:col-span-2 lg:justify-self-end">
            {settings.cliaId || 'MySQL Connected API'}
          </div>
          <div className="col-span-4 col-start-6 laptop:col-start-7">
            <ul className="list-colon">
              <li>
                <Link to="/protocols" className="link">
                  Protocols &amp; FAQs
                </Link>
              </li>
              <li>
                <Link to="/settings" className="link">
                  Lab Settings
                </Link>
              </li>
            </ul>
          </div>
          <div className="lg:order-first col-span-4">
            <p className="mb-0">©2026. meridian//lab. Diagnostic Lab Report Manager.</p>
          </div>
        </div>
      </div>

      <div className="mt-auto text-navy-950 pt-20 overflow-clip -mx-20 px-20">
        <BrandMark size="xl" />
      </div>
    </footer>
  );
};
