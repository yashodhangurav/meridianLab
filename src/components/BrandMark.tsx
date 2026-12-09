import React from 'react';

interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'xl';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', size = 'sm' }) => {
  if (size === 'xl') {
    return (
      <div
        className={`select-none font-medium tracking-[-0.055em] leading-[0.82] flex items-center justify-between w-full ${className}`}
        aria-label="meridian//lab"
      >
        <span className="text-[11.5vw] lg:text-[13.5rem] xl:text-[16.5rem]">meridian</span>
        <span className="inline-flex items-center mx-[1vw]" aria-hidden="true">
          <svg
            viewBox="0 0 565 680"
            className="h-[10vw] lg:h-[12rem] xl:h-[14.5rem] w-auto"
            fill="none"
          >
            <path d="M303 0H413L111 680H0L303 0Z" fill="currentColor" />
            <path d="M455 0H565L263 680H152L455 0Z" fill="currentColor" />
          </svg>
        </span>
        <span className="text-[11.5vw] lg:text-[13.5rem] xl:text-[16.5rem]">lab</span>
      </div>
    );
  }

  const textSize = size === 'md' ? 'text-[2.2rem]' : 'text-[1.6rem]';
  const slashHeight = size === 'md' ? 'h-[1.9rem]' : 'h-[1.45rem]';

  return (
    <span
      className={`inline-flex items-center font-medium tracking-[-0.045em] leading-none select-none ${textSize} ${className}`}
    >
      <span>meridian</span>
      <svg
        viewBox="0 0 565 680"
        className={`${slashHeight} w-auto mx-[0.22rem] text-medical-500`}
        fill="none"
        aria-hidden="true"
      >
        <path d="M303 0H413L111 680H0L303 0Z" fill="currentColor" />
        <path d="M455 0H565L263 680H152L455 0Z" fill="currentColor" />
      </svg>
      <span>lab</span>
    </span>
  );
};
