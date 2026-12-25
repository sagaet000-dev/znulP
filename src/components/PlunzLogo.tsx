import React from 'react';

interface PlunzLogoProps {
  variant?: 'horizontal' | 'stacked' | 'mark';
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  className?: string;
}

export const PlunzMark: React.FC<{
  className?: string;
  inverted?: boolean;
}> = ({ className = 'w-8 h-9', inverted = false }) => {
  const cradleFill = inverted ? '#FFFFFF' : '#534D5B';
  const dropFill = '#FFEA8A';

  return (
    <svg
      viewBox="0 0 100 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sculpted matte organic cradle/pebble form matching the Plunz Labs emblem */}
      <path
        d="M52.5 8.5C43.2 7.8 35.8 14.5 29.8 24.2C20.2 39.8 12.2 55.6 13.8 72.2C15.6 91.2 31.2 104.2 49.6 104.5C65.4 104.8 79.4 95.8 86.2 79.2C87.2 76.7 85.4 74.6 83.4 76.1C76.2 81.5 67.6 83.6 59.5 80.5C49.6 76.7 45.2 66.2 47.4 56.2C49.4 47.1 56.5 41.2 62.6 32.8C67.4 26.2 66.8 15.8 60.4 11.1C58.1 9.4 55.4 8.7 52.5 8.5Z"
        fill={cradleFill}
      />
      {/* Pastel sun yellow soft droplet nestled inside the right concave hollow */}
      <path
        d="M71.8 29.6C71.1 28.4 69.5 28.4 68.9 29.6C65.4 36.8 59.2 44.5 55.8 51.6C51.7 60.1 55.3 71.1 64.4 74.1C73.4 77.1 82.8 71.2 84.3 61.9C85.7 53.3 80.2 44.2 71.8 29.6Z"
        fill={dropFill}
      />
    </svg>
  );
};

export const PlunzLogo: React.FC<PlunzLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  inverted = false,
  className = '',
}) => {
  const textColor = inverted ? 'text-white' : 'text-[#534D5B]';

  if (variant === 'mark') {
    const markSizes = {
      sm: 'w-6 h-7',
      md: 'w-8 h-9',
      lg: 'w-12 h-14',
    };
    return <PlunzMark className={`${markSizes[size]} ${className}`} inverted={inverted} />;
  }

  if (variant === 'stacked') {
    const markSizes = {
      sm: 'w-9 h-10',
      md: 'w-14 h-16',
      lg: 'w-20 h-22',
    };
    const textSizes = {
      sm: 'text-base',
      md: 'text-xl',
      lg: 'text-3xl',
    };
    return (
      <span className={`inline-flex flex-col items-center gap-2.5 select-none ${className}`}>
        <PlunzMark className={markSizes[size]} inverted={inverted} />
        <span
          className={`font-display font-medium tracking-[-0.03em] leading-none whitespace-nowrap ${textSizes[size]} ${textColor}`}
        >
          plunz labs
        </span>
      </span>
    );
  }

  const markSizes = {
    sm: 'w-6 h-7',
    md: 'w-7 h-8',
    lg: 'w-9 h-10',
  };
  const textSizes = {
    sm: 'text-[17px]',
    md: 'text-[19px]',
    lg: 'text-2xl',
  };

  return (
    <span className={`inline-flex items-center gap-2.5 select-none shrink-0 ${className}`}>
      <PlunzMark className={markSizes[size]} inverted={inverted} />
      <span
        className={`font-display font-semibold tracking-[-0.03em] leading-none whitespace-nowrap ${textSizes[size]} ${textColor}`}
      >
        plunz labs
      </span>
    </span>
  );
};
