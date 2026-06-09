import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

function ThemeToggle() {
    const { dark, toggle } = useTheme();

    return (
        <button onClick={toggle} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px',
            backgroundColor: dark ? '#2d3436' : '#f5f6fa', color: dark ? '#fdcb6e' : '#636e72',
            border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 25, cursor: 'pointer',
            fontWeight: 600, fontSize: 13, transition: '0.3s'
        }}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
            {dark ? 'Clair' : 'Sombre'}
        </button>
    );
}

export default ThemeToggle;