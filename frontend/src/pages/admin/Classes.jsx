import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, School, Users, GraduationCap, X, ChevronRight } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

function Classes() {
    const [classes, setClasses] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeNiveau, setActiveNiveau] = useState(null);
    const navigate = useNavigate();
    const { dark } = useTheme();

    useEffect(() => { fetchClasses(); }, []);
    const fetchClasses = async () => { try { const r = await api.get('/classes'); setClasses(r.data.data || []); } catch (err) {} finally { setLoading(false); } };
    const voirEleves = async (id, nom) => { try { const r = await api.get(`/eleves/classe/${id}`); setSelected({ nom, eleves: r.data.data || [] }); } catch (err) {} };

    const niveaux = [...new Set(classes.map(c => c.niveau))];
    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#E91E63', '#00BCD4', '#795548', '#607D8B'];

    if (loading) return <div style={{ textAlign: 'center', padding: 60, color: dark ? '#aaa' : '#888' }}>Chargement...</div>;

    return (
        <div style={{ backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', minHeight: '100vh', padding: 20, transition: '0.3s' }}>
            <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                <header style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 30, borderBottom: '1px solid ' + (dark ? '#333' : '#e8e8e8'), paddingBottom: 20 }}>
                    <button onClick={() => navigate('/admin/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', backgroundColor: dark ? '#2d3436' : '#f5f5f5', border: 'none', borderRadius: 8, cursor: 'pointer', color: dark ? '#e0e0e0' : '#555' }}><ArrowLeft size={18} /> Retour</button>
                    <h2 style={{ fontSize: 24, color: dark ? '#e0e0e0' : '#1a1a2e', flex: 1 }}>Gestion des classes</h2>
                    <ThemeToggle />
                    <span style={{ backgroundColor: '#1a73e8', color: '#fff', padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>{classes.length} classes</span>
                </header>

                <div style={{ display: 'flex', gap: 10, marginBottom: 25, flexWrap: 'wrap' }}>
                    {niveaux.map((n, i) => (
                        <button key={n} onClick={() => setActiveNiveau(activeNiveau === n ? null : n)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 25, border: '2px solid ' + colors[i], cursor: 'pointer', fontWeight: 600, fontSize: 14, backgroundColor: activeNiveau === n ? colors[i] : 'transparent', color: activeNiveau === n ? '#fff' : colors[i] }}>
                            <GraduationCap size={16} /> {n} ({classes.filter(c => c.niveau === n).length})
                        </button>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                    {classes.filter(c => !activeNiveau || c.niveau === activeNiveau).map((c, i) => (
                        <div key={c.id} onClick={() => voirEleves(c.id, c.nom)} style={{ backgroundColor: dark ? '#1e1e30' : '#fff', borderRadius: 14, padding: 20, cursor: 'pointer', border: '1px solid ' + (dark ? '#333' : '#f0f0f0'), transition: '0.2s' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                                <div style={{ width: 50, height: 50, borderRadius: 12, display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: colors[i % colors.length] + '15' }}>
                                    <School size={24} color={colors[i % colors.length]} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: 16, color: dark ? '#e0e0e0' : '#1a1a2e', marginBottom: 2 }}>{c.nom}</h3>
                                    <span style={{ fontSize: 12, color: dark ? '#aaa' : '#888', textTransform: 'uppercase' }}>{c.niveau}</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid ' + (dark ? '#333' : '#f5f5f5') }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: dark ? '#aaa' : '#888' }}><Users size={14} /> {c.capacite} places</div>
                                <ChevronRight size={16} color={dark ? '#555' : '#ccc'} />
                            </div>
                        </div>
                    ))}
                </div>

                {selected && (
                    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }} onClick={() => setSelected(null)}>
                        <div style={{ backgroundColor: dark ? '#1e1e30' : '#fff', borderRadius: 16, padding: 30, width: '90%', maxWidth: 700, maxHeight: '85%', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 15, borderBottom: '2px solid ' + (dark ? '#333' : '#f0f0f0') }}>
                                <div><h3 style={{ color: dark ? '#e0e0e0' : '#333' }}>{selected.nom}</h3><p style={{ color: dark ? '#aaa' : '#888', fontSize: 13 }}>{selected.eleves.length} élève(s)</p></div>
                                <button onClick={() => setSelected(null)} style={{ backgroundColor: dark ? '#333' : '#f5f5f5', border: 'none', padding: 10, borderRadius: 10, cursor: 'pointer' }}><X size={20} color={dark ? '#e0e0e0' : '#555'} /></button>
                            </div>
                            {selected.eleves.length === 0 ? <p style={{ textAlign: 'center', color: '#888' }}>Aucun élève</p> : (
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead><tr><th>Matricule</th><th>Nom</th><th>Prénom</th><th>Sexe</th></tr></thead>
                                    <tbody>{selected.eleves.map(e => <tr key={e.id}><td>{e.matricule}</td><td><b>{e.nom}</b></td><td>{e.prenom}</td><td>{e.sexe}</td></tr>)}</tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Classes;