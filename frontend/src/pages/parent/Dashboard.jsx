import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function DashboardParent() {
    const [enfants, setEnfants] = useState([]);
    const [bulletins, setBulletins] = useState({});
    const [selectedTrimestre, setSelectedTrimestre] = useState('1');
    const [loading, setLoading] = useState(true);
    const [showProfil, setShowProfil] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const profile = JSON.parse(localStorage.getItem('profile') || '{}');

    const [profilForm, setProfilForm] = useState({
        nom_complet: profile.nom_complet || '',
        telephone: profile.telephone || '',
        new_password: ''
    });

    useEffect(() => { fetchEnfants(); }, []);

    const fetchEnfants = async () => {
        try {
            const res = await api.get(`/parents/enfants/${profile.id}`);
            setEnfants(res.data.data || []);
        } catch (err) { console.error('Erreur:', err); }
        finally { setLoading(false); }
    };

    const voirBulletin = async (enfantId, trimestre) => {
        try {
            const res = await api.get(`/notes/bulletin/${enfantId}/${trimestre}`);
            setBulletins({ ...bulletins, [`${enfantId}-${trimestre}`]: res.data.data });
        } catch (err) { console.error('Erreur bulletin:', err); }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put('/auth/profile', profilForm);
            const updated = { ...profile, nom_complet: profilForm.nom_complet, telephone: profilForm.telephone };
            localStorage.setItem('profile', JSON.stringify(updated));
            setMessage('Profil mis a jour !');
            setShowProfil(false);
        } catch (err) { setMessage('Erreur mise a jour'); }
    };

    const handleLogout = () => { localStorage.clear(); navigate('/'); };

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

            <button onClick={() => setShowProfil(!showProfil)} style={styles.profilBtn}>
                {showProfil ? 'Annuler' : 'Modifier mon profil'}
            </button>

            {showProfil && (
                <form onSubmit={handleUpdateProfile} style={styles.form}>
                    <input placeholder="Nom complet" value={profilForm.nom_complet} onChange={e => setProfilForm({...profilForm, nom_complet: e.target.value})} style={styles.input} required />
                    <input placeholder="Telephone" value={profilForm.telephone} onChange={e => setProfilForm({...profilForm, telephone: e.target.value})} style={styles.input} />
                    <input placeholder="Nouveau mot de passe (laisser vide si inchangé)" type="password" value={profilForm.new_password} onChange={e => setProfilForm({...profilForm, new_password: e.target.value})} style={styles.input} />
                    <button type="submit" style={styles.saveBtn}>Enregistrer</button>
                </form>
            )}

            {message && <p style={styles.success}>{message}</p>}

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
                                <button onClick={() => voirBulletin(enfant.id, selectedTrimestre)} style={styles.bulletinBtn}>Voir le bulletin</button>
                            </div>

                            {bulletins[`${enfant.id}-${selectedTrimestre}`] && (
                                <div style={styles.bulletin}>
                                    <h4>Bulletin - T{selectedTrimestre}</h4>
                                    <table style={styles.table}>
                                        <thead><tr><th>Matiere</th><th>Coeff</th><th>Note</th><th>Appreciation</th></tr></thead>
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
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #1a73e8', paddingBottom: 15 },
    parentName: { marginRight: 15, fontWeight: 'bold', color: '#1a73e8' },
    logoutBtn: { padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    profilBtn: { padding: '10px 20px', backgroundColor: '#17a2b8', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', marginBottom: 20 },
    form: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20, backgroundColor: '#f8f9fa', padding: 15, borderRadius: 8 },
    input: { padding: 10, border: '1px solid #ddd', borderRadius: 5, fontSize: 14 },
    saveBtn: { padding: '10px 20px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontWeight: 'bold' },
    success: { padding: 10, backgroundColor: '#d4edda', color: '#155724', borderRadius: 5, marginBottom: 10, fontWeight: 'bold' },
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