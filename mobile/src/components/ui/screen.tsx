import { ScrollView, View, type ViewProps } from 'react-native';

export type ScreenProps = ViewProps & {
  /** Gør indholdet scrollbart (lister, lange skærme). */
  scroll?: boolean;
  className?: string;
};

/** Fælles ramme for alle skærme: baggrund, sidemargin og afstand mellem sektioner. */
export function Screen({ scroll, className = '', children, ...rest }: ScreenProps) {
  if (scroll) {
    return (
      <ScrollView className="flex-1 bg-bg" contentContainerClassName={`gap-space-md p-space-lg ${className}`}>
        {children}
      </ScrollView>
    );
  }
  return (
    <View className={`flex-1 gap-space-md bg-bg p-space-lg ${className}`} {...rest}>
      {children}
    </View>
  );
}
