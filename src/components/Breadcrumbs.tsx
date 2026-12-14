import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  rightContent?: React.ReactNode;
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  rightContent,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-12 pb-16 mb-25 border-b border-navy-800/15 ${className}`}
    >
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-6 gap-y-4 text-xs uppercase tracking-wider text-navy-800/55">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-x-6">
                {idx > 0 && (
                  <ChevronRight
                    className="w-[1.2rem] h-[1.2rem] text-navy-800/35 flex-shrink-0"
                    aria-hidden="true"
                  />
                )}
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className="hover:text-medical-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className={isLast ? 'text-navy-800 font-medium' : ''}
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {rightContent && <div className="flex items-center gap-x-8">{rightContent}</div>}
    </div>
  );
};
