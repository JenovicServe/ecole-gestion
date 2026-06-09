import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

    useEffect(() => {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
        document.body.style.backgroundColor = dark ? '#1a1a2e' : '#f5f6fa';
        document.body.style.color = dark ? '#e0e0e0' : '#2d3436';
    }, [dark]);

    return (
        <ThemeContext.Provider value={{ dark, toggle: () => setDark(!dark) }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);