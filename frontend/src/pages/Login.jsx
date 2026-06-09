import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const res = await api.post('/auth/login', { email, password });
            console.log('REPONSE COMPLETE:', JSON.stringify(res.data));
            
            const { session, profile } = res.data.data;
            console.log('SESSION:', session);
            console.log('PROFILE:', profile);

            if (!profile) {
                setError('Profil non trouvé');
                return;
            }

            localStorage.setItem('token', session.access_token);
            localStorage.setItem('profile', JSON.stringify(profile));

            if (profile.role === 'admin') navigate('/admin/dashboard');
            else if (profile.role === 'professeur') navigate('/professeur/dashboard');
            else if (profile.role === 'parent') navigate('/parent/dashboard');

        } catch (err) {
            console.log('ERREUR:', err);
            setError(err.response?.data?.error || err.message || 'Erreur de connexion');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>🏫 École Gestion</h1>
                <h2 style={styles.subtitle}>Connexion</h2>

                {error && <p style={styles.error}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={styles.input}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Mot de passe"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={styles.input}
                        required
                    />
                    <button type="submit" style={styles.button}>
                        Se connecter
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f0f2f5'
    },
    card: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '400px'
    },
    title: {
        textAlign: 'center',
        color: '#1a73e8',
        marginBottom: '5px'
    },
    subtitle: {
        textAlign: 'center',
        color: '#555',
        marginBottom: '25px'
    },
    input: {
        width: '100%',
        padding: '12px',
        marginBottom: '15px',
        border: '1px solid #ddd',
        borderRadius: '5px',
        fontSize: '16px',
        boxSizing: 'border-box'
    },
    button: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        fontSize: '16px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    error: {
        color: 'red',
        textAlign: 'center',
        marginBottom: '15px',
        padding: '10px',
        backgroundColor: '#ffe6e6',
        borderRadius: '5px'
    }
};

export default Login;