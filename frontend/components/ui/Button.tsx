'use client';

import React, { ReactNode } from 'react';
import clsx from 'clsx';
import { Link } from '@/i18n/navigation';

type NavLinkProps = React.ComponentProps<typeof Link>;
type Href = NavLinkProps['href'];

type ButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  href?: Href;
  variant: 'nav_icon' | 'cta_blue' | 'cta_emerald';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
};

const Button = ({
  children,
  href,
  onClick,
  type = 'button',
  variant,
  disabled = false,
  className = '',
  ariaLabel,
}: ButtonProps) => {
  const base =
    'inline-flex items-center justify-center select-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0';

  const variantClasses: Record<ButtonProps['variant'], string> = {
    nav_icon: clsx(
      'relative group rounded-full p-2 px-3',
      'text-white',
      'transform-gpu transition-all duration-300 will-change-transform',
      'hover:-translate-y-2 hover:scale-110 hover:text-cyan-300 active:scale-95'
    ),

    cta_blue: clsx(
      'relative overflow-hidden rounded-md px-4 py-2 font-medium group',
      'bg-blue-900 text-amber-50',
      'border border-blue-300 border-b-4',
      'hover:brightness-150 hover:border-t-4 hover:border-b',
      'active:opacity-75',
      'transition-colors duration-300'
    ),

    cta_emerald: clsx(
      'relative inline-block p-px font-semibold leading-6',
      'bg-white rounded-2xl shadow-xl shadow-sky-200 border border-sky-100',
      'transition-all duration-300 ease-in-out hover:scale-105 active:scale-95 hover:shadow-blue-300',
      'group'
    ),
  };

  const classes = clsx(base, variantClasses[variant], className);

  const ctaSweep =
    variant === 'cta_blue' ? (
      <span
        aria-hidden
        className="
          bg-blue-400 shadow-blue-400
          absolute -top-[150%] left-0 inline-flex
          w-80 h-[5px] rounded-md opacity-50
          group-hover:top-[150%] duration-500
          shadow-[0_0_10px_10px_rgba(59,130,246,0.3)]
        "
      />
    ) : null;

  const blueOutline =
    variant === 'cta_emerald' ? (
      <span
        aria-hidden
        className="
          absolute inset-0 rounded-2xl
          bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500
          p-[2px] opacity-0 transition-opacity duration-300
          group-hover:opacity-100
        "
      />
    ) : null;

  const content =
    variant === 'cta_blue' ? (
      <>
        {ctaSweep}
        {children}
      </>
    ) : variant === 'cta_emerald' ? (
      <>
        {blueOutline}
        <span
          className="
            relative z-10 block px-6 py-3 rounded-2xl
            bg-white text-blue-800 antialiased font-semibold
            transition-colors duration-200
            ring-0
          group-hover:bg-white group-hover:text-black
          "
        >
          {children}
        </span>
      </>
    ) : (
      <>{children}</>
    );

  const node = href ? (
    <Link href={href} className={classes} onClick={onClick} aria-label={ariaLabel}>
      {content}
    </Link>
  ) : (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );

  return <>{node}</>;
};

export default Button;
