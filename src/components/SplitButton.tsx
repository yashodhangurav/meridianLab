import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

interface SplitButtonProps {
  label?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'light';
  size?: 'default' | 'large';
  icon?: 'arrow-right' | 'arrow-down' | 'arrow-left' | 'none';
  iconOnly?: boolean;
  to?: string;
  navLink?: boolean;
  end?: boolean;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  active?: boolean;
  className?: string;
  ariaLabel?: string;
}

function renderSplitChars(text: string) {
  return Array.from(text).map((ch, idx) => (
    <span
      key={idx}
      className="char"
      style={{ ['--d' as string]: `${Math.min(idx * 0.02, 0.28)}s` }}
    >
      {ch === ' ' ? '\u00A0' : ch}
    </span>
  ));
}

export const SplitButton: React.FC<SplitButtonProps> = ({
  label = '',
  variant = 'primary',
  size = 'default',
  icon = 'arrow-right',
  iconOnly = false,
  to,
  navLink = false,
  end = false,
  href,
  onClick,
  type = 'button',
  disabled = false,
  active = false,
  className = '',
  ariaLabel,
}) => {
  const buildClasses = (isActiveState: boolean) =>
    [
      'btn',
      `btn--${variant}`,
      size === 'large' ? 'btn--large' : '',
      iconOnly ? 'btn--icon-only' : '',
      isActiveState ? 'is-active' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

  const iconEl =
    icon === 'arrow-right' ? (
      <ArrowRight strokeWidth={1.75} className="w-full h-full" />
    ) : icon === 'arrow-down' ? (
      <ArrowDown strokeWidth={1.75} className="w-full h-full" />
    ) : icon === 'arrow-left' ? (
      <ArrowLeft strokeWidth={1.75} className="w-full h-full" />
    ) : null;

  const content = (
    <>
      {!iconOnly && (
        <div className="btn__text">
          <div className="btn__chars">
            <div>{renderSplitChars(label)}</div>
            <div aria-hidden="true">{renderSplitChars(label)}</div>
          </div>
        </div>
      )}
      {icon !== 'none' && (
        <div className="btn__icon">
          <div className="btn__icon-inner">{iconEl}</div>
        </div>
      )}
    </>
  );

  if (to) {
    if (navLink) {
      return (
        <NavLink
          to={to}
          end={end}
          onClick={onClick}
          className={({ isActive }) => buildClasses(isActive || active)}
          aria-label={ariaLabel || label}
        >
          {content}
        </NavLink>
      );
    }

    return (
      <Link
        to={to}
        onClick={onClick}
        className={buildClasses(active)}
        aria-label={ariaLabel || label}
      >
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        className={buildClasses(active)}
        aria-label={ariaLabel || label}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={buildClasses(active)}
      aria-label={ariaLabel || label}
    >
      {content}
    </button>
  );
};
