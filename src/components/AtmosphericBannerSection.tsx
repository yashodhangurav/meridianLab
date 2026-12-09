import React from 'react';
import { AmbientLabCanvas } from './AmbientLabCanvas';

export const AtmosphericBannerSection: React.FC = () => {
  return (
    <section
      data-header-theme="light"
      className="site-section h-[72vh] min-h-[48rem] text-[#E8EFFB] overflow-clip relative"
    >
      <div className="container relative flex h-full items-center">
        <div className="absolute inset-0">
          <AmbientLabCanvas mode="banner" />
        </div>

        <div className="relative z-10 grid grid-cols-6 gap-x-10 lg:gap-x-20 w-full">
          <div className="col-span-1 flex">
            <div className="flex items-center min-w-32 min-h-32 justify-center max-w-full py-5 px-9 backdrop-blur-sm rounded-sm bg-white/10 border border-white/15 w-32">
              <span className="size-8 bg-teal-500 rounded-full" />
            </div>
          </div>
          <div className="col-span-5 md:col-span-4 flex flex-grow">
            <div className="flex items-center min-w-32 min-h-32 justify-start max-w-full py-5 px-14 backdrop-blur-sm rounded-sm bg-white/10 border border-white/15">
              <p className="mb-0 uppercase truncate w-full text-xs md:text-base tracking-wide">
                Every report verified for diagnostic clarity, reference accuracy, and patient safety.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
