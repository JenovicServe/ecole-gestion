import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function ImportExcel() {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [valides, setValides] = useState([]);
    const [erreurs, setErreurs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setPreview(null);
        setMessage('');
    };

    const handleUpload = async () => {
        if (!file) { setMessage('Selectionnez un fichier'); return; }
        setLoading(true);
        const formData = new FormData();
        formData.append('fichier', file);
        try {
            const res = await api.post('/import/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setPreview(res.data.data);
            setValides(res.data.data.lignesValides || []);
            setErreurs(res.data.data.erreurs || []);
            setMessage(`${res.data.data.total} lignes - ${res.data.data.valides} valides, ${res.data.data.erreurs} erreurs`);
        } catch (err) {
            setMessage('Erreur: ' + (err.response?.data?.error || 'Upload impossible'));
        } finally { setLoading(false); }
    };

    const handleValider = async () => {
        if (valides.length === 0) return;
        setLoading(true);
        try {
            const res = await api.post('/import/valider', { eleves: valides });
            setMessage(`${res.data.data.inseres} eleves importes !`);
            setPreview(null); setValides([]); setErreurs([]); setFile(null);
        } catch (err) {
            setMessage('Erreur importation');
        } finally { setLoading(false); }
    };

    const handleDownloadModele = async () => {
        try {
            const res = await api.get('/import/modele', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url; link.download = 'modele_import.xlsx';
            link.click(); link.remove();
        } catch (err) { setMessage('Erreur telechargement'); }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button onClick={() => navigate('/admin/dashboard')} style={styles.backBtn}>Retour</button>
                <h1>Import Excel</h1>
                <button onClick={handleDownloadModele} style={styles.modeleBtn}>Modele</button>
            </div>

            <div style={styles.upload}>
                <input type="file" accept=".xlsx,.csv" onChange={handleFileChange} style={{ marginBottom: 10 }} />
                <button onClick={handleUpload} disabled={loading} style={styles.btn}>
                    {loading ? 'Analyse...' : 'Analyser'}
                </button>
            </div>

            {message && <p style={message.includes('importes') || message.includes('valides') ? styles.success : styles.error}>{message}</p>}

            {preview && valides.length > 0 && (
                <div>
                    <p>{valides.length} eleves valides</p>
                    <button onClick={handleValider} style={styles.validerBtn}>Importer {valides.length} eleves</button>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: 20, maxWidth: 900, margin: '0 auto' },
    header: { display: 'flex', gap: 15, alignItems: 'center', marginBottom: 20 },
    backBtn: { padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    modeleBtn: { padding: '10px 20px', backgroundColor: '#17a2b8', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' },
    upload: { backgroundColor: 'white', padding: 20, borderRadius: 10, marginBottom: 20 },
    btn: { padding: '10px 20px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' },
    validerBtn: { padding: '15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 'bold', width: '100%' },
    success: { padding: 10, backgroundColor: '#d4edda', color: '#155724', borderRadius: 5, marginBottom: 10 },
    error: { padding: 10, backgroundColor: '#f8d7da', color: '#721c24', borderRadius: 5, marginBottom: 10 }
};

export default ImportExcel;