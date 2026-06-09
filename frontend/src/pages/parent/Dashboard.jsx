import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { LogOut, User, Eye, Save, GraduationCap, Hash, BookOpen, Award } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

function DashboardParent() {
    const [enfants, setEnfants] = useState([]);
    const [bulletins, setBulletins] = useState({});
    const [trimestre, setTrimestre] = useState('1');
    const [showProfil, setShowProfil] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const profile = JSON.parse(localStorage.getItem('profile') || '{}');
    const [form, setForm] = useState({ nom_complet: profile.nom_complet || '', telephone: profile.telephone || '', new_password: '' });
    const { dark } = useTheme();

    useEffect(() => { fetchEnfants(); }, []);
    const fetchEnfants = async () => { try { const r = await api.get(`/parents/enfants/${profile.id}`); setEnfants(r.data.data || []); } catch (err) {} };
    const voirBulletin = async (id, t) => { try { const r = await api.get(`/notes/bulletin/${id}/${t}`); setBulletins({ ...bulletins, [`${id}-${t}`]: r.data.data }); } catch (err) {} };
    const updateProfile = async (e) => { e.preventDefault(); try { await api.put('/auth/profile', form); localStorage.setItem('profile', JSON.stringify({ ...profile, nom_complet: form.nom_complet, telephone: form.telephone })); setMessage('Profil mis à jour'); setShowProfil(false); } catch (err) {} };

    const bg = dark ? '#1e1e30' : '#fff';
    const border = dark ? '#333' : '#ddd';
    const color = dark ? '#e0e0e0' : '#333';

    return (
        <div style={{ backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', minHeight: '100vh', padding: 20, transition: '0.3s' }}>
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25, backgroundColor: bg, padding: '20px 25px', borderRadius: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <User size={28} color="#1a73e8" />
                        <div><h2 style={{ fontSize: 20, color, margin: 0 }}>Espace Parent</h2><p style={{ fontSize: 13, color: dark ? '#aaa' : '#888', margin: 0 }}>{profile.nom_complet}</p></div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <ThemeToggle />
                        <button onClick={() => { localStorage.clear(); navigate('/'); }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', backgroundColor: bg, color: '#d63031', border: '2px solid #d63031', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}><LogOut size={16} /> Déconnexion</button>
                    </div>
                </header>

                <button onClick={() => setShowProfil(!showProfil)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', backgroundColor: '#1a73e8', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600, marginBottom: 20 }}><User size={16} /> {showProfil ? 'Annuler' : 'Modifier mon profil'}</button>
                {showProfil && (
                    <form onSubmit={updateProfile} style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, backgroundColor: bg, padding: 20, borderRadius: 12, marginBottom: 20 }}>
                        <input placeholder="Nom complet" value={form.nom_complet} onChange={e => setForm({...form, nom_complet: e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 8, backgroundColor: dark?'#2d3436':'#fff', color }} required />
                        <input placeholder="Téléphone" value={form.telephone} onChange={e => setForm({...form, telephone: e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 8, backgroundColor: dark?'#2d3436':'#fff', color }} />
                        <input placeholder="Nouveau mot de passe" type="password" value={form.new_password} onChange={e => setForm({...form, new_password: e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 8, backgroundColor: dark?'#2d3436':'#fff', color }} />
                        <button type="submit" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 10, backgroundColor: '#00b894', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}><Save size={14} /> Enregistrer</button>
                    </form>
                )}

                {message && <p style={{ padding: 12, backgroundColor: '#e8f5e9', color: '#00b894', borderRadius: 8, marginBottom: 15, fontWeight: 600 }}>{message}</p>}

                {enfants.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 60, color: '#aaa' }}><User size={50} color="#ddd" /><p>Aucun enfant lié</p></div>
                ) : (
                    <div style={{ display: 'grid', gap: 20 }}>
                        {enfants.map(e => (
                            <div key={e.id} style={{ backgroundColor: bg, borderRadius: 16, padding: 25 }}>
                                <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                                    <div style={{ width: 55, height: 55, borderRadius: 14, backgroundColor: '#1a73e8', display: 'flex', justifyContent: 'center', alignItems: 'center' }}><GraduationCap size={30} color="#fff" /></div>
                                    <div>
                                        <h3 style={{ color }}>{e.nom} {e.prenom}</h3>
                                        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: dark?'#aaa':'#888', backgroundColor: dark?'#2d3436':'#f5f6fa', padding: '4px 10px', borderRadius: 6 }}><Hash size={12} /> {e.matricule}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: dark?'#aaa':'#888', backgroundColor: dark?'#2d3436':'#f5f6fa', padding: '4px 10px', borderRadius: 6 }}><BookOpen size={12} /> {e.classes?.nom}</span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 10, marginBottom: 15 }}>
                                    <select value={trimestre} onChange={ev => setTrimestre(ev.target.value)} style={{ padding: 10, border: '1px solid '+border, borderRadius: 8, flex: 1, backgroundColor: dark?'#2d3436':'#fff', color }}><option value="1">T1</option><option value="2">T2</option><option value="3">T3</option></select>
                                    <button onClick={() => voirBulletin(e.id, trimestre)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', backgroundColor: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}><Eye size={16} /> Voir le bulletin</button>
                                </div>
                                {bulletins[`${e.id}-${trimestre}`] && (
                                    <div style={{ backgroundColor: dark ? '#2d3436' : '#f8f9fa', padding: 20, borderRadius: 12 }}>
                                        <h4 style={{ marginBottom: 12, color }}>Bulletin T{trimestre}</h4>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr><th>Matière</th><th>Coeff</th><th>Note</th><th>Appréciation</th></tr></thead>
                                            <tbody>{bulletins[`${e.id}-${trimestre}`].notes?.map(n => <tr key={n.id}><td>{n.matieres?.nom}</td><td style={{textAlign:'center'}}>{n.matieres?.coefficient}</td><td style={{fontWeight:700,color:n.note>=10?'#00b894':'#d63031',textAlign:'center'}}>{n.note}/20</td><td style={{color:dark?'#aaa':'#888',fontSize:13}}>{n.appreciation||'-'}</td></tr>)}</tbody>
                                        </table>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 15, borderTop: '2px solid '+border, fontWeight: 600, color }}>
                                            <Award size={20} color="#1a73e8" />
                                            <span>Moyenne: <b style={{ fontSize: 24, color: '#1a73e8' }}>{bulletins[`${e.id}-${trimestre}`].moyenne}/20</b></span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default DashboardParent;