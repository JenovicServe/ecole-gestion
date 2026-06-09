import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Dashboard() {
    const [stats, setStats] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await api.get('/stats');
            setStats(res.data.data);
        } catch (err) {
            console.error('Erreur stats:', err);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (!stats) return <div style={{ textAlign: 'center', padding: 50, fontSize: '18px' }}>⏳ Chargement...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>📊 Tableau de Bord - Admin</h1>
                <button onClick={handleLogout} style={styles.logoutBtn}>🚪 Déconnexion</button>
            </div>

            <div style={styles.grid}>
                <div style={styles.card}>
                    <h3>👨‍🎓 Élèves</h3>
                    <p style={styles.number}>{stats.nbEleves}</p>
                </div>
                <div style={styles.card}>
                    <h3>🏫 Classes</h3>
                    <p style={styles.number}>{stats.nbClasses}</p>
                </div>
                <div style={styles.card}>
                    <h3>👨‍🏫 Profs</h3>
                    <p style={styles.number}>{stats.nbProfs}</p>
                </div>
                <div style={styles.card}>
                    <h3>📊 Moyenne</h3>
                    <p style={styles.number}>{stats.moyenneGenerale}/20</p>
                </div>
            </div>

            <div style={styles.menu}>
                <button onClick={() => navigate('/admin/eleves')} style={styles.menuBtn}>
                    👨‍🎓 Gérer les élèves
                </button>
                <button onClick={() => navigate('/admin/import')} style={styles.menuBtn}>
                    📥 Importer Excel
                </button>
                <button onClick={() => navigate('/admin/classes')} style={styles.menuBtn}>
                    🏫 Voir les classes
                </button>
            </div>

            <div style={styles.footer}>
                <p>© 2026 - École Gestion | Par Jenovic Kanyinda</p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        padding: '30px',
        maxWidth: '1100px',
        margin: '0 auto',
        fontFamily: 'Arial, sans-serif'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        borderBottom: '2px solid #1a73e8',
        paddingBottom: '15px'
    },
    logoutBtn: {
        padding: '10px 20px',
        backgroundColor: '#dc3545',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: 'bold'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px',
        marginBottom: '30px'
    },
    card: {
        backgroundColor: 'white',
        padding: '25px',
        borderRadius: '12px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
        textAlign: 'center',
        borderTop: '4px solid #1a73e8'
    },
    number: {
        fontSize: '42px',
        fontWeight: 'bold',
        color: '#1a73e8',
        margin: '10px 0'
    },
    menu: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '20px',
        marginBottom: '30px'
    },
    menuBtn: {
        padding: '25px',
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        fontSize: '18px',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: '0.3s',
        boxShadow: '0 4px 10px rgba(26,115,232,0.3)'
    },
    footer: {
        textAlign: 'center',
        color: '#888',
        marginTop: '40px',
        padding: '20px',
        borderTop: '1px solid #eee'
    }
};

export default Dashboard;