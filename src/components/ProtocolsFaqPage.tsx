import React from 'react';
import { CLINICAL_FAQS } from '../data/clinicalFaqs';
import { Breadcrumbs } from './Breadcrumbs';
import { SplitButton } from './SplitButton';

export const ProtocolsFaqPage: React.FC = () => {
  return (
    <section className="site-section bg-white/55 overflow-clip min-h-screen text-navy-800">
      <div className="container pt-25 lg:pt-30">
        <Breadcrumbs
          items={[
            { label: 'Overview', to: '/' },
            { label: 'Protocols & FAQs' },
          ]}
        />

        <div className="md:grid md:grid-cols-2 md:gap-x-20">
          {/* Left Sticky Column matching glyphic.bio/faqs */}
          <div className="pt-20 mb-80 md:mb-0 relative">
            <div className="md:sticky md:top-70">
              <h1 className="h1 md:pr-1/10 text-navy-800 mb-30">
                Clinical Protocols
                <br />
                &amp; Frequently Asked Questions
              </h1>
              <div className="flex flex-wrap gap-10">
                <SplitButton
                  label="Back to Dashboard"
                  variant="secondary"
                  icon="arrow-left"
                  to="/dashboard"
                />
                <SplitButton
                  label="Open Settings"
                  variant="outline"
                  to="/settings"
                />
              </div>
            </div>
            <span className="hidden md:block w-1 bottom-0 absolute -top-20 right-0 bg-current opacity-20" />
          </div>

          {/* Right Editorial Content Column matching glyphic.bio/faqs */}
          <div className="relative md:pt-20 md:pl-20">
            <div className="absolute top-12 right-0 hidden lg:block">
              <SplitButton
                label="Scroll"
                variant="outline"
                icon="arrow-down"
                href="#faq-content"
                className="opacity-25 hover:opacity-80"
              />
            </div>

            <div className="mb-60 lg:mb-140">
              <div className="mb-20 h3 max-w-400">
                Standard operating procedures for specimen custody, automated reference flagging, and
                CLIA-compliant diagnostic reporting.
              </div>
            </div>

            <div className="relative pt-20 md:pt-10 pb-100 lg:pb-160" id="faq-content">
              <span className="tl !w-auto !-left-20 !-right-20 !opacity-20 md:!right-0" />
              <div className="wysiwyg">
                {CLINICAL_FAQS.map((item) => (
                  <div key={item.question}>
                    <h2>{item.question}</h2>
                    <p>{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
