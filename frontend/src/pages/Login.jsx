import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { BookOpen, Mail, Lock, LogIn } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import { useTheme } from '../context/ThemeContext';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { dark } = useTheme();

    const handleSubmit = async (e) => {
        e.preventDefault(); setError('');
        try {
            const res = await api.post('/auth/login', { email, password });
            const { session, profile } = res.data.data;
            if (!profile) { setError('Profil non trouvé'); return; }
            localStorage.setItem('token', session.access_token);
            localStorage.setItem('profile', JSON.stringify(profile));
            if (profile.role === 'admin') navigate('/admin/dashboard');
            else if (profile.role === 'professeur') navigate('/professeur/dashboard');
            else if (profile.role === 'parent') navigate('/parent/dashboard');
        } catch (err) { setError('Email ou mot de passe incorrect'); }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', transition: '0.3s' }}>
            <div style={{ backgroundColor: dark ? '#1e1e30' : '#fff', padding: '50px 40px', borderRadius: 16, boxShadow: dark ? '0 10px 40px rgba(0,0,0,0.4)' : '0 10px 40px rgba(0,0,0,0.08)', width: 420, textAlign: 'center' }}>
                <div style={{ position: 'absolute', top: 20, right: 20 }}><ThemeToggle /></div>
                <div style={{ marginBottom: 15 }}><BookOpen size={40} color="#1a73e8" /></div>
                <h1 style={{ fontSize: 26, color: dark ? '#e0e0e0' : '#1a1a2e', marginBottom: 5 }}>EduManage</h1>
                <p style={{ color: dark ? '#aaa' : '#888', marginBottom: 25 }}>Connectez-vous à votre espace</p>
                {error && <div style={{ backgroundColor: '#ffeaea', color: '#d63031', padding: 12, borderRadius: 8, marginBottom: 15, fontSize: 14 }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, backgroundColor: dark ? '#2d3436' : '#f5f6fa', padding: '12px 15px', borderRadius: 10, marginBottom: 15 }}>
                        <Mail size={18} color={dark ? '#aaa' : '#888'} />
                        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', flex: 1, fontSize: 15, color: dark ? '#e0e0e0' : '#333' }} required />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, backgroundColor: dark ? '#2d3436' : '#f5f6fa', padding: '12px 15px', borderRadius: 10, marginBottom: 15 }}>
                        <Lock size={18} color={dark ? '#aaa' : '#888'} />
                        <input type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', flex: 1, fontSize: 15, color: dark ? '#e0e0e0' : '#333' }} required />
                    </div>
                    <button type="submit" style={{ width: '100%', padding: 14, backgroundColor: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 10, fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 'bold' }}>
                        <LogIn size={18} /> Se connecter
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;