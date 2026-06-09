import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Eleves() {
    const [eleves, setEleves] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [filtreClasse, setFiltreClasse] = useState('');
    const [newEleve, setNewEleve] = useState({
        nom: '', prenom: '', date_naissance: '', sexe: 'M', classe_id: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        fetchEleves();
        fetchClasses();
    }, []);

    const fetchEleves = async () => {
        try {
            const res = await api.get('/eleves');
            setEleves(res.data.data);
        } catch (err) {
            console.error('Erreur:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchClasses = async () => {
        try {
            const res = await api.get('/classes');
            setClasses(res.data.data);
        } catch (err) {
            console.error('Erreur classes:', err);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await api.post('/eleves', newEleve);
            setNewEleve({ nom: '', prenom: '', date_naissance: '', sexe: 'M', classe_id: '' });
            setShowForm(false);
            fetchEleves();
        } catch (err) {
            alert('Erreur: ' + (err.response?.data?.error || 'Impossible d\'ajouter'));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Désactiver cet élève ?')) {
            try {
                await api.delete(`/eleves/${id}`);
                fetchEleves();
            } catch (err) {
                alert('Erreur lors de la désactivation');
            }
        }
    };

    const handleHardDelete = async (id) => {
        if (window.confirm('SUPPRIMER DÉFINITIVEMENT cet élève et toutes ses notes ? Cette action est irréversible !')) {
            try {
                await api.delete(`/eleves/${id}/hard`);
                fetchEleves();
            } catch (err) {
                alert('Erreur lors de la suppression');
            }
        }
    };

    const handleReactiver = async (id) => {
        try {
            await api.put(`/eleves/${id}/reactiver`);
            fetchEleves();
        } catch (err) {
            alert('Erreur lors de la réactivation');
        }
    };

    const elevesFiltres = eleves.filter(e => {
        const matchSearch = (e.nom + ' ' + e.prenom + ' ' + e.matricule).toLowerCase().includes(search.toLowerCase());
        const matchClasse = !filtreClasse || e.classe_id === filtreClasse;
        return matchSearch && matchClasse;
    });

    if (loading) return <div style={styles.loading}>Chargement...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button onClick={() => navigate('/admin/dashboard')} style={styles.backBtn}>Retour</button>
                <h1>Gestion des Élèves</h1>
                <button onClick={() => setShowForm(!showForm)} style={styles.addBtn}>
                    {showForm ? 'Annuler' : 'Ajouter un élève'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleAdd} style={styles.form}>
                    <h3>Ajouter un élève</h3>
                    <div style={styles.formGrid}>
                        <input placeholder="Nom *" value={newEleve.nom} onChange={e => setNewEleve({...newEleve, nom: e.target.value})} style={styles.input} required />
                        <input placeholder="Prénom" value={newEleve.prenom} onChange={e => setNewEleve({...newEleve, prenom: e.target.value})} style={styles.input} />
                        <input type="date" value={newEleve.date_naissance} onChange={e => setNewEleve({...newEleve, date_naissance: e.target.value})} style={styles.input} />
                        <select value={newEleve.sexe} onChange={e => setNewEleve({...newEleve, sexe: e.target.value})} style={styles.input}>
                            <option value="M">Masculin</option>
                            <option value="F">Féminin</option>
                        </select>
                        <select value={newEleve.classe_id} onChange={e => setNewEleve({...newEleve, classe_id: e.target.value})} style={styles.input} required>
                            <option value="">Choisir une classe</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                        </select>
                        <button type="submit" style={styles.submitBtn}>Enregistrer</button>
                    </div>
                </form>
            )}

            <div style={styles.filters}>
                <input placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} style={styles.searchInput} />
                <select value={filtreClasse} onChange={e => setFiltreClasse(e.target.value)} style={styles.filterSelect}>
                    <option value="">Toutes les classes</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
            </div>

            <p style={styles.count}>{elevesFiltres.length} élève(s)</p>

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th>Matricule</th>
                        <th>Nom</th>
                        <th>Prénom</th>
                        <th>Sexe</th>
                        <th>Classe</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {elevesFiltres.map(e => (
                        <tr key={e.id} style={{ backgroundColor: e.statut === 'inactif' ? '#ffe6e6' : 'white' }}>
                            <td>{e.matricule}</td>
                            <td style={{ fontWeight: 'bold' }}>{e.nom}</td>
                            <td>{e.prenom}</td>
                            <td>{e.sexe}</td>
                            <td>{e.classes?.nom || '-'}</td>
                            <td>
                                <span style={{ 
                                    color: e.statut === 'actif' ? '#28a745' : '#dc3545',
                                    fontWeight: 'bold'
                                }}>
                                    {e.statut}
                                </span>
                            </td>
                            <td>
                                {e.statut === 'actif' ? (
                                    <>
                                        <button onClick={() => handleDelete(e.id)} style={styles.deleteBtn}>Désactiver</button>
                                        <button onClick={() => handleHardDelete(e.id)} style={styles.hardDeleteBtn}>Supprimer</button>
                                    </>
                                ) : (
                                    <button onClick={() => handleReactiver(e.id)} style={styles.reactivateBtn}>Réactiver</button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

const styles = {
    container: { padding: '20px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial' },
    loading: { textAlign: 'center', padding: 50, fontSize: 18 },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    backBtn: { padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
    addBtn: { padding: '12px 24px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 'bold' },
    form: { backgroundColor: 'white', padding: 20, borderRadius: 10, marginBottom: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
    formGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 10 },
    input: { padding: 10, border: '1px solid #ddd', borderRadius: 5, fontSize: 14 },
    submitBtn: { padding: 10, backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontWeight: 'bold' },
    filters: { display: 'flex', gap: 10, marginBottom: 15 },
    searchInput: { flex: 1, padding: 10, border: '1px solid #ddd', borderRadius: 5, fontSize: 14 },
    filterSelect: { padding: 10, border: '1px solid #ddd', borderRadius: 5, fontSize: 14 },
    count: { color: '#666', marginBottom: 10 },
    table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 10, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
    deleteBtn: { backgroundColor: '#ffc107', color: '#000', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' },
    hardDeleteBtn: { backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer', fontSize: 12, marginLeft: 5, fontWeight: 'bold' },
    reactivateBtn: { backgroundColor: '#28a745', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' }
};

export default Eleves;