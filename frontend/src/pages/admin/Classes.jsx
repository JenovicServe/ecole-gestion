import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Classes() {
    const [classes, setClasses] = useState([]);
    const [selectedClasse, setSelectedClasse] = useState(null);
    const [eleves, setEleves] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await api.get('/classes');
            setClasses(res.data.data || []);
        } catch (err) {
            console.error('Erreur:', err);
        } finally {
            setLoading(false);
        }
    };

    const voirEleves = async (classeId, classeNom) => {
        try {
            const res = await api.get(`/eleves/classe/${classeId}`);
            setSelectedClasse({ id: classeId, nom: classeNom, eleves: res.data.data || [] });
        } catch (err) {
            console.error('Erreur:', err);
        }
    };

    const fermerModal = () => {
        setSelectedClasse(null);
    };

    if (loading) return <div style={styles.loading}>Chargement...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button onClick={() => navigate('/admin/dashboard')} style={styles.backBtn}>Retour</button>
                <h1>Gestion des Classes</h1>
                <p>{classes.length} classes</p>
            </div>

            <div style={styles.grid}>
                {classes.map(c => (
                    <div key={c.id} style={styles.card} onClick={() => voirEleves(c.id, c.nom)}>
                        <h3>{c.nom}</h3>
                        <p>Niveau : {c.niveau}</p>
                        <p>Capacite : {c.capacite} eleves</p>
                        <button style={styles.voirBtn}>Voir les eleves</button>
                    </div>
                ))}
            </div>

            {selectedClasse && (
                <div style={styles.overlay} onClick={fermerModal}>
                    <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2>Eleves de {selectedClasse.nom}</h2>
                        <button onClick={fermerModal} style={styles.closeBtn}>Fermer</button>
                        
                        {selectedClasse.eleves.length === 0 ? (
                            <p>Aucun eleve</p>
                        ) : (
                            <>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Matricule</th>
                                            <th>Nom</th>
                                            <th>Prenom</th>
                                            <th>Sexe</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedClasse.eleves.map(e => (
                                            <tr key={e.id}>
                                                <td>{e.matricule}</td>
                                                <td><b>{e.nom}</b></td>
                                                <td>{e.prenom}</td>
                                                <td>{e.sexe}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <p>Total : {selectedClasse.eleves.length} eleve(s)</p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '20px', maxWidth: '1200px', margin: '0 auto' },
    loading: { textAlign: 'center', padding: 50 },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #1a73e8', paddingBottom: 15 },
    backBtn: { padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 },
    card: { backgroundColor: 'white', padding: 20, borderRadius: 12, boxShadow: '0 4px 15px rgba(0,0,0,0.1)', cursor: 'pointer', borderTop: '4px solid #1a73e8', textAlign: 'center' },
    voirBtn: { padding: '8px 16px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', marginTop: 10 },
    overlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modal: { backgroundColor: 'white', padding: 30, borderRadius: 12, width: '80%', maxWidth: 700, maxHeight: '80%', overflowY: 'auto' },
    closeBtn: { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '8px 15px', borderRadius: 5, cursor: 'pointer', marginBottom: 15 },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: 10 }
};

export default Classes;