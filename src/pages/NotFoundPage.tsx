import React from 'react';
import { useLocation } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SplitButton } from '../components/SplitButton';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const NotFoundPage: React.FC = () => {
  const { pathname } = useLocation();
  useDocumentTitle('404 Page Not Found — Meridian Diagnostics');

  return (
    <section className="site-section bg-white/55 relative overflow-clip min-h-screen text-navy-800 flex items-center">
      <div className="container pt-25 lg:pt-30 pb-100">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: '404 Not Found' },
          ]}
        />

        <div className="py-40 md:py-60 max-w-[72rem]">
          <p className="text--dot uppercase text-xs text-status-error mb-15">Route Not Found</p>
          <div className="h1 h1--large text-navy-800 mb-20">404</div>
          <h1 className="h2 text-navy-800 mb-14">
            We couldn&apos;t locate the clinical workspace at{' '}
            <code className="px-8 py-2 rounded-xs bg-navy-800/10 text-medical-600 text-lg font-normal">
              {pathname}
            </code>
            .
          </h1>
          <p className="text-base text-navy-800/70 max-w-[52rem] mb-30">
            Verify the URL or use the links below to return to the laboratory operations dashboard,
            patient directory, or diagnostic reports.
          </p>

          <div className="flex flex-wrap gap-12">
            <SplitButton
              label="Go to Dashboard"
              variant="primary"
              size="large"
              to="/dashboard"
            />
            <SplitButton
              label="Landing Overview"
              variant="secondary"
              size="large"
              to="/"
              icon="arrow-left"
            />
            <SplitButton
              label="Patients Registry"
              variant="outline"
              size="large"
              to="/patients"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
