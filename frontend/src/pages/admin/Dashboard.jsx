import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { GraduationCap, School, Users, Calculator, BookOpen, Upload, Building2, Settings, LogOut } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

function Dashboard() {
    const [stats, setStats] = useState(null);
    const navigate = useNavigate();
    const { dark } = useTheme();

    useEffect(() => { fetchStats(); }, []);
    const fetchStats = async () => { try { const r = await api.get('/stats'); setStats(r.data.data); } catch (err) {} };

    if (!stats) return <div style={{ textAlign: 'center', padding: 60, color: dark ? '#aaa' : '#888' }}>Chargement...</div>;

    const cards = [
        { icon: <GraduationCap size={28} />, label: 'Élèves', value: stats.nbEleves, color: '#4CAF50' },
        { icon: <School size={28} />, label: 'Classes', value: stats.nbClasses, color: '#2196F3' },
        { icon: <Users size={28} />, label: 'Professeurs', value: stats.nbProfs, color: '#FF9800' },
        { icon: <Calculator size={28} />, label: 'Moyenne', value: `${stats.moyenneGenerale}/20`, color: '#9C27B0' },
    ];

    const menus = [
        { icon: <GraduationCap size={28} />, label: 'Gérer les élèves', path: '/admin/eleves' },
        { icon: <Upload size={28} />, label: 'Importer Excel', path: '/admin/import' },
        { icon: <Building2 size={28} />, label: 'Voir les classes', path: '/admin/classes' },
        { icon: <Settings size={28} />, label: 'Gestion avancée', path: '/admin/gestion' },
    ];

    return (
        <div style={{ backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', minHeight: '100vh', transition: '0.3s' }}>
            <header style={{ backgroundColor: dark ? '#1e1e30' : '#fff', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: dark ? '0 2px 15px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.06)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <BookOpen size={26} color="#1a73e8" />
                    <h1 style={{ fontSize: 22, color: '#1a73e8', margin: 0 }}>EduManage</h1>
                    <span style={{ backgroundColor: '#1a73e8', color: '#fff', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 'bold' }}>Admin</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                    <ThemeToggle />
                    <button onClick={() => { localStorage.clear(); navigate('/'); }} style={{ padding: '8px 20px', backgroundColor: '#fff', color: '#dc3545', border: '2px solid #dc3545', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <LogOut size={16} /> Déconnexion
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: 1100, margin: '0 auto', padding: '30px 20px' }}>
                <h2 style={{ fontSize: 26, color: dark ? '#e0e0e0' : '#333' }}>Tableau de bord</h2>
                <p style={{ color: dark ? '#aaa' : '#888', marginBottom: 30 }}>Bienvenue sur votre espace d'administration</p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 40 }}>
                    {cards.map((card, i) => (
                        <div key={i} style={{ backgroundColor: dark ? '#1e1e30' : '#fff', padding: '20px 25px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 18, boxShadow: dark ? '0 2px 15px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.05)' }}>
                            <div style={{ width: 55, height: 55, borderRadius: 12, display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: card.color + '20', color: card.color }}>{card.icon}</div>
                            <div>
                                <p style={{ color: dark ? '#aaa' : '#888', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 }}>{card.label}</p>
                                <p style={{ fontSize: 28, fontWeight: 'bold', color: dark ? '#e0e0e0' : '#333' }}>{card.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <h3 style={{ fontSize: 18, color: dark ? '#e0e0e0' : '#333', marginBottom: 15 }}>Accès rapides</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
                    {menus.map((menu, i) => (
                        <div key={i} onClick={() => navigate(menu.path)} style={{ backgroundColor: dark ? '#1e1e30' : '#fff', padding: '30px 20px', borderRadius: 12, textAlign: 'center', cursor: 'pointer', boxShadow: dark ? '0 2px 15px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.05)', transition: '0.2s' }}>
                            <div style={{ color: '#1a73e8' }}>{menu.icon}</div>
                            <p style={{ marginTop: 10, fontWeight: 'bold', color: dark ? '#e0e0e0' : '#333' }}>{menu.label}</p>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}

export default Dashboard;