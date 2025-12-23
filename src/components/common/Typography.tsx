import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { Colors, FontSize, FontWeight, LineHeight, LetterSpacing } from '../../constants/theme';

type TypographyVariant = 
  | 'hero' 
  | 'display' 
  | 'largeTitle' 
  | 'title1' 
  | 'title2' 
  | 'title3' 
  | 'headline' 
  | 'body' 
  | 'callout' 
  | 'subhead' 
  | 'footnote' 
  | 'caption' 
  | 'caption2';

type TypographyWeight = 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';
type TypographyColor = 'primary' | 'secondary' | 'tertiary' | 'disabled' | 'inverse' | 'link' | 'success' | 'warning' | 'error';

interface TypographyProps {
  children: React.ReactNode;
  variant?: TypographyVariant;
  weight?: TypographyWeight;
  color?: TypographyColor;
  align?: 'left' | 'center' | 'right' | 'justify';
  numberOfLines?: number;
  style?: TextStyle;
  onPress?: () => void;
}

export const Typography: React.FC<TypographyProps> = ({
  children,
  variant = 'body',
  weight = 'regular',
  color = 'primary',
  align = 'left',
  numberOfLines,
  style,
  onPress,
}) => {
  const getVariantStyle = (): TextStyle => {
    const variantStyles: Record<TypographyVariant, TextStyle> = {
      hero: {
        fontSize: FontSize.hero,
        lineHeight: FontSize.hero * LineHeight.tight,
        letterSpacing: LetterSpacing.tighter,
      },
      display: {
        fontSize: FontSize.display,
        lineHeight: FontSize.display * LineHeight.tight,
        letterSpacing: LetterSpacing.tighter,
      },
      largeTitle: {
        fontSize: FontSize.largeTitle,
        lineHeight: FontSize.largeTitle * LineHeight.snug,
        letterSpacing: LetterSpacing.tight,
      },
      title1: {
        fontSize: FontSize.title1,
        lineHeight: FontSize.title1 * LineHeight.snug,
        letterSpacing: LetterSpacing.tight,
      },
      title2: {
        fontSize: FontSize.title2,
        lineHeight: FontSize.title2 * LineHeight.snug,
        letterSpacing: LetterSpacing.tight,
      },
      title3: {
        fontSize: FontSize.title3,
        lineHeight: FontSize.title3 * LineHeight.normal,
        letterSpacing: LetterSpacing.normal,
      },
      headline: {
        fontSize: FontSize.headline,
        lineHeight: FontSize.headline * LineHeight.normal,
        letterSpacing: LetterSpacing.normal,
      },
      body: {
        fontSize: FontSize.body,
        lineHeight: FontSize.body * LineHeight.relaxed,
        letterSpacing: LetterSpacing.normal,
      },
      callout: {
        fontSize: FontSize.callout,
        lineHeight: FontSize.callout * LineHeight.normal,
        letterSpacing: LetterSpacing.normal,
      },
      subhead: {
        fontSize: FontSize.subhead,
        lineHeight: FontSize.subhead * LineHeight.normal,
        letterSpacing: LetterSpacing.normal,
      },
      footnote: {
        fontSize: FontSize.footnote,
        lineHeight: FontSize.footnote * LineHeight.normal,
        letterSpacing: LetterSpacing.normal,
      },
      caption: {
        fontSize: FontSize.caption,
        lineHeight: FontSize.caption * LineHeight.normal,
        letterSpacing: LetterSpacing.wide,
      },
      caption2: {
        fontSize: FontSize.caption2,
        lineHeight: FontSize.caption2 * LineHeight.normal,
        letterSpacing: LetterSpacing.wide,
      },
    };

    return variantStyles[variant];
  };

  const getColorStyle = (): TextStyle => {
    const colorStyles: Record<TypographyColor, TextStyle> = {
      primary: { color: Colors.textPrimary },
      secondary: { color: Colors.textSecondary },
      tertiary: { color: Colors.textTertiary },
      disabled: { color: Colors.textDisabled },
      inverse: { color: Colors.textInverse },
      link: { color: Colors.textLink },
      success: { color: Colors.success },
      warning: { color: Colors.warning },
      error: { color: Colors.error },
    };

    return colorStyles[color];
  };

  return (
    <Text
      style={[
        styles.base,
        getVariantStyle(),
        { fontWeight: FontWeight[weight] },
        getColorStyle(),
        { textAlign: align },
        style,
      ]}
      numberOfLines={numberOfLines}
      onPress={onPress}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});