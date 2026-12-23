import { createContext, useContext, ReactNode, useEffect } from 'react';

type ThemeContextType = {
  theme: 'dark';
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextType>(null!);

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.body.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  }, []);

  const toggle = () => {};

  return (
    <ThemeContext.Provider value={{ theme: 'dark', toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
