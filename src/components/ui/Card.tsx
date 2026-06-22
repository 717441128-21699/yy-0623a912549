import React from 'react';
import { cn } from '@/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className, hover = false, glow = false }) => {
  return (
    <div
      className={cn(
        'bg-gradient-card backdrop-blur-sm border border-dark-500 rounded-xl shadow-card-dark transition-all duration-300',
        hover && 'hover:border-dark-400 hover:shadow-lg hover:-translate-y-0.5',
        glow && 'hover:shadow-glow-primary/20',
        className
      )}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

Card.Header = ({ children, className }: CardHeaderProps) => (
  <div className={cn('px-5 py-4 border-b border-dark-500', className)}>
    {children}
  </div>
);

interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

Card.Body = ({ children, className }: CardBodyProps) => (
  <div className={cn('p-5', className)}>
    {children}
  </div>
);

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

Card.Footer = ({ children, className }: CardFooterProps) => (
  <div className={cn('px-5 py-4 border-t border-dark-500', className)}>
    {children}
  </div>
);

export default Card;
