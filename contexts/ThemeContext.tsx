import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  colors: {
    background: string;
    surface: string;
    primary: string;
    secondary: string;
    text: string;
    textSecondary: string;
    border: string;
    shadow: string;
    workGradient: [string, string];
    breakGradient: [string, string];
    buttonColors: {
      start: string;
      reset: string;
      switch: string;
      settings: string;
      cancel: string;
      save: string;
    };
  };
}

const lightColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  primary: '#3B82F6',
  secondary: '#6B7280',
  text: '#111827',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  shadow: 'rgba(0, 0, 0, 0.1)',
  workGradient: ['#3B82F6', '#1D4ED8'] as [string, string],
  breakGradient: ['#F59E0B', '#D97706'] as [string, string],
  buttonColors: {
    start: '#22C55E',
    reset: '#EF4444',
    switch: '#3B82F6',
    settings: '#F59E0B',
    cancel: '#6B7280',
    save: '#22C55E',
  },
};

const darkColors = {
  background: '#0F172A',
  surface: '#1E293B',
  primary: '#60A5FA',
  secondary: '#94A3B8',
  text: '#F1F5F9',
  textSecondary: '#94A3B8',
  border: '#334155',
  shadow: 'rgba(0, 0, 0, 0.3)',
  workGradient: ['#1E40AF', '#1E3A8A'] as [string, string],
  breakGradient: ['#B45309', '#92400E'] as [string, string],
  buttonColors: {
    start: '#16A34A',
    reset: '#DC2626',
    switch: '#2563EB',
    settings: '#D97706',
    cancel: '#64748B',
    save: '#16A34A',
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState<Theme>(systemColorScheme === 'dark' ? 'dark' : 'light');

  useEffect(() => {
    setTheme(systemColorScheme === 'dark' ? 'dark' : 'light');
  }, [systemColorScheme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const colors = theme === 'light' ? lightColors : darkColors;

  const value: ThemeContextType = {
    theme,
    toggleTheme,
    colors,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
