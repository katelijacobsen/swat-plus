import { View, type ViewProps } from 'react-native';

const variants = {
  default: 'bg-surface border-width-default border-border',
  subtle: 'bg-surface-2',
} as const;

export type CardProps = ViewProps & {
  variant?: keyof typeof variants;
  className?: string;
};

export function Card({ variant = 'default', className = '', ...rest }: CardProps) {
  return (
    <View
      className={`gap-space-sm rounded-lg p-space-md ${variants[variant]} ${className}`}
      {...rest}
    />
  );
}
