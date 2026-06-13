import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, Plus, Search, Trash2, X, Check } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

function Eleves() {
    const [eleves, setEleves] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [filtreClasse, setFiltreClasse] = useState('');
    const [newEleve, setNewEleve] = useState({ nom: '', prenom: '', date_naissance: '', sexe: 'M', classe_id: '' });
    const navigate = useNavigate();
    const { dark } = useTheme();

    useEffect(() => { fetchEleves(); fetchClasses(); }, []);

    const fetchEleves = async () => { 
        try { const r = await api.get('/eleves'); setEleves(r.data.data); } catch (err) {} finally { setLoading(false); } 
    };
    
    const fetchClasses = async () => { 
        try { const r = await api.get('/classes'); setClasses(r.data.data); } catch (err) {} 
    };

    const handleAdd = async (e) => { 
        e.preventDefault(); 
        try { 
            await api.post('/eleves', newEleve); 
            setNewEleve({ nom: '', prenom: '', date_naissance: '', sexe: 'M', classe_id: '' }); 
            setShowForm(false); 
            fetchEleves(); 
        } catch (err) { 
            console.log('ERREUR AJOUT:', err);
            alert('Erreur: ' + (err.response?.data?.error || err.message)); 
        } 
    };
    
    const handleDelete = async (id) => { 
        if (confirm('Désactiver ?')) { 
            try { await api.delete(`/eleves/${id}`); fetchEleves(); } catch (err) {} 
        } 
    };
    
    const handleHardDelete = async (id) => { 
        if (confirm('Supprimer définitivement ?')) { 
            try { await api.delete(`/eleves/${id}/hard`); fetchEleves(); } catch (err) {} 
        } 
    };
    
    const handleReactiver = async (id) => { 
        try { await api.put(`/eleves/${id}/reactiver`); fetchEleves(); } catch (err) {} 
    };

    const elevesFiltres = eleves.filter(e => {
        const m = (e.nom + ' ' + e.prenom + ' ' + e.matricule).toLowerCase().includes(search.toLowerCase());
        return m && (!filtreClasse || e.classe_id === filtreClasse);
    });

    if (loading) return <div style={{ textAlign: 'center', padding: 50, color: dark ? '#aaa' : '#888' }}>Chargement...</div>;

    return (
        <div style={{ backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', minHeight: '100vh', padding: 20, transition: '0.3s' }}>
            <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                    <button onClick={() => navigate('/admin/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', backgroundColor: dark ? '#2d3436' : '#fff', border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 8, cursor: 'pointer', color: dark ? '#e0e0e0' : '#555' }}><ArrowLeft size={18} /> Retour</button>
                    <h2 style={{ fontSize: 22, color: dark ? '#e0e0e0' : '#1a1a2e' }}>Gestion des élèves</h2>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <ThemeToggle />
                        <button onClick={() => setShowForm(!showForm)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', backgroundColor: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}>{showForm ? <X size={18} /> : <Plus size={18} />} {showForm ? 'Annuler' : 'Ajouter'}</button>
                    </div>
                </header>

                {showForm && (
                    <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, backgroundColor: dark ? '#1e1e30' : '#fff', padding: 20, borderRadius: 10, marginBottom: 20 }}>
                        <input placeholder="Nom *" value={newEleve.nom} onChange={e => setNewEleve({...newEleve, nom: e.target.value})} style={{ padding: 10, border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 6, fontSize: 14, backgroundColor: dark ? '#2d3436' : '#fff', color: dark ? '#e0e0e0' : '#333' }} required />
                        <input placeholder="Prénom" value={newEleve.prenom} onChange={e => setNewEleve({...newEleve, prenom: e.target.value})} style={{ padding: 10, border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 6, fontSize: 14, backgroundColor: dark ? '#2d3436' : '#fff', color: dark ? '#e0e0e0' : '#333' }} />
                        <input type="date" value={newEleve.date_naissance} onChange={e => setNewEleve({...newEleve, date_naissance: e.target.value})} style={{ padding: 10, border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 6, fontSize: 14, backgroundColor: dark ? '#2d3436' : '#fff', color: dark ? '#e0e0e0' : '#333' }} />
                        <select value={newEleve.sexe} onChange={e => setNewEleve({...newEleve, sexe: e.target.value})} style={{ padding: 10, border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 6, fontSize: 14, backgroundColor: dark ? '#2d3436' : '#fff', color: dark ? '#e0e0e0' : '#333' }}><option value="M">M</option><option value="F">F</option></select>
                        <select value={newEleve.classe_id} onChange={e => setNewEleve({...newEleve, classe_id: e.target.value})} style={{ padding: 10, border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 6, fontSize: 14, backgroundColor: dark ? '#2d3436' : '#fff', color: dark ? '#e0e0e0' : '#333' }} required>
                            <option value="">Classe</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                        </select>
                        <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 10, backgroundColor: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 'bold' }}>Enregistrer</button>
                    </form>
                )}

                <div style={{ display: 'flex', gap: 10, marginBottom: 15 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, backgroundColor: dark ? '#1e1e30' : '#fff', padding: '8px 15px', borderRadius: 8, flex: 1, border: '1px solid ' + (dark ? '#555' : '#ddd') }}>
                        <Search size={18} color={dark ? '#aaa' : '#888'} />
                        <input placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', outline: 'none', flex: 1, fontSize: 14, backgroundColor: 'transparent', color: dark ? '#e0e0e0' : '#333' }} />
                    </div>
                    <select value={filtreClasse} onChange={e => setFiltreClasse(e.target.value)} style={{ padding: 10, border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 8, fontSize: 14, backgroundColor: dark ? '#1e1e30' : '#fff', color: dark ? '#e0e0e0' : '#333' }}>
                        <option value="">Toutes les classes</option>
                        {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                    </select>
                </div>

                <p style={{ color: dark ? '#aaa' : '#888', marginBottom: 10 }}>{elevesFiltres.length} élève(s)</p>

                <div style={{ backgroundColor: dark ? '#1e1e30' : '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: dark ? '0 2px 15px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.05)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead><tr><th>Matricule</th><th>Nom</th><th>Prénom</th><th>Sexe</th><th>Classe</th><th>Statut</th><th>Actions</th></tr></thead>
                        <tbody>
                            {elevesFiltres.map(e => (
                                <tr key={e.id} style={{ backgroundColor: e.statut === 'inactif' ? (dark ? '#3d2020' : '#fff5f5') : 'transparent' }}>
                                    <td>{e.matricule}</td><td><b>{e.nom}</b></td><td>{e.prenom}</td><td>{e.sexe}</td><td>{e.classes?.nom || '-'}</td>
                                    <td><span style={{ color: e.statut === 'actif' ? '#00b894' : '#d63031', fontWeight: 'bold' }}>{e.statut}</span></td>
                                    <td style={{ display: 'flex', gap: 5 }}>
                                        {e.statut === 'actif' ? (
                                            <>
                                                <button onClick={() => handleDelete(e.id)} style={{ padding: 6, backgroundColor: '#fdcb6e', border: 'none', borderRadius: 5, cursor: 'pointer' }}><X size={14} /></button>
                                                <button onClick={() => handleHardDelete(e.id)} style={{ padding: 6, backgroundColor: '#d63031', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer' }}><Trash2 size={14} /></button>
                                            </>
                                        ) : (
                                            <button onClick={() => handleReactiver(e.id)} style={{ padding: 6, backgroundColor: '#00b894', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer' }}><Check size={14} /></button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Eleves;