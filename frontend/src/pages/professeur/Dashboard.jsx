import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function DashboardProf() {
    const [classes, setClasses] = useState([]);
    const [matieres, setMatieres] = useState([]);
    const [selectedClasse, setSelectedClasse] = useState('');
    const [selectedMatiere, setSelectedMatiere] = useState('');
    const [selectedTrimestre, setSelectedTrimestre] = useState('1');
    const [eleves, setEleves] = useState([]);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const profile = JSON.parse(localStorage.getItem('profile') || '{}');

    useEffect(() => { fetchClasses(); fetchMatieres(); }, []);
    useEffect(() => { if (selectedClasse && selectedMatiere && selectedTrimestre) chargerTout(); }, [selectedClasse, selectedMatiere, selectedTrimestre]);

    const fetchClasses = async () => {
        try { const res = await api.get('/classes'); if (res.data?.data) setClasses(res.data.data); } catch (err) {}
    };

    const fetchMatieres = async () => {
        try { const res = await api.get('/matieres'); if (res.data?.data) setMatieres(res.data.data); } catch (err) {}
    };

    const chargerTout = async () => {
        if (!selectedClasse || !selectedMatiere || !selectedTrimestre) return;
        try {
            const [resEleves, resNotes] = await Promise.all([
                api.get(`/eleves/classe/${selectedClasse}`),
                api.get(`/notes/classe/${selectedClasse}?matiere_id=${selectedMatiere}&trimestre=${selectedTrimestre}`)
            ]);

            const listeEleves = resEleves.data.data || [];
            const listeNotes = resNotes.data.data || [];

            const notesMap = {};
            listeNotes.forEach(n => {
                notesMap[n.eleve_id] = { id: n.id, note: n.note, appreciation: n.appreciation || '' };
            });

            const fusion = listeEleves.map(e => ({
                ...e,
                noteId: notesMap[e.id]?.id || null,
                note: notesMap[e.id]?.note || '',
                appreciation: notesMap[e.id]?.appreciation || '',
                hasNote: !!notesMap[e.id]
            }));

            setEleves(fusion);
            setMessage('');
        } catch (err) { console.error(err); }
    };

    const getAppreciationAuto = (note) => {
        const n = parseFloat(note);
        if (isNaN(n)) return '';
        if (n < 5) return 'Tres insuffisant';
        if (n < 8) return 'Insuffisant';
        if (n < 10) return 'Passable';
        if (n < 12) return 'Assez bien';
        if (n < 14) return 'Bien';
        if (n < 16) return 'Tres bien';
        if (n < 18) return 'Excellent';
        return 'Exceptionnel';
    };

    const updateEleve = (id, field, value) => {
        setEleves(prev => prev.map(e => {
            if (e.id !== id) return e;
            const updated = { ...e, [field]: value };
            if (field === 'note') updated.appreciation = getAppreciationAuto(value);
            return updated;
        }));
    };

    const handleSaveAll = async () => {
        const toSave = eleves.filter(e => e.note !== '' && e.note !== null).map(e => ({
            eleve_id: e.id, matiere_id: selectedMatiere, professeur_id: profile.id,
            trimestre: parseInt(selectedTrimestre), note: parseFloat(e.note), appreciation: e.appreciation || ''
        }));
        if (toSave.length === 0) return setMessage('Aucune note a enregistrer');
        try {
            await api.post('/notes/batch', { notes: toSave });
            setMessage(`${toSave.length} note(s) enregistree(s) !`);
            chargerTout();
        } catch (err) { setMessage('Erreur: ' + (err.response?.data?.error || '')); }
    };

    const handleDelete = async (noteId) => {
        if (!window.confirm('Supprimer cette note ?')) return;
        try { await api.delete(`/notes/${noteId}`); setMessage('Note supprimee'); chargerTout(); } catch (err) {}
    };

    const handleUpdate = async (noteId) => {
        const note = prompt('Nouvelle note (0-20) :');
        if (note === null) return;
        const app = prompt('Appreciation :', '');
        try {
            await api.put(`/notes/${noteId}`, { note: parseFloat(note), appreciation: app || '' });
            setMessage('Note modifiee'); chargerTout();
        } catch (err) { setMessage('Erreur modification'); }
    };

    const nbAvec = eleves.filter(e => e.hasNote).length;
    const nbSans = eleves.filter(e => !e.hasNote).length;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>Espace Professeur</h1>
                <div>
                    <span style={styles.profName}>{profile.nom_complet}</span>
                    <button onClick={() => { localStorage.clear(); navigate('/'); }} style={styles.logoutBtn}>Deconnexion</button>
                </div>
            </div>

            <div style={styles.controls}>
                <select value={selectedClasse} onChange={e => setSelectedClasse(e.target.value)} style={styles.select}>
                    <option value="">Choisir une classe</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                </select>
                <select value={selectedMatiere} onChange={e => setSelectedMatiere(e.target.value)} style={styles.select}>
                    <option value="">Choisir une matiere</option>
                    {matieres.map(m => <option key={m.id} value={m.id}>{m.nom} (coef {m.coefficient})</option>)}
                </select>
                <select value={selectedTrimestre} onChange={e => setSelectedTrimestre(e.target.value)} style={styles.select}>
                    <option value="1">Trimestre 1</option>
                    <option value="2">Trimestre 2</option>
                    <option value="3">Trimestre 3</option>
                </select>
            </div>

            {message && <p style={message.includes('enregistree') || message.includes('modifiee') || message.includes('supprimee') ? styles.success : styles.error}>{message}</p>}

            {selectedClasse && selectedMatiere && (
                <div style={styles.statsBar}>
                    <span>Total: {eleves.length} eleves</span>
                    <span style={{color:'#28a745'}}>Notes saisies: {nbAvec}</span>
                    <span style={{color:'#dc3545'}}>En attente: {nbSans}</span>
                </div>
            )}

            {selectedClasse && selectedMatiere && eleves.length > 0 && (
                <>
                    <p style={styles.count}>{matieres.find(m => m.id === selectedMatiere)?.nom} - T{selectedTrimestre}</p>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th>Matricule</th><th>Nom</th><th>Prenom</th><th>Note /20</th><th>Appreciation</th><th>Statut</th><th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {eleves.map(e => (
                                <tr key={e.id} style={{backgroundColor: e.hasNote ? '#e8f5e9' : '#fff8e1'}}>
                                    <td>{e.matricule}</td>
                                    <td><b>{e.nom}</b></td>
                                    <td>{e.prenom}</td>
                                    <td>
                                        <input type="number" min="0" max="20" step="0.5" value={e.note} onChange={ev => updateEleve(e.id, 'note', ev.target.value)}
                                            style={{...styles.noteInput, borderColor: e.hasNote ? '#28a745' : '#ffc107'}} placeholder="Note" />
                                    </td>
                                    <td>
                                        <input type="text" value={e.appreciation} onChange={ev => updateEleve(e.id, 'appreciation', ev.target.value)}
                                            style={styles.appInput} placeholder="Appreciation" />
                                    </td>
                                    <td>{e.hasNote ? <span style={{color:'#28a745',fontWeight:'bold'}}>Deja note</span> : <span style={{color:'#dc3545'}}>A noter</span>}</td>
                                    <td>
                                        {e.hasNote && <>
                                            <button onClick={() => handleUpdate(e.noteId)} style={styles.editBtn}>Modifier</button>
                                            <button onClick={() => handleDelete(e.noteId)} style={styles.deleteBtn}>Suppr</button>
                                        </>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button onClick={handleSaveAll} style={styles.submitBtn}>Enregistrer toutes les notes</button>
                </>
            )}

            {selectedClasse && selectedMatiere && eleves.length === 0 && <p style={styles.empty}>Aucun eleve</p>}
        </div>
    );
}

const styles = {
    container: { padding: '20px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '2px solid #1a73e8', paddingBottom: 15 },
    profName: { marginRight: 15, fontWeight: 'bold', color: '#1a73e8' },
    logoutBtn: { padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    controls: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 15, marginBottom: 20 },
    select: { padding: 12, border: '1px solid #ddd', borderRadius: 8, fontSize: 14 },
    statsBar: { display: 'flex', justifyContent: 'space-around', padding: 15, backgroundColor: '#f8f9fa', borderRadius: 8, marginBottom: 15, fontWeight: 'bold' },
    count: { color: '#666', marginBottom: 10, fontSize: 15, fontWeight: 'bold' },
    table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 10, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginBottom: 20 },
    noteInput: { width: '70px', padding: '6px', border: '2px solid #1a73e8', borderRadius: '5px', fontSize: '13px', textAlign: 'center', backgroundColor: '#fff' },
    appInput: { width: '130px', padding: '6px', border: '1px solid #ddd', borderRadius: '5px', fontSize: '12px' },
    submitBtn: { padding: '15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer', fontWeight: 'bold', width: '100%' },
    editBtn: { padding: '5px 8px', backgroundColor: '#ffc107', color: '#000', border: 'none', borderRadius: 5, cursor: 'pointer', marginRight: 5, fontSize: 11, fontWeight: 'bold' },
    deleteBtn: { padding: '5px 8px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 11, fontWeight: 'bold' },
    success: { padding: 15, backgroundColor: '#d4edda', color: '#155724', borderRadius: 5, marginBottom: 15, textAlign: 'center', fontWeight: 'bold' },
    error: { padding: 15, backgroundColor: '#f8d7da', color: '#721c24', borderRadius: 5, marginBottom: 15, textAlign: 'center' },
    empty: { textAlign: 'center', color: '#888', padding: 40 }
};

export default DashboardProf;