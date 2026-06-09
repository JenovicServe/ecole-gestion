import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function DashboardParent() {
    const [enfants, setEnfants] = useState([]);
    const [selectedEnfant, setSelectedEnfant] = useState(null);
    const [bulletins, setBulletins] = useState({});
    const [selectedTrimestre, setSelectedTrimestre] = useState('1');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const profile = JSON.parse(localStorage.getItem('profile') || '{}');

    useEffect(() => {
        fetchEnfants();
    }, []);

    const fetchEnfants = async () => {
        try {
            const res = await api.get(`/parents/enfants/${profile.id}`);
            setEnfants(res.data.data || []);
        } catch (err) {
            console.error('Erreur:', err);
        } finally {
            setLoading(false);
        }
    };

    const voirBulletin = async (enfantId, trimestre) => {
        try {
            const res = await api.get(`/notes/bulletin/${enfantId}/${trimestre}`);
            setBulletins({ ...bulletins, [`${enfantId}-${trimestre}`]: res.data.data });
        } catch (err) {
            console.error('Erreur bulletin:', err);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (loading) return <div style={styles.loading}>Chargement...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>Espace Parent</h1>
                <div>
                    <span style={styles.parentName}>{profile.nom_complet}</span>
                    <button onClick={handleLogout} style={styles.logoutBtn}>Deconnexion</button>
                </div>
            </div>

            {enfants.length === 0 ? (
                <div style={styles.emptyState}>
                    <p>Aucun enfant lie a votre compte.</p>
                    <p>Veuillez contacter l'administration.</p>
                </div>
            ) : (
                <div style={styles.grid}>
                    {enfants.map(enfant => (
                        <div key={enfant.id} style={styles.card}>
                            <h3>{enfant.nom} {enfant.prenom}</h3>
                            <p style={styles.info}>Matricule: {enfant.matricule}</p>
                            <p style={styles.info}>Classe: {enfant.classes?.nom || '-'}</p>
                            <p style={styles.info}>Niveau: {enfant.classes?.niveau || '-'}</p>

                            <div style={styles.trimestreSelect}>
                                <select value={selectedTrimestre} onChange={e => setSelectedTrimestre(e.target.value)} style={styles.select}>
                                    <option value="1">Trimestre 1</option>
                                    <option value="2">Trimestre 2</option>
                                    <option value="3">Trimestre 3</option>
                                </select>
                                <button onClick={() => voirBulletin(enfant.id, selectedTrimestre)} style={styles.bulletinBtn}>
                                    Voir le bulletin
                                </button>
                            </div>

                            {bulletins[`${enfant.id}-${selectedTrimestre}`] && (
                                <div style={styles.bulletin}>
                                    <h4>Bulletin - T{selectedTrimestre}</h4>
                                    <table style={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Matiere</th>
                                                <th>Coeff</th>
                                                <th>Note</th>
                                                <th>Appreciation</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bulletins[`${enfant.id}-${selectedTrimestre}`].notes?.map(n => (
                                                <tr key={n.id}>
                                                    <td>{n.matieres?.nom}</td>
                                                    <td>{n.matieres?.coefficient}</td>
                                                    <td style={{ fontWeight: 'bold', color: n.note >= 10 ? '#28a745' : '#dc3545' }}>{n.note}/20</td>
                                                    <td>{n.appreciation || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <div style={styles.moyenne}>
                                        Moyenne: <span style={{ fontSize: 24, color: '#1a73e8' }}>{bulletins[`${enfant.id}-${selectedTrimestre}`].moyenne}/20</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '20px', maxWidth: '1000px', margin: '0 auto', fontFamily: 'Arial' },
    loading: { textAlign: 'center', padding: 50, fontSize: 18 },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, borderBottom: '2px solid #1a73e8', paddingBottom: 15 },
    parentName: { marginRight: 15, fontWeight: 'bold', color: '#1a73e8' },
    logoutBtn: { padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    emptyState: { textAlign: 'center', padding: 60, color: '#888', fontSize: 18 },
    grid: { display: 'grid', gridTemplateColumns: '1fr', gap: 20 },
    card: { backgroundColor: 'white', padding: 25, borderRadius: 12, boxShadow: '0 4px 15px rgba(0,0,0,0.1)', borderTop: '4px solid #1a73e8' },
    info: { color: '#666', marginBottom: 5 },
    trimestreSelect: { display: 'flex', gap: 10, marginTop: 15, marginBottom: 15 },
    select: { padding: 8, border: '1px solid #ddd', borderRadius: 5, fontSize: 14 },
    bulletinBtn: { padding: '10px 20px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontWeight: 'bold' },
    bulletin: { marginTop: 15, padding: 15, backgroundColor: '#f8f9fa', borderRadius: 8 },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: 10 },
    moyenne: { textAlign: 'right', marginTop: 15, fontWeight: 'bold', fontSize: 18 }
};

export default DashboardParent;