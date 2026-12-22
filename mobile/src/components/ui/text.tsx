import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

const variants = {
  display: 'text-display font-bold',
  h1: 'text-h1 font-bold',
  h2: 'text-h2 font-bold',
  h3: 'text-h3 font-bold',
  h4: 'text-h4 font-bold',
  h5: 'text-h5 font-bold',
  'body-lg': 'text-body-lg font-regular',
  body: 'text-body font-regular',
  'body-sm': 'text-body-sm font-regular',
  caption: 'text-caption font-regular',
} as const;

const tones = {
  default: 'text-text',
  muted: 'text-text-muted',
  link: 'text-link',
  accent: 'text-accent-text',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
  'on-primary': 'text-on-primary',
} as const;

export type TextProps = RNTextProps & {
  variant?: keyof typeof variants;
  tone?: keyof typeof tones;
  /** Fed skrift uden at skifte tekststil (Body/Strong i Figma). */
  strong?: boolean;
};

export function Text({
  variant = 'body',
  tone = 'default',
  strong,
  className = '',
  ...rest
}: TextProps) {
  return (
    <RNText
      className={`${strong ? variants[variant].replace('font-regular', 'font-bold') : variants[variant]} ${tones[tone]} ${className}`}
      {...rest}
    />
  );
}
