import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';
import { BibleTheme } from '../constants/Colors';

type ThemeType = 'light' | 'dark';
type FontSize = 'normal' | 'large' | 'extra';

interface ThemeContextData {
  theme: ThemeType;
  colors: typeof BibleTheme.light;
  toggleTheme: () => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  getFontScale: () => number;
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

export const BibleThemeProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState<ThemeType>(systemScheme === 'dark' ? 'dark' : 'light');
  const [fontSize, setFontSize] = useState<FontSize>('large'); // Padrão Large para idosos

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const getFontScale = () => {
    switch(fontSize) {
      case 'normal': return 1.0;
      case 'large': return 1.2;
      case 'extra': return 1.4;
      default: return 1.2;
    }
  };

  const colors = BibleTheme[theme];

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme, fontSize, setFontSize, getFontScale }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useBibleTheme = () => useContext(ThemeContext);