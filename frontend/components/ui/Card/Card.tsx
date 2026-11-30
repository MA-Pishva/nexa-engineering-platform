'use client';

import React, { ReactNode } from 'react';
import clsx from 'clsx';
import { Link } from '@/i18n/navigation';
import styles from './Card.module.css';

type NavLinkProps = React.ComponentProps<typeof Link>;
type Href = NavLinkProps['href'];

type CardProps = {
  children: ReactNode;
  variant?: 'glass3d' | 'flat' | 'glow' | 'cosmic'; // ⬅️ new
  href?: Href;
  className?: string;
  innerClassName?: string;
  ariaLabel?: string;
};

type CardSideProps = {
  children: ReactNode;
  className?: string;
};

type CardComponent = React.FC<CardProps> & {
  Front: React.FC<CardSideProps>;
  Back: React.FC<CardSideProps>;
};

const Card = (({
  children,
  variant = 'glass3d',
  href,
  className = '',
  innerClassName = '',
  ariaLabel,
}: CardProps) => {
  if (variant === 'flat') {
    const content = (
      <div className={clsx(styles.flatCard, 'p-4', innerClassName)}>
        {children}
      </div>
    );
    return href ? (
      <Link href={href} aria-label={ariaLabel} className={clsx('block', className)}>
        {content}
      </Link>
    ) : (
      <div className={clsx('block', className)}>{content}</div>
    );
  }

  if (variant === 'glow') {
    const glowCard = (
      <div className={styles.glowCard} aria-label={ariaLabel}>
        <div className={clsx(styles.glowInner, innerClassName)}>{children}</div>
      </div>
    );

    return (
      <div className={clsx(styles.glowParent, className)}>
        {href ? (
          <Link href={href} aria-label={ariaLabel} className="block">
            {glowCard}
          </Link>
        ) : (
          glowCard
        )}
      </div>
    );
  }

  if (variant === 'cosmic') {
    const content = (
      <div className={styles.cosmicCard} aria-label={ariaLabel}>
        <div className={clsx(styles.cosmicInner, innerClassName)}>
          {children}
        </div>
      </div>
    );

    return (
      <div className={clsx(styles.cosmicParent, className)}>
        {href ? (
          <Link href={href} aria-label={ariaLabel} className="block">
            {content}
          </Link>
        ) : (
          content
        )}
      </div>
    );
  }

  const cardNode = (
    <div className={styles.c3dCard} aria-label={ariaLabel}>
      <div className={styles.c3dGlass} />
      <div className={clsx(styles.c3dInner, innerClassName)}>{children}</div>
    </div>
  );

  return (
    <div className={clsx(styles.c3dParent, className)}>
      {href ? (
        <Link href={href} className="block" aria-label={ariaLabel}>
          {cardNode}
        </Link>
      ) : (
        cardNode
      )}
    </div>
  );
}) as CardComponent;

Card.Front = ({ children, className }: CardSideProps) => (
  <div className={clsx(styles.cosmicFront, className)}>{children}</div>
);
Card.Back = ({ children, className }: CardSideProps) => (
  <div className={clsx(styles.cosmicBack, className)}>{children}</div>
);

export default Card;
