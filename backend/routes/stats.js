const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Statistiques générales pour l'admin
router.get('/', async (req, res) => {
    try {
        // Nombre d'élèves actifs
        const { count: nbEleves } = await supabase
            .from('eleves')
            .select('*', { count: 'exact', head: true })
            .eq('statut', 'actif');

        // Nombre de classes
        const { count: nbClasses } = await supabase
            .from('classes')
            .select('*', { count: 'exact', head: true });

        // Nombre de professeurs
        const { count: nbProfs } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'professeur');

        // Nombre de parents
        const { count: nbParents } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'parent');

        // Élèves par classe
        const { data: elevesParClasse } = await supabase
            .from('eleves')
            .select('classe_id, classes(nom)')
            .eq('statut', 'actif');

        // Regrouper par classe
        const classesMap = {};
        elevesParClasse.forEach(e => {
            const nomClasse = e.classes?.nom || 'Inconnue';
            classesMap[nomClasse] = (classesMap[nomClasse] || 0) + 1;
        });

        // Notes du dernier trimestre
        const { data: notes } = await supabase
            .from('notes')
            .select('note, trimestre');

        let moyenneGenerale = 0;
        if (notes.length > 0) {
            const somme = notes.reduce((acc, n) => acc + parseFloat(n.note), 0);
            moyenneGenerale = (somme / notes.length).toFixed(2);
        }

        res.json({
            success: true,
            data: {
                nbEleves,
                nbClasses,
                nbProfs,
                nbParents,
                elevesParClasse: classesMap,
                moyenneGenerale: parseFloat(moyenneGenerale),
                totalNotes: notes.length
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Élèves sans notes
router.get('/eleves-sans-notes', async (req, res) => {
    try {
        const { data: eleves } = await supabase
            .from('eleves')
            .select('id, nom, prenom, classes(nom)')
            .eq('statut', 'actif');

        const { data: notes } = await supabase
            .from('notes')
            .select('eleve_id');

        const elevesAvecNotes = [...new Set(notes.map(n => n.eleve_id))];
        const elevesSansNotes = eleves.filter(e => !elevesAvecNotes.includes(e.id));

        res.json({
            success: true,
            data: {
                total: elevesSansNotes.length,
                eleves: elevesSansNotes
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;