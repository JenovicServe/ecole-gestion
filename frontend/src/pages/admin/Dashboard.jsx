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

    if (!stats) return <div style={{ textAlign: 'center', padding: 50 }}>Chargement...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>📊 Tableau de Bord - Admin</h1>
                <button onClick={handleLogout} style={styles.logoutBtn}>Déconnexion</button>
            </div>

            <div style={styles.grid}>
                <div style={styles.card}><h3>👨‍🎓 Élèves</h3><p style={styles.number}>{stats.nbEleves}</p></div>
                <div style={styles.card}><h3>🏫 Classes</h3><p style={styles.number}>{stats.nbClasses}</p></div>
                <div style={styles.card}><h3>👨‍🏫 Profs</h3><p style={styles.number}>{stats.nbProfs}</p></div>
                <div style={styles.card}><h3>📊 Moyenne</h3><p style={styles.number}>{stats.moyenneGenerale}/20</p></div>
            </div>

            <div style={styles.menu}>
                <button onClick={() => navigate('/admin/eleves')} style={styles.menuBtn}>👨‍🎓 Gérer les élèves</button>
                <button onClick={() => navigate('/admin/import')} style={styles.menuBtn}>📥 Importer Excel</button>
                <button onClick={() => navigate('/admin/classes')} style={styles.menuBtn}>🏫 Voir les classes</button>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '20px', maxWidth: '1000px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
    logoutBtn: { padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' },
    card: { backgroundColor: 'white', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', textAlign: 'center' },
    number: { fontSize: '36px', fontWeight: 'bold', color: '#1a73e8', margin: '10px 0' },
    menu: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' },
    menuBtn: { padding: '20px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' }
};

export default Dashboard;