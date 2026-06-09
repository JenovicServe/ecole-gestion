import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { LogOut, Save, Edit2, Trash2, Check, AlertCircle, GraduationCap, BookOpen, Users } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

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
    const { dark } = useTheme();

    useEffect(() => { fetchClasses(); fetchMatieres(); }, []);
    useEffect(() => { if (selectedClasse && selectedMatiere && selectedTrimestre) chargerTout(); }, [selectedClasse, selectedMatiere, selectedTrimestre]);

    const fetchClasses = async () => { try { const r = await api.get('/classes'); setClasses(r.data.data || []); } catch (err) {} };
    const fetchMatieres = async () => { try { const r = await api.get('/matieres'); setMatieres(r.data.data || []); } catch (err) {} };

    const chargerTout = async () => {
        try {
            const [rE, rN] = await Promise.all([api.get(`/eleves/classe/${selectedClasse}`), api.get(`/notes/classe/${selectedClasse}?matiere_id=${selectedMatiere}&trimestre=${selectedTrimestre}`)]);
            const liste = rE.data.data || []; const notes = rN.data.data || [];
            const map = {}; notes.forEach(n => { map[n.eleve_id] = { id: n.id, note: n.note, app: n.appreciation || '' }; });
            setEleves(liste.map(e => ({ ...e, noteId: map[e.id]?.id || null, note: map[e.id]?.note || '', app: map[e.id]?.app || '', hasNote: !!map[e.id] })));
        } catch (err) {}
    };

    const update = (id, field, val) => setEleves(prev => prev.map(e => e.id === id ? { ...e, [field]: val } : e));
    const saveAll = async () => {
        const toSave = eleves.filter(e => e.note).map(e => ({ eleve_id: e.id, matiere_id: selectedMatiere, professeur_id: profile.id, trimestre: parseInt(selectedTrimestre), note: parseFloat(e.note), appreciation: e.app }));
        if (!toSave.length) { setMessage('Aucune note à enregistrer'); return; }
        try { await api.post('/notes/batch', { notes: toSave }); setMessage(`${toSave.length} note(s) enregistrée(s) !`); chargerTout(); } catch (err) { setMessage('Erreur'); }
    };
    const del = async (id) => { if (confirm('Supprimer ?')) { try { await api.delete(`/notes/${id}`); chargerTout(); } catch (err) {} } };
    const upd = async (id) => { const n = prompt('Note:'); if (n) { const a = prompt('Appréciation:'); try { await api.put(`/notes/${id}`, { note: parseFloat(n), appreciation: a || '' }); chargerTout(); } catch (err) {} } };

    const bg = dark ? '#1e1e30' : '#fff';
    const border = dark ? '#333' : '#ddd';
    const color = dark ? '#e0e0e0' : '#333';

    return (
        <div style={{ backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', minHeight: '100vh', padding: 20, transition: '0.3s' }}>
            <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, backgroundColor: bg, padding: '20px 25px', borderRadius: 14, boxShadow: dark ? '0 2px 15px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <GraduationCap size={28} color="#1a73e8" />
                        <div><h2 style={{ fontSize: 20, color, margin: 0 }}>Espace Professeur</h2><p style={{ fontSize: 13, color: dark ? '#aaa' : '#888', margin: 0 }}>{profile.nom_complet}</p></div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <ThemeToggle />
                        <button onClick={() => { localStorage.clear(); navigate('/'); }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', backgroundColor: bg, color: '#d63031', border: '2px solid #d63031', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}><LogOut size={16} /> Déconnexion</button>
                    </div>
                </header>

                <div style={{ backgroundColor: bg, padding: 20, borderRadius: 14, marginBottom: 20, boxShadow: dark ? '0 2px 15px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 15 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, backgroundColor: dark ? '#2d3436' : '#f5f6fa', padding: '10px 15px', borderRadius: 10 }}>
                            <BookOpen size={16} color={dark ? '#aaa' : '#888'} />
                            <select value={selectedClasse} onChange={e => setSelectedClasse(e.target.value)} style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', flex: 1, fontSize: 14, color }}><option value="">Classe</option>{classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}</select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, backgroundColor: dark ? '#2d3436' : '#f5f6fa', padding: '10px 15px', borderRadius: 10 }}>
                            <GraduationCap size={16} color={dark ? '#aaa' : '#888'} />
                            <select value={selectedMatiere} onChange={e => setSelectedMatiere(e.target.value)} style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', flex: 1, fontSize: 14, color }}><option value="">Matière</option>{matieres.map(m => <option key={m.id} value={m.id}>{m.nom} (coef {m.coefficient})</option>)}</select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, backgroundColor: dark ? '#2d3436' : '#f5f6fa', padding: '10px 15px', borderRadius: 10 }}>
                            <Users size={16} color={dark ? '#aaa' : '#888'} />
                            <select value={selectedTrimestre} onChange={e => setSelectedTrimestre(e.target.value)} style={{ border: 'none', backgroundColor: 'transparent', outline: 'none', flex: 1, fontSize: 14, color }}><option value="1">Trimestre 1</option><option value="2">Trimestre 2</option><option value="3">Trimestre 3</option></select>
                        </div>
                    </div>
                </div>

                {message && <p style={{ padding: 14, borderRadius: 10, marginBottom: 15, textAlign: 'center', fontWeight: 600, backgroundColor: message.includes('enregistrée') ? '#e8f5e9' : '#ffeaea', color: message.includes('enregistrée') ? '#00b894' : '#d63031' }}>{message}</p>}

                {selectedClasse && selectedMatiere && (
                    <div style={{ display: 'flex', justifyContent: 'space-around', backgroundColor: bg, padding: 18, borderRadius: 14, marginBottom: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color }}><Users size={18} /> Total: <b>{eleves.length}</b></div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#00b894' }}><Check size={18} /> Notés: <b>{eleves.filter(e=>e.hasNote).length}</b></div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#d63031' }}><AlertCircle size={18} /> En attente: <b>{eleves.filter(e=>!e.hasNote).length}</b></div>
                    </div>
                )}

                {eleves.length > 0 && (
                    <>
                        <div style={{ backgroundColor: bg, borderRadius: 14, overflow: 'hidden', marginBottom: 20 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead><tr><th>Matricule</th><th>Nom</th><th>Prénom</th><th>Note /20</th><th>Appréciation</th><th>Statut</th><th>Actions</th></tr></thead>
                                <tbody>{eleves.map(e => (
                                    <tr key={e.id} style={{ backgroundColor: e.hasNote ? (dark ? '#1a3a1a' : '#f0faf0') : (dark ? '#3a3a1a' : '#fffdf0') }}>
                                        <td style={{ fontFamily: 'monospace', color: '#1a73e8' }}>{e.matricule}</td><td><b>{e.nom}</b></td><td>{e.prenom}</td>
                                        <td><input type="number" min="0" max="20" step="0.5" value={e.note} onChange={ev => update(e.id, 'note', ev.target.value)} style={{ width: 70, padding: 8, border: '2px solid ' + (e.hasNote ? '#00b894' : '#fdcb6e'), borderRadius: 8, textAlign: 'center', backgroundColor: dark ? '#2d3436' : '#fff', color }} /></td>
                                        <td><input type="text" value={e.app} onChange={ev => update(e.id, 'app', ev.target.value)} style={{ width: 140, padding: 8, border: '1px solid ' + border, borderRadius: 8, backgroundColor: dark ? '#2d3436' : '#fff', color }} /></td>
                                        <td style={{ textAlign: 'center' }}>{e.hasNote ? <Check size={20} color="#00b894" /> : <AlertCircle size={20} color="#fdcb6e" />}</td>
                                        <td>{e.hasNote && <div style={{ display: 'flex', gap: 5 }}><button onClick={() => upd(e.noteId)} style={{ padding: 7, backgroundColor: '#fdcb6e', border: 'none', borderRadius: 6, cursor: 'pointer' }}><Edit2 size={14} /></button><button onClick={() => del(e.noteId)} style={{ padding: 7, backgroundColor: '#d63031', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}><Trash2 size={14} /></button></div>}</td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                        <button onClick={saveAll} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, backgroundColor: '#00b894', color: '#fff', border: 'none', borderRadius: 12, fontSize: 16, cursor: 'pointer', fontWeight: 700, width: '100%' }}><Save size={18} /> Enregistrer toutes les notes</button>
                    </>
                )}
            </div>
        </div>
    );
}

export default DashboardProf;