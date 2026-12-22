import { Pressable, type PressableProps } from 'react-native';

import { Text } from '@/components/ui/text';

const variants = {
  primary: {
    container: 'bg-primary active:bg-primary-hover',
    label: 'on-primary',
  },
  secondary: {
    container: 'bg-secondary active:opacity-90',
    label: 'on-primary',
  },
  outline: {
    container: 'border-width-default border-border-strong bg-transparent active:bg-surface-2',
    label: 'default',
  },
  ghost: {
    container: 'bg-transparent active:bg-surface-2',
    label: 'link',
  },
  danger: {
    container: 'bg-danger active:opacity-90',
    label: 'on-primary',
  },
} as const;

const sizes = {
  md: 'h-control-md px-space-lg',
  sm: 'h-control-sm px-space-md',
} as const;

export type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
};

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  disabled,
  className = '',
  ...rest
}: ButtonProps) {
  const v = variants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      className={`flex-row items-center justify-center rounded-md ${sizes[size]} ${v.container} ${
        disabled ? 'opacity-disabled' : ''
      } ${className}`}
      {...rest}>
      <Text variant={size === 'sm' ? 'body-sm' : 'body'} tone={v.label} strong>
        {label}
      </Text>
    </Pressable>
  );
}
