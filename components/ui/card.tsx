import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glow' | 'glass';
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  variant = 'default', 
  className = '', 
  ...props 
}) => {
  const variants = {
    default: "bg-card border border-border text-card-foreground",
    glow: "bg-card/80 border border-primary/20 hover:border-primary/50 hover:shadow-[0_0_20px_rgba(251,191,36,0.1)] transition-all duration-300",
    glass: "bg-background/40 backdrop-blur-md border border-white/10",
  };

  return (
    <div 
      className={`rounded-xl overflow-hidden ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};