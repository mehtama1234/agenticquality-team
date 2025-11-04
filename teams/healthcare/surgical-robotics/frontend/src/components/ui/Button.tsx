import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'link';
  size?: 'xs' | 'sm' | 'default' | 'lg' | 'icon';
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
}

const getVariantClasses = (variant: ButtonProps['variant']) => {
  switch (variant) {
    case 'primary':
      return 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm hover:shadow-md';
    case 'secondary':
      return 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400';
    case 'outline':
      return 'border border-purple-600 text-purple-600 hover:bg-purple-50 hover:border-purple-700';
    case 'ghost':
      return 'text-gray-700 hover:bg-gray-100 hover:text-gray-900';
    case 'link':
      return 'text-purple-600 underline-offset-4 hover:underline hover:text-purple-700';
    default:
      return 'bg-purple-600 text-white hover:bg-purple-700 shadow-sm hover:shadow-md';
  }
};

const getSizeClasses = (size: ButtonProps['size']) => {
  switch (size) {
    case 'xs':
      return 'h-7 px-2.5 text-xs';
    case 'sm':
      return 'h-8 px-3 text-sm';
    case 'lg':
      return 'h-11 px-6 text-lg';
    case 'icon':
      return 'h-10 w-10';
    default:
      return 'h-10 px-4 py-2 text-base';
  }
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    className = '',
    variant = 'primary',
    size = 'default',
    fullWidth = false,
    leftIcon,
    children,
    ...props
  }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]';
    const variantClasses = getVariantClasses(variant);
    const sizeClasses = getSizeClasses(size);
    const widthClasses = fullWidth ? 'w-full' : '';

    const classes = `${baseClasses} ${variantClasses} ${sizeClasses} ${widthClasses} ${className}`.trim();

    return (
      <button
        className={classes}
        ref={ref}
        {...props}
      >
        {leftIcon && <span className="mr-2">{leftIcon}</span>}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';