import React, { createContext, useContext, useEffect, useState } from 'react';

const GlobalThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(GlobalThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Initialize from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('j4turf:theme:mode');
      if (saved !== null) {
        return saved === 'dark';
      }
    }
    // Default to dark mode
    return true;
  });

  // Persist theme preference to localStorage
  useEffect(() => {
    localStorage.setItem('j4turf:theme:mode', isDarkMode ? 'dark' : 'light');
    
    // Optional: Apply to document class for global CSS
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const value = {
    isDarkMode,
    setIsDarkMode,
    toggleTheme,
  };

  return (
    <GlobalThemeContext.Provider value={value}>
      {children}
    </GlobalThemeContext.Provider>
  );
};
