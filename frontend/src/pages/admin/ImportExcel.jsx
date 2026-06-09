import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, Upload, Download, FileSpreadsheet, Check } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useTheme } from '../../context/ThemeContext';

function ImportExcel() {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [valides, setValides] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const { dark } = useTheme();

    const handleUpload = async () => {
        if (!file) return; setLoading(true);
        const fd = new FormData(); fd.append('fichier', file);
        try { const r = await api.post('/import/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); setPreview(r.data.data); setValides(r.data.data.lignesValides || []); setMessage(`${r.data.data.total} lignes - ${r.data.data.valides} valides`); } catch (err) {} finally { setLoading(false); }
    };

    const handleValider = async () => {
        setLoading(true);
        try { const r = await api.post('/import/valider', { eleves: valides }); setMessage(`${r.data.data.inseres} élèves importés !`); setPreview(null); } catch (err) {} finally { setLoading(false); }
    };

    return (
        <div style={{ backgroundColor: dark ? '#1a1a2e' : '#f5f6fa', minHeight: '100vh', padding: 20, transition: '0.3s' }}>
            <div style={{ maxWidth: 800, margin: '0 auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                    <button onClick={() => navigate('/admin/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', backgroundColor: dark ? '#2d3436' : '#fff', border: '1px solid ' + (dark ? '#555' : '#ddd'), borderRadius: 8, cursor: 'pointer', color: dark ? '#e0e0e0' : '#555' }}><ArrowLeft size={18} /> Retour</button>
                    <h2 style={{ fontSize: 22, color: dark ? '#e0e0e0' : '#1a1a2e' }}>Import Excel</h2>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <ThemeToggle />
                        <button onClick={async () => { try { const r = await api.get('/import/modele', { responseType: 'blob' }); const u = URL.createObjectURL(new Blob([r.data])); const a = document.createElement('a'); a.href = u; a.download = 'modele.xlsx'; a.click(); } catch(err){} }} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', backgroundColor: '#0984e3', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}><Download size={16} /> Modèle</button>
                    </div>
                </header>

                <div style={{ backgroundColor: dark ? '#1e1e30' : '#fff', padding: 40, borderRadius: 12, textAlign: 'center', marginBottom: 20 }}>
                    <FileSpreadsheet size={48} color="#1a73e8" />
                    <p style={{ color: dark ? '#aaa' : '#888', margin: '10px 0' }}>Fichier Excel (.xlsx, .csv)</p>
                    <input type="file" accept=".xlsx,.csv" onChange={e => setFile(e.target.files[0])} style={{ margin: '10px 0', color: dark ? '#e0e0e0' : '#333' }} />
                    {file && <p style={{ color: '#1a73e8' }}>{file.name}</p>}
                    <button onClick={handleUpload} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '15px auto 0', padding: '12px 30px', backgroundColor: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold' }}><Upload size={16} /> {loading ? 'Analyse...' : 'Analyser'}</button>
                </div>

                {message && <p style={{ padding: 12, borderRadius: 8, marginBottom: 15, fontWeight: 'bold', textAlign: 'center', backgroundColor: message.includes('importés') ? '#e8f5e9' : '#fff3cd', color: message.includes('importés') ? '#00b894' : '#856404' }}>{message}</p>}

                {preview && valides.length > 0 && (
                    <div style={{ backgroundColor: '#e8f5e9', padding: 25, borderRadius: 12, textAlign: 'center' }}>
                        <p style={{ fontSize: 18 }}><Check size={20} color="#00b894" /> {valides.length} élèves valides</p>
                        <button onClick={handleValider} style={{ padding: '14px 30px', backgroundColor: '#00b894', color: '#fff', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer', fontWeight: 'bold', marginTop: 15 }}>Importer {valides.length} élèves</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ImportExcel;