import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { useBibleTheme } from '../context/ThemeContext';
import { Layout } from '../constants/Colors';

interface Props {
  title: string;
  onPress: () => void;
  icon?: React.ReactNode;
  variant?: 'primary' | 'outline' | 'ghost';
  loading?: boolean;
  style?: ViewStyle;
}

export const BibleButton: React.FC<Props> = ({ title, onPress, icon, variant = 'primary', loading, style }) => {
  const { colors, getFontScale } = useBibleTheme();
  const fontScale = getFontScale();

  const isPrimary = variant === 'primary';
  const isGhost = variant === 'ghost';

  return (
    <TouchableOpacity 
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.7}
      style={[
        styles.button,
        { 
          backgroundColor: isPrimary ? colors.primary : 'transparent',
          borderColor: isGhost ? 'transparent' : colors.accent,
          borderWidth: isGhost ? 0 : (isPrimary ? 0 : 2),
          height: Layout.buttonHeight * (fontScale > 1.2 ? 1.1 : 1), // Cresce um pouco se a fonte for muito grande
        },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <>
          {icon}
          <Text style={[
            styles.text, 
            { 
              color: isPrimary ? '#F4EAD5' : (isGhost ? colors.textSecondary : colors.text),
              marginLeft: icon ? 12 : 0,
              fontSize: 18 * fontScale
            }
          ]}>
            {title.toUpperCase()}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Layout.radius.md,
    marginVertical: Layout.spacing.sm,
    width: '100%',
    paddingHorizontal: 16,
  },
  text: {
    fontWeight: 'bold',
    letterSpacing: 1,
    fontFamily: 'Inter-Bold', // Será carregada no _layout
  }
});