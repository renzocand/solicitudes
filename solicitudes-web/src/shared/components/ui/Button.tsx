import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'danger' | 'ghost' | 'dark';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white',
  danger:  'bg-red-600  hover:bg-red-700  text-white',
  ghost:   'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50',
  dark:    'bg-gray-700 hover:bg-gray-800 text-white',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className = '', children, ...rest }: Props) {
  return (
    <button
      className={`px-4 py-2 rounded-md text-sm font-medium ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
