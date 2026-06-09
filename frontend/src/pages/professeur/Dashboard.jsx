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
    const [notes, setNotes] = useState({});
    const [appreciations, setAppreciations] = useState({});
    const [notesExistantes, setNotesExistantes] = useState([]);
    const [showNotes, setShowNotes] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const profile = JSON.parse(localStorage.getItem('profile') || '{}');

    useEffect(() => {
        fetchClasses();
        fetchMatieres();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await api.get('/classes');
            if (res.data && res.data.data) setClasses(res.data.data);
        } catch (err) { console.error('Erreur classes:', err); }
    };

    const fetchMatieres = async () => {
        try {
            const res = await api.get('/matieres');
            if (res.data && res.data.data) setMatieres(res.data.data);
        } catch (err) { console.error('Erreur matieres:', err); }
    };

    const chargerEleves = async () => {
        if (!selectedClasse) return;
        setShowNotes(false);
        try {
            const res = await api.get(`/eleves/classe/${selectedClasse}`);
            setEleves(res.data.data || []);
            setNotes({});
            setAppreciations({});
            setMessage('');
        } catch (err) { console.error('Erreur eleves:', err); }
    };

    useEffect(() => {
        if (selectedClasse) chargerEleves();
    }, [selectedClasse]);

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

    const handleNoteChange = (eleveId, valeur) => {
        setNotes({ ...notes, [eleveId]: valeur });
        setAppreciations({ ...appreciations, [eleveId]: getAppreciationAuto(valeur) });
    };

    const handleAppreciationChange = (eleveId, valeur) => {
        setAppreciations({ ...appreciations, [eleveId]: valeur });
    };

    const handleSubmit = async () => {
        if (!selectedMatiere || !selectedTrimestre) {
            setMessage('Selectionnez une matiere et un trimestre');
            return;
        }

        const notesArray = Object.entries(notes)
            .filter(([_, note]) => note !== '')
            .map(([eleveId, note]) => ({
                eleve_id: eleveId,
                matiere_id: selectedMatiere,
                professeur_id: profile.id,
                trimestre: parseInt(selectedTrimestre),
                note: parseFloat(note),
                appreciation: appreciations[eleveId] || ''
            }));

        if (notesArray.length === 0) {
            setMessage('Aucune note saisie');
            return;
        }

        try {
            await api.post('/notes/batch', { notes: notesArray });
            setMessage(`${notesArray.length} note(s) enregistree(s) !`);
            setNotes({});
            setAppreciations({});
            voirNotesExistantes();
        } catch (err) {
            setMessage('Erreur: ' + (err.response?.data?.error || 'Impossible d\'enregistrer'));
        }
    };

    const handleUpdateNote = async (noteId) => {
        const nouvelleNote = document.getElementById(`edit-note-${noteId}`).value;
        const nouvelleAppreciation = document.getElementById(`edit-app-${noteId}`).value;
        try {
            await api.put(`/notes/${noteId}`, {
                note: parseFloat(nouvelleNote),
                appreciation: nouvelleAppreciation
            });
            setMessage('Note modifiee !');
            setEditingNote(null);
            voirNotesExistantes();
        } catch (err) {
            setMessage('Erreur modification');
        }
    };

    const handleDeleteNote = async (noteId) => {
        if (!window.confirm('Supprimer cette note ?')) return;
        try {
            await api.delete(`/notes/${noteId}`);
            setMessage('Note supprimee !');
            voirNotesExistantes();
        } catch (err) {
            setMessage('Erreur suppression');
        }
    };

    const voirNotesExistantes = async () => {
        if (!selectedClasse || !selectedMatiere || !selectedTrimestre) return;
        try {
            const res = await api.get(`/notes/classe/${selectedClasse}?matiere_id=${selectedMatiere}&trimestre=${selectedTrimestre}`);
            setNotesExistantes(res.data.data || []);
            setShowNotes(true);
        } catch (err) { console.error('Erreur:', err); }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>Espace Professeur</h1>
                <div>
                    <span style={styles.profName}>{profile.nom_complet}</span>
                    <button onClick={handleLogout} style={styles.logoutBtn}>Deconnexion</button>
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

            {message && (
                <p style={message.includes('enregistree') || message.includes('modifiee') || message.includes('supprimee') ? styles.success : styles.error}>{message}</p>
            )}

            {selectedClasse && eleves.length > 0 && (
                <>
                    <p style={styles.count}>{eleves.length} eleve(s) - {selectedMatiere ? matieres.find(m => m.id === selectedMatiere)?.nom : ''} - T{selectedTrimestre}</p>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th>Matricule</th>
                                <th>Nom</th>
                                <th>Prenom</th>
                                <th>Note /20</th>
                                <th>Appreciation</th>
                            </tr>
                        </thead>
                        <tbody>
                            {eleves.map(e => (
                                <tr key={e.id}>
                                    <td>{e.matricule}</td>
                                    <td style={{ fontWeight: 'bold' }}>{e.nom}</td>
                                    <td>{e.prenom}</td>
                                    <td>
                                        <input type="number" min="0" max="20" step="0.5"
                                            value={notes[e.id] || ''}
                                            onChange={(event) => handleNoteChange(e.id, event.target.value)}
                                            style={styles.noteInput} placeholder="Note"
                                        />
                                    </td>
                                    <td>
                                        <input type="text"
                                            value={appreciations[e.id] || ''}
                                            onChange={(event) => handleAppreciationChange(e.id, event.target.value)}
                                            style={styles.appInput} placeholder="Auto"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                        <button onClick={handleSubmit} style={styles.submitBtn}>Enregistrer les notes</button>
                        <button onClick={voirNotesExistantes} style={styles.voirBtn}>Voir les notes enregistrees</button>
                    </div>
                </>
            )}

            {showNotes && (
                <div style={{ marginTop: 20, backgroundColor: '#f8f9fa', padding: 20, borderRadius: 10 }}>
                    <h3>Notes enregistrees - T{selectedTrimestre} - {matieres.find(m => m.id === selectedMatiere)?.nom}</h3>
                    {notesExistantes.length > 0 ? (
                        <table style={styles.table}>
                            <thead>
                                <tr><th>Eleve</th><th>Note</th><th>Appreciation</th><th>Actions</th></tr>
                            </thead>
                            <tbody>
                                {notesExistantes.map(n => (
                                    <tr key={n.id} style={{ backgroundColor: editingNote === n.id ? '#fff3cd' : 'white' }}>
                                        <td>{n.eleves?.nom} {n.eleves?.prenom}</td>
                                        <td style={{ fontWeight: 'bold', color: '#1a73e8' }}>
                                            {editingNote === n.id ? (
                                                <input type="number" min="0" max="20" step="0.5" defaultValue={n.note} id={`edit-note-${n.id}`} style={styles.noteInput} />
                                            ) : (
                                                `${n.note}/20`
                                            )}
                                        </td>
                                        <td>
                                            {editingNote === n.id ? (
                                                <input type="text" defaultValue={n.appreciation || ''} id={`edit-app-${n.id}`} style={styles.appInput} />
                                            ) : (
                                                n.appreciation || '-'
                                            )}
                                        </td>
                                        <td>
                                            {editingNote === n.id ? (
                                                <>
                                                    <button onClick={() => handleUpdateNote(n.id)} style={styles.saveBtn}>Valider</button>
                                                    <button onClick={() => setEditingNote(null)} style={styles.cancelBtn}>Annuler</button>
                                                </>
                                            ) : (
                                                <>
                                                    <button onClick={() => setEditingNote(n.id)} style={styles.editBtn}>Modifier</button>
                                                    <button onClick={() => handleDeleteNote(n.id)} style={styles.deleteBtn}>Supprimer</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p style={styles.empty}>Aucune note enregistree pour cette matiere</p>
                    )}
                </div>
            )}

            {selectedClasse && eleves.length === 0 && (
                <p style={styles.empty}>Aucun eleve dans cette classe</p>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '20px', maxWidth: '1100px', margin: '0 auto', fontFamily: 'Arial' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, borderBottom: '2px solid #1a73e8', paddingBottom: 15 },
    profName: { marginRight: 15, fontWeight: 'bold', color: '#1a73e8' },
    logoutBtn: { padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    controls: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 15, marginBottom: 20 },
    select: { padding: 12, border: '1px solid #ddd', borderRadius: 8, fontSize: 14 },
    count: { color: '#666', marginBottom: 10, fontSize: 15, fontWeight: 'bold' },
    table: { width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: 10, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginBottom: 10 },
    noteInput: { width: '70px', padding: '6px', border: '2px solid #1a73e8', borderRadius: '5px', fontSize: '13px', textAlign: 'center', backgroundColor: '#fff' },
    appInput: { width: '130px', padding: '6px', border: '1px solid #ddd', borderRadius: '5px', fontSize: '12px' },
    submitBtn: { flex: 1, padding: '15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer', fontWeight: 'bold' },
    voirBtn: { flex: 1, padding: '15px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer', fontWeight: 'bold' },
    editBtn: { padding: '5px 10px', backgroundColor: '#ffc107', color: '#000', border: 'none', borderRadius: 5, cursor: 'pointer', marginRight: 5, fontSize: 12, fontWeight: 'bold' },
    deleteBtn: { padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12, fontWeight: 'bold' },
    saveBtn: { padding: '5px 10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', marginRight: 5, fontSize: 12, fontWeight: 'bold' },
    cancelBtn: { padding: '5px 10px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 },
    success: { padding: 15, backgroundColor: '#d4edda', color: '#155724', borderRadius: 5, marginBottom: 15, textAlign: 'center', fontWeight: 'bold' },
    error: { padding: 15, backgroundColor: '#f8d7da', color: '#721c24', borderRadius: 5, marginBottom: 15, textAlign: 'center' },
    empty: { textAlign: 'center', color: '#888', padding: 40 }
};

export default DashboardProf;