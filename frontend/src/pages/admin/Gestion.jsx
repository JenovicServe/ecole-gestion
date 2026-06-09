import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, Users, BookOpen, UserPlus, Link, Trash2, Edit2, Plus, Save } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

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
    const { dark } = useTheme();

    const [formProf, setFormProf] = useState({ nom_complet: '', email: '', password: '', telephone: '' });
    const [formParent, setFormParent] = useState({ nom_complet: '', email: '', telephone: '' });
    const [selectedProf, setSelectedProf] = useState('');
    const [selectedParent, setSelectedParent] = useState('');
    const [selectedEleve, setSelectedEleve] = useState('');

    useEffect(() => { fetchAll(); }, []);
    const fetchAll = async () => {
        try {
            const [p, c, m, e, a, pa] = await Promise.all([api.get('/admin/professeurs'), api.get('/classes'), api.get('/matieres'), api.get('/eleves'), api.get('/admin/assignations'), api.get('/admin/parents')]);
            setProfesseurs(p.data.data||[]); setClasses(c.data.data||[]); setMatieres(m.data.data||[]); setEleves(e.data.data||[]); setAssignations(a.data.data||[]); setParents(pa.data.data||[]);
        } catch (err) {}
    };

    useEffect(() => { const f = assignations.find(a => a.classe_id === selectedClasse && a.matiere_id === selectedMatiere); setProfOfClasseMatiere(f || null); }, [selectedClasse, selectedMatiere, assignations]);

    const tabs = [
        { key: 'professeurs', icon: <Users size={16} />, label: 'Professeurs' },
        { key: 'assignations', icon: <BookOpen size={16} />, label: 'Assignations' },
        { key: 'parents', icon: <UserPlus size={16} />, label: 'Parents' },
        { key: 'eleves-parents', icon: <Link size={16} />, label: 'Élèves-Parents' },
    ];

    const bg = dark ? '#1e1e30' : '#fff';
    const border = dark ? '#333' : '#ddd';
    const color = dark ? '#e0e0e0' : '#333';

    return (
        <div style={{ backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', minHeight: '100vh', padding: 20, transition: '0.3s' }}>
            <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                <header style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 20 }}>
                    <button onClick={() => navigate('/admin/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', backgroundColor: dark ? '#2d3436' : '#f5f5f5', border: 'none', borderRadius: 8, cursor: 'pointer', color }}><ArrowLeft size={18} /> Retour</button>
                    <h2 style={{ color }}>Gestion avancée</h2>
                    <ThemeToggle />
                </header>

                <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
                    {tabs.map(t => <button key={t.key} onClick={() => setTab(t.key)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', border: 'none', backgroundColor: tab === t.key ? '#1a1a2e' : bg, color: tab === t.key ? '#fff' : color }}>{t.icon} {t.label}</button>)}
                </div>

                {message && <p style={{ padding: 10, backgroundColor: '#e8f5e9', color: '#00b894', borderRadius: 8, marginBottom: 15, fontWeight: 'bold' }}>{message}</p>}

                {tab === 'professeurs' && (
                    <div>
                        <button onClick={() => setShowAddProf(!showAddProf)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', backgroundColor: '#00b894', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', marginBottom: 15 }}><Plus size={16} /> Ajouter</button>
                        {showAddProf && <form onSubmit={async(e)=>{e.preventDefault(); try{await api.post('/admin/professeurs',formProf);setMessage('Ajouté');setShowAddProf(false);fetchAll();}catch(err){}}} style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, backgroundColor: bg, padding: 15, borderRadius: 8, marginBottom: 15 }}>
                            <input placeholder="Nom" value={formProf.nom_complet} onChange={e=>setFormProf({...formProf,nom_complet:e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 5, backgroundColor: dark?'#2d3436':'#fff', color }} required />
                            <input placeholder="Email" type="email" value={formProf.email} onChange={e=>setFormProf({...formProf,email:e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 5, backgroundColor: dark?'#2d3436':'#fff', color }} required />
                            <input placeholder="Mot de passe" type="password" value={formProf.password} onChange={e=>setFormProf({...formProf,password:e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 5, backgroundColor: dark?'#2d3436':'#fff', color }} required />
                            <input placeholder="Téléphone" value={formProf.telephone} onChange={e=>setFormProf({...formProf,telephone:e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 5, backgroundColor: dark?'#2d3436':'#fff', color }} />
                            <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 10, backgroundColor: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer', fontWeight: 'bold' }}><Save size={14} /> Enregistrer</button>
                        </form>}
                        <div style={{ backgroundColor: bg, borderRadius: 10, overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr><th>Nom</th><th>Email</th><th>Cours</th><th>Actions</th></tr></thead>
                                <tbody>{professeurs.map(p=><tr key={p.id}><td><b>{p.nom_complet}</b></td><td>{p.email||'-'}</td><td style={{color:'#1a73e8',fontWeight:'bold'}}>{p.nbCours||0}</td><td><button onClick={()=>{setEditProf(p);setFormProf({nom_complet:p.nom_complet,telephone:p.telephone||'',email:'',password:''});}} style={{ padding:6,backgroundColor:'#fdcb6e',border:'none',borderRadius:5,cursor:'pointer',marginRight:5 }}><Edit2 size={14} /></button><button onClick={async()=>{if(confirm('Supprimer?')){await api.delete(`/admin/professeurs/${p.id}`);fetchAll();}}} style={{ padding:6,backgroundColor:'#d63031',color:'#fff',border:'none',borderRadius:5,cursor:'pointer' }}><Trash2 size={14} /></button></td></tr>)}</tbody></table>
                        </div>
                    </div>
                )}

                {tab === 'assignations' && (
                    <div>
                        <div style={{ display: 'flex', gap: 10, marginBottom: 15, flexWrap: 'wrap' }}>
                            <select value={selectedProf} onChange={e=>setSelectedProf(e.target.value)} style={{ padding:10,border:'1px solid '+border,borderRadius:5,flex:1,minWidth:150,backgroundColor:dark?'#2d3436':'#fff',color }}><option value="">Professeur</option>{professeurs.map(p=><option key={p.id} value={p.id}>{p.nom_complet}</option>)}</select>
                            <select value={selectedClasse} onChange={e=>setSelectedClasse(e.target.value)} style={{ padding:10,border:'1px solid '+border,borderRadius:5,flex:1,minWidth:150,backgroundColor:dark?'#2d3436':'#fff',color }}><option value="">Classe</option>{classes.map(c=><option key={c.id} value={c.id}>{c.nom}</option>)}</select>
                            <select value={selectedMatiere} onChange={e=>setSelectedMatiere(e.target.value)} style={{ padding:10,border:'1px solid '+border,borderRadius:5,flex:1,minWidth:150,backgroundColor:dark?'#2d3436':'#fff',color }}><option value="">Matière</option>{matieres.map(m=><option key={m.id} value={m.id}>{m.nom}</option>)}</select>
                            <button onClick={async()=>{await api.post('/admin/assigner-prof',{professeur_id:selectedProf,classe_id:selectedClasse,matiere_id:selectedMatiere});fetchAll();}} style={{ display:'flex',alignItems:'center',gap:6,padding:'10px 20px',backgroundColor:'#1a1a2e',color:'#fff',border:'none',borderRadius:5,cursor:'pointer',fontWeight:'bold' }}>Assigner</button>
                        </div>
                        {selectedClasse&&selectedMatiere&&<p style={{padding:10,borderRadius:8,backgroundColor:profOfClasseMatiere?'#e8f5e9':'#fff3cd',fontWeight:'bold'}}>{profOfClasseMatiere?`Professeur: ${profOfClasseMatiere.profiles?.nom_complet}`:'Aucun professeur assigné'}</p>}
                        <div style={{ backgroundColor: bg, borderRadius: 10, overflow: 'hidden', marginTop: 10 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr><th>Prof</th><th>Classe</th><th>Matière</th><th></th></tr></thead>
                                <tbody>{assignations.map(a=><tr key={a.id}><td><b>{a.profiles?.nom_complet}</b></td><td>{a.classes?.nom}</td><td>{a.matieres?.nom}</td><td><button onClick={async()=>{await api.delete(`/admin/assignation/${a.id}`);fetchAll();}} style={{ padding:6,backgroundColor:'#d63031',color:'#fff',border:'none',borderRadius:5,cursor:'pointer' }}><Trash2 size={14} /></button></td></tr>)}</tbody></table>
                        </div>
                    </div>
                )}

                {tab === 'parents' && (
                    <div>
                        <button onClick={() => setShowAddParent(!showAddParent)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', backgroundColor: '#00b894', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', marginBottom: 15 }}><Plus size={16} /> Ajouter</button>
                        {showAddParent && <form onSubmit={async(e)=>{e.preventDefault(); await api.post('/admin/parents',{...formParent,password:'Ecole2026'});setMessage('Parent ajouté ! Mot de passe: Ecole2026');setShowAddParent(false);fetchAll();}} style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, backgroundColor: bg, padding: 15, borderRadius: 8, marginBottom: 15 }}>
                            <input placeholder="Nom" value={formParent.nom_complet} onChange={e=>setFormParent({...formParent,nom_complet:e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 5, backgroundColor: dark?'#2d3436':'#fff', color }} required />
                            <input placeholder="Email" type="email" value={formParent.email} onChange={e=>setFormParent({...formParent,email:e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 5, backgroundColor: dark?'#2d3436':'#fff', color }} required />
                            <input placeholder="Téléphone" value={formParent.telephone} onChange={e=>setFormParent({...formParent,telephone:e.target.value})} style={{ padding: 10, border: '1px solid '+border, borderRadius: 5, backgroundColor: dark?'#2d3436':'#fff', color }} />
                            <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 10, backgroundColor: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer', fontWeight: 'bold' }}>Enregistrer</button>
                        </form>}
                        <div style={{ backgroundColor: bg, borderRadius: 10, overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th></tr></thead><tbody>{parents.map(p=><tr key={p.id}><td><b>{p.nom_complet}</b></td><td>{p.email||'-'}</td><td>{p.telephone||'-'}</td></tr>)}</tbody></table>
                        </div>
                    </div>
                )}

                {tab === 'eleves-parents' && (
                    <div>
                        <div style={{ display: 'flex', gap: 10, marginBottom: 15, flexWrap: 'wrap' }}>
                            <select value={selectedParent} onChange={e=>setSelectedParent(e.target.value)} style={{ padding:10,border:'1px solid '+border,borderRadius:5,flex:1,minWidth:150,backgroundColor:dark?'#2d3436':'#fff',color }}><option value="">Parent</option>{parents.map(p=><option key={p.id} value={p.id}>{p.nom_complet}</option>)}</select>
                            <select value={selectedEleve} onChange={e=>setSelectedEleve(e.target.value)} style={{ padding:10,border:'1px solid '+border,borderRadius:5,flex:1,minWidth:150,backgroundColor:dark?'#2d3436':'#fff',color }}><option value="">Élève</option>{eleves.filter(e=>e.statut==='actif').map(e=><option key={e.id} value={e.id}>{e.nom} {e.prenom} ({e.classes?.nom})</option>)}</select>
                            <button onClick={async()=>{await api.post('/admin/lier-parent',{parent_id:selectedParent,eleve_id:selectedEleve});fetchAll();}} style={{ display:'flex',alignItems:'center',gap:6,padding:'10px 20px',backgroundColor:'#1a1a2e',color:'#fff',border:'none',borderRadius:5,cursor:'pointer',fontWeight:'bold' }}>Lier</button>
                        </div>
                        <div style={{ backgroundColor: bg, borderRadius: 10, overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr><th>Élève</th><th>Classe</th><th>Parent</th></tr></thead><tbody>{eleves.filter(e=>e.statut==='actif').map(e=>{const p=parents.find(pp=>pp.id===e.parent_id);return <tr key={e.id}><td><b>{e.nom} {e.prenom}</b></td><td>{e.classes?.nom||'-'}</td><td style={{color:p?'#00b894':'#d63031'}}>{p?p.nom_complet:'Aucun'}</td></tr>})}</tbody></table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Gestion;