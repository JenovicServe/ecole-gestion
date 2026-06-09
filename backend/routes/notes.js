const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Saisir une note
router.post('/', async (req, res) => {
    try {
        const { eleve_id, matiere_id, professeur_id, trimestre, note, appreciation } = req.body;

        const { data, error } = await supabase
            .from('notes')
            .insert({
                eleve_id,
                matiere_id,
                professeur_id,
                trimestre: parseInt(trimestre),
                note: parseFloat(note),
                appreciation: appreciation || ''
            })
            .select()
            .single();

        if (error) throw error;
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Saisir plusieurs notes d'un coup (pour une classe)
router.post('/batch', async (req, res) => {
    try {
        const { notes } = req.body; // tableau de notes

        const { data, error } = await supabase
            .from('notes')
            .insert(notes)
            .select();

        if (error) throw error;
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Notes d'un élève par trimestre
router.get('/eleve/:eleveId', async (req, res) => {
    try {
        const { trimestre } = req.query;

        let query = supabase
            .from('notes')
            .select('*, matieres(nom, coefficient)')
            .eq('eleve_id', req.params.eleveId)
            .order('created_at', { ascending: false });

        if (trimestre) {
            query = query.eq('trimestre', parseInt(trimestre));
        }

        const { data, error } = await query;

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Notes d'une classe par matière et trimestre
router.get('/classe/:classeId', async (req, res) => {
    try {
        const { matiere_id, trimestre } = req.query;

        let query = supabase
            .from('notes')
            .select('*, eleves(nom, prenom, matricule), matieres(nom, coefficient)')
            .eq('trimestre', parseInt(trimestre));

        if (matiere_id) {
            query = query.eq('matiere_id', matiere_id);
        }

        // Filtrer par classe via les élèves
        const { data, error } = await query;

        if (error) throw error;

        // Filtrer manuellement par classe
        const { data: elevesClasse } = await supabase
            .from('eleves')
            .select('id')
            .eq('classe_id', req.params.classeId);

        const idsEleves = elevesClasse.map(e => e.id);
        const notesFiltrees = data.filter(n => idsEleves.includes(n.eleve_id));

        res.json({ success: true, data: notesFiltrees });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Bulletin d'un élève (toutes les matières d'un trimestre)
router.get('/bulletin/:eleveId/:trimestre', async (req, res) => {
    try {
        // Récupérer les notes
        const { data: notes, error } = await supabase
            .from('notes')
            .select('*, matieres(nom, coefficient)')
            .eq('eleve_id', req.params.eleveId)
            .eq('trimestre', parseInt(req.params.trimestre));

        if (error) throw error;

        // Récupérer l'élève
        const { data: eleve } = await supabase
            .from('eleves')
            .select('*, classes(nom, niveau)')
            .eq('id', req.params.eleveId)
            .single();

        // Calculer la moyenne
        let totalPoints = 0;
        let totalCoef = 0;
        notes.forEach(n => {
            totalPoints += n.note * n.matieres.coefficient;
            totalCoef += n.matieres.coefficient;
        });
        const moyenne = totalCoef > 0 ? (totalPoints / totalCoef).toFixed(2) : 0;

        res.json({
            success: true,
            data: {
                eleve,
                notes,
                moyenne: parseFloat(moyenne),
                trimestre: parseInt(req.params.trimestre)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Modifier une note
router.put('/:id', async (req, res) => {
    try {
        const { note, appreciation } = req.body;

        const updateData = {};
        if (note !== undefined) updateData.note = parseFloat(note);
        if (appreciation !== undefined) updateData.appreciation = appreciation;

        const { data, error } = await supabase
            .from('notes')
            .update(updateData)
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Supprimer une note
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('notes')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true, message: 'Note supprimée' });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

module.exports = router;