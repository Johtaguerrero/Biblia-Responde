import React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { useBibleTheme } from '../context/ThemeContext';
import { Layout } from '../constants/Colors';

interface BibleCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  variant?: 'gold-border' | 'plain' | 'leather';
}

export const BibleCard: React.FC<BibleCardProps> = ({ children, onPress, style, variant = 'plain' }) => {
  const { colors } = useBibleTheme();

  const Container = onPress ? TouchableOpacity : View;
  
  let backgroundColor = colors.surface;
  let borderColor = colors.border;
  let borderWidth = 1;

  if (variant === 'gold-border') {
    borderColor = colors.accent;
    borderWidth = 2;
  } else if (variant === 'leather') {
    backgroundColor = colors.primary;
    borderColor = colors.accent;
  }

  return (
    <Container 
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.card, 
        { backgroundColor, borderColor, borderWidth },
        style
      ]}
    >
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: Layout.spacing.lg,
    borderRadius: Layout.radius.lg,
    marginVertical: Layout.spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  }
});