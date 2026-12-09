import React, { useState } from 'react';
import { LabSettings } from '../types/lab';
import { BrandMark } from './BrandMark';
import { SplitButton } from './SplitButton';

interface FooterProps {
  settings: LabSettings;
  onNavigate: (route: 'home' | 'faqs', anchor?: string) => void;
  onOpenSettings: () => void;
  onOpenStaff: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigate,
  onOpenSettings,
  onOpenStaff,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      data-header-theme="light"
      className="w-full relative z-[30] bg-navy-900 text-[#E8EFFB] flex flex-col px-20 pt-40 lg:min-h-[75vh]"
    >
      <div className="bg-navy-900 relative z-2 border-b border-navy-950 flex-grow flex flex-col">
        <div className="pb-20 flex-grow flex flex-col gap-y-40 mb-80 lg:mb-0 lg:grid md:grid-cols-12 md:gap-x-20">
          {/* Col 1-4: Clinician Dispatch Subscribe */}
          <div className="mb-20 lg:mb-0 col-span-4">
            <div className="relative">
              <p className="mb-10 uppercase opacity-35 text-xs">Clinician Alert Dispatch</p>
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
                  <SplitButton type="submit" label="Subscribe" variant="light" />
                </div>
              </form>
              {subscribed && (
                <p className="mt-12 text-sm text-teal-100">
                  Subscribed to critical lab threshold digests.
                </p>
              )}
            </div>
          </div>

          {/* Col 7-8: Workspace */}
          <div className="col-start-6 laptop:col-start-7 col-span-2">
            <p className="uppercase opacity-35 mb-16 text-xs">Workspace</p>
            <ul className="space-y-6">
              <li>
                <a
                  href="/#dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home', 'dashboard');
                  }}
                  className="link"
                >
                  Dashboard
                </a>
              </li>
              <li>
                <a
                  href="/#patients"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home', 'patients');
                  }}
                  className="link"
                >
                  Patients & Tests
                </a>
              </li>
              <li>
                <a
                  href="/#reports"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home', 'reports');
                  }}
                  className="link"
                >
                  Lab Reports
                </a>
              </li>
              <li>
                <a
                  href="/#contact-us"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('home', 'contact-us');
                  }}
                  className="link"
                >
                  Appointments
                </a>
              </li>
            </ul>
          </div>

          {/* Col 9-10: Clinical Operations */}
          <div className="col-span-2">
            <p className="uppercase opacity-35 mb-16 text-xs">Operations</p>
            <ul className="space-y-6">
              <li>
                <button type="button" onClick={onOpenStaff} className="link">
                  Doctors & Technicians
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenSettings} className="link">
                  Laboratory Settings
                </button>
              </li>
              <li>
                <a
                  href="/faqs"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('faqs');
                  }}
                  className="link"
                >
                  Protocols & FAQs
                </a>
              </li>
            </ul>
          </div>

          {/* Col 11-12: Laboratory Info */}
          <div className="col-span-3 laptop:col-span-2">
            <p className="uppercase opacity-35 mb-16 text-xs">Laboratory</p>
            <div className="max-w-[22rem] mb-10 text-sm opacity-85">
              <p className="mb-4">{settings.labName}</p>
              <p className="mb-0">{settings.address}</p>
            </div>
            <a className="link link--underline text-sm" href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
          </div>
        </div>

        {/* Bottom Legal / Links Row */}
        <div className="opacity-40 mb-20 flex flex-col gap-y-16 lg:grid lg:grid-cols-12 lg:gap-x-20 leading-none text-sm">
          <div className="lg:order-last col-span-3 laptop:col-span-2 lg:justify-self-end">
            {settings.cliaId}
          </div>
          <div className="col-span-4 col-start-6 laptop:col-start-7">
            <ul className="list-colon">
              <li>
                <a
                  href="/faqs"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('faqs');
                  }}
                  className="link"
                >
                  Protocols & FAQs
                </a>
              </li>
              <li>
                <button type="button" onClick={onOpenSettings} className="link">
                  Lab Settings
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenStaff} className="link">
                  Staff Roster
                </button>
              </li>
            </ul>
          </div>
          <div className="lg:order-first col-span-4">
            <p className="mb-0">©2026. meridian//lab. Diagnostic Lab Report Manager.</p>
          </div>
        </div>
      </div>

      {/* Monumental Embossed Footer Wordmark matching Glyphic Footer */}
      <div className="mt-auto text-navy-950 pt-20 overflow-clip -mx-20 px-20">
        <BrandMark size="xl" />
      </div>
    </footer>
  );
};
