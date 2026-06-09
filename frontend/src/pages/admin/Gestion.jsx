import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Gestion() {
    const [tab, setTab] = useState('professeurs');
    const [professeurs, setProfesseurs] = useState([]);
    const [parents, setParents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [matieres, setMatieres] = useState([]);
    const [eleves, setEleves] = useState([]);
    const [assignations, setAssignations] = useState([]);
    const [message, setMessage] = useState('');
    const [showAddProf, setShowAddProf] = useState(false);
    const [showAddParent, setShowAddParent] = useState(false);
    const [editProf, setEditProf] = useState(null);
    const [selectedClasse, setSelectedClasse] = useState('');
    const [selectedMatiere, setSelectedMatiere] = useState('');
    const [profOfClasseMatiere, setProfOfClasseMatiere] = useState(null);
    const navigate = useNavigate();

    const [formProf, setFormProf] = useState({ nom_complet: '', email: '', password: '', telephone: '' });
    const [formParent, setFormParent] = useState({ nom_complet: '', email: '', telephone: '' });
    const [selectedProf, setSelectedProf] = useState('');
    const [selectedParent, setSelectedParent] = useState('');
    const [selectedEleve, setSelectedEleve] = useState('');

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        try {
            const [p, c, m, e, a, pa] = await Promise.all([
                api.get('/admin/professeurs'), api.get('/classes'), api.get('/matieres'),
                api.get('/eleves'), api.get('/admin/assignations'), api.get('/admin/parents')
            ]);
            setProfesseurs(p.data.data || []); setClasses(c.data.data || []);
            setMatieres(m.data.data || []); setEleves(e.data.data || []);
            setAssignations(a.data.data || []); setParents(pa.data.data || []);
        } catch (err) {}
    };

    const handleAddProf = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/professeurs', formProf);
            setMessage('Professeur ajoute !');
            setShowAddProf(false);
            setFormProf({ nom_complet: '', email: '', password: '', telephone: '' });
            fetchAll();
        } catch (err) { setMessage('Erreur: ' + (err.response?.data?.error || '')); }
    };

    const handleUpdateProf = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/admin/professeurs/${editProf.id}`, {
                nom_complet: formProf.nom_complet,
                telephone: formProf.telephone
            });
            setMessage('Professeur modifie !');
            setEditProf(null);
            fetchAll();
        } catch (err) { setMessage('Erreur modification'); }
    };

    const handleDeleteProf = async (id) => {
        if (!window.confirm('Supprimer ce professeur ?')) return;
        try { await api.delete(`/admin/professeurs/${id}`); fetchAll(); } catch (err) {}
    };

    const handleAddParent = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/parents', {
                nom_complet: formParent.nom_complet,
                email: formParent.email,
                telephone: formParent.telephone,
                password: 'Ecole2026'
            });
            setMessage('Parent ajoute ! Mot de passe par defaut : Ecole2026');
            setShowAddParent(false);
            setFormParent({ nom_complet: '', email: '', telephone: '' });
            fetchAll();
        } catch (err) { setMessage('Erreur: ' + (err.response?.data?.error || '')); }
    };

    const handleAssignerProf = async () => {
        if (!selectedProf || !selectedClasse || !selectedMatiere) return;
        try {
            await api.post('/admin/assigner-prof', {
                professeur_id: selectedProf,
                classe_id: selectedClasse,
                matiere_id: selectedMatiere
            });
            setMessage('Professeur assigne !');
            fetchAll();
        } catch (err) { setMessage('Erreur assignation'); }
    };

    const handleLierParent = async () => {
        if (!selectedParent || !selectedEleve) return;
        try {
            await api.post('/admin/lier-parent', {
                parent_id: selectedParent,
                eleve_id: selectedEleve
            });
            setMessage('Parent lie a l\'eleve !');
            fetchAll();
        } catch (err) { setMessage('Erreur liaison'); }
    };

    const handleDeleteAssignation = async (id) => {
        try { await api.delete(`/admin/assignation/${id}`); fetchAll(); } catch (err) {}
    };

    const voirProfClasseMatiere = () => {
        if (!selectedClasse || !selectedMatiere) return;
        const found = assignations.find(a => a.classe_id === selectedClasse && a.matiere_id === selectedMatiere);
        setProfOfClasseMatiere(found || null);
    };

    useEffect(() => { voirProfClasseMatiere(); }, [selectedClasse, selectedMatiere, assignations]);

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button onClick={() => navigate('/admin/dashboard')} style={styles.backBtn}>Retour</button>
                <h1>Gestion Avancee</h1>
            </div>

            <div style={styles.tabs}>
                {['professeurs', 'assignations', 'parents', 'eleves-parents'].map(t => (
                    <button key={t} onClick={() => setTab(t)}
                        style={{...styles.tabBtn, backgroundColor: tab === t ? '#1a73e8' : '#ddd', color: tab === t ? 'white' : '#000' }}>
                        {t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')}
                    </button>
                ))}
            </div>

            {message && <p style={styles.success}>{message}</p>}

            {/* PROFESSEURS */}
            {tab === 'professeurs' && (
                <div>
                    <button onClick={() => setShowAddProf(!showAddProf)} style={styles.addBtn}>
                        {showAddProf ? 'Annuler' : 'Ajouter un professeur'}
                    </button>
                    {showAddProf && (
                        <form onSubmit={handleAddProf} style={styles.form}>
                            <input placeholder="Nom complet" value={formProf.nom_complet} onChange={e => setFormProf({...formProf, nom_complet: e.target.value})} style={styles.input} required />
                            <input placeholder="Email" type="email" value={formProf.email} onChange={e => setFormProf({...formProf, email: e.target.value})} style={styles.input} required />
                            <input placeholder="Mot de passe" type="password" value={formProf.password} onChange={e => setFormProf({...formProf, password: e.target.value})} style={styles.input} required />
                            <input placeholder="Telephone" value={formProf.telephone} onChange={e => setFormProf({...formProf, telephone: e.target.value})} style={styles.input} />
                            <button type="submit" style={styles.saveBtn}>Enregistrer</button>
                        </form>
                    )}

                    {editProf && (
                        <form onSubmit={handleUpdateProf} style={styles.form}>
                            <input placeholder="Nom complet" value={formProf.nom_complet} onChange={e => setFormProf({...formProf, nom_complet: e.target.value})} style={styles.input} required />
                            <input placeholder="Telephone" value={formProf.telephone} onChange={e => setFormProf({...formProf, telephone: e.target.value})} style={styles.input} />
                            <button type="submit" style={styles.saveBtn}>Modifier</button>
                            <button onClick={() => setEditProf(null)} style={styles.cancelBtn}>Annuler</button>
                        </form>
                    )}

                    <table style={styles.table}>
                        <thead><tr><th>Nom</th><th>Email</th><th>Cours</th><th>Actions</th></tr></thead>
                        <tbody>
                            {professeurs.map(p => (
                                <tr key={p.id}>
                                    <td><b>{p.nom_complet}</b></td>
                                    <td>{p.email || '-'}</td>
                                    <td style={{color:'#1a73e8', fontWeight:'bold'}}>{p.nbCours || 0} cours</td>
                                    <td>
                                        <button onClick={() => { setEditProf(p); setFormProf({ nom_complet: p.nom_complet, telephone: p.telephone || '', email: '', password: '' }); }} style={styles.editBtn}>Modifier</button>
                                        <button onClick={() => handleDeleteProf(p.id)} style={styles.delBtn}>Suppr</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ASSIGNATIONS */}
            {tab === 'assignations' && (
                <div>
                    <h3>Assigner un professeur a une classe et matiere</h3>
                    <div style={styles.row}>
                        <select value={selectedProf} onChange={e => setSelectedProf(e.target.value)} style={styles.select}>
                            <option value="">Professeur</option>
                            {professeurs.map(p => <option key={p.id} value={p.id}>{p.nom_complet}</option>)}
                        </select>
                        <select value={selectedClasse} onChange={e => setSelectedClasse(e.target.value)} style={styles.select}>
                            <option value="">Classe</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                        </select>
                        <select value={selectedMatiere} onChange={e => setSelectedMatiere(e.target.value)} style={styles.select}>
                            <option value="">Matiere</option>
                            {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                        </select>
                        <button onClick={handleAssignerProf} style={styles.saveBtn}>Assigner</button>
                    </div>

                    {selectedClasse && selectedMatiere && (
                        <div style={{...styles.infoBox, backgroundColor: profOfClasseMatiere ? '#d4edda' : '#fff3cd'}}>
                            {profOfClasseMatiere ? (
                                <p>Professeur pour ce cours : <b>{profOfClasseMatiere.profiles?.nom_complet}</b></p>
                            ) : (
                                <p>Aucun professeur assigne a ce cours. Utilisez le formulaire ci-dessus.</p>
                            )}
                        </div>
                    )}

                    <h3>Assignations existantes</h3>
                    <table style={styles.table}>
                        <thead><tr><th>Professeur</th><th>Classe</th><th>Matiere</th><th>Action</th></tr></thead>
                        <tbody>
                            {assignations.map(a => (
                                <tr key={a.id}>
                                    <td><b>{a.profiles?.nom_complet}</b></td>
                                    <td>{a.classes?.nom}</td>
                                    <td>{a.matieres?.nom}</td>
                                    <td><button onClick={() => handleDeleteAssignation(a.id)} style={styles.delBtn}>Retirer</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* PARENTS */}
            {tab === 'parents' && (
                <div>
                    <button onClick={() => setShowAddParent(!showAddParent)} style={styles.addBtn}>
                        {showAddParent ? 'Annuler' : 'Ajouter un parent'}
                    </button>
                    {showAddParent && (
                        <form onSubmit={handleAddParent} style={styles.form}>
                            <input placeholder="Nom complet" value={formParent.nom_complet} onChange={e => setFormParent({...formParent, nom_complet: e.target.value})} style={styles.input} required />
                            <input placeholder="Email" type="email" value={formParent.email} onChange={e => setFormParent({...formParent, email: e.target.value})} style={styles.input} required />
                            <input placeholder="Telephone" value={formParent.telephone} onChange={e => setFormParent({...formParent, telephone: e.target.value})} style={styles.input} />
                            <button type="submit" style={styles.saveBtn}>Enregistrer</button>
                        </form>
                    )}
                    <table style={styles.table}>
                        <thead><tr><th>Nom</th><th>Email</th><th>Telephone</th></tr></thead>
                        <tbody>
                            {parents.map(p => (
                                <tr key={p.id}>
                                    <td><b>{p.nom_complet}</b></td>
                                    <td>{p.email || '-'}</td>
                                    <td>{p.telephone || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ELEVES - PARENTS */}
            {tab === 'eleves-parents' && (
                <div>
                    <h3>Lier un parent a un eleve</h3>
                    <div style={styles.row}>
                        <select value={selectedParent} onChange={e => setSelectedParent(e.target.value)} style={styles.select}>
                            <option value="">Parent</option>
                            {parents.map(p => <option key={p.id} value={p.id}>{p.nom_complet}</option>)}
                        </select>
                        <select value={selectedEleve} onChange={e => setSelectedEleve(e.target.value)} style={styles.select}>
                            <option value="">Eleve</option>
                            {eleves.filter(e => e.statut === 'actif').map(e => <option key={e.id} value={e.id}>{e.nom} {e.prenom} ({e.classes?.nom})</option>)}
                        </select>
                        <button onClick={handleLierParent} style={styles.saveBtn}>Lier</button>
                    </div>

                    <h3>Eleves et leurs parents</h3>
                    <table style={styles.table}>
                        <thead><tr><th>Eleve</th><th>Classe</th><th>Parent</th></tr></thead>
                        <tbody>
                            {eleves.filter(e => e.statut === 'actif').map(e => {
                                const parent = parents.find(p => p.id === e.parent_id);
                                return (
                                    <tr key={e.id}>
                                        <td><b>{e.nom} {e.prenom}</b></td>
                                        <td>{e.classes?.nom || '-'}</td>
                                        <td style={{color: parent ? '#28a745' : '#dc3545'}}>
                                            {parent ? parent.nom_complet : 'Aucun parent'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: 20, maxWidth: 1200, margin: '0 auto', fontFamily: 'Arial' },
    header: { display: 'flex', gap: 20, alignItems: 'center', marginBottom: 20 },
    backBtn: { padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    tabs: { display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' },
    tabBtn: { padding: '10px 20px', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' },
    addBtn: { padding: '10px 20px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', marginBottom: 15 },
    form: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 20, backgroundColor: '#f8f9fa', padding: 15, borderRadius: 8 },
    input: { padding: 10, border: '1px solid #ddd', borderRadius: 5, fontSize: 14 },
    row: { display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' },
    select: { padding: 10, border: '1px solid #ddd', borderRadius: 5, fontSize: 14, flex: 1, minWidth: 150 },
    table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 10, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginTop: 10 },
    saveBtn: { padding: '10px 20px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontWeight: 'bold' },
    editBtn: { padding: '5px 10px', backgroundColor: '#ffc107', color: '#000', border: 'none', borderRadius: 5, cursor: 'pointer', marginRight: 5, fontSize: 12, fontWeight: 'bold' },
    delBtn: { padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' },
    cancelBtn: { padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', marginLeft: 10 },
    infoBox: { padding: 15, borderRadius: 8, marginBottom: 15, fontWeight: 'bold' },
    success: { padding: 10, backgroundColor: '#d4edda', color: '#155724', borderRadius: 5, marginBottom: 10, fontWeight: 'bold' }
};

export default Gestion;