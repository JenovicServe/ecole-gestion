const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Lister toutes les matières
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('matieres')
            .select('*')
            .order('nom');

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Ajouter une matière
router.post('/', async (req, res) => {
    try {
        const { nom, coefficient } = req.body;

        const { data, error } = await supabase
            .from('matieres')
            .insert({ nom, coefficient: coefficient || 1 })
            .select()
            .single();

        if (error) throw error;
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Modifier une matière
router.put('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('matieres')
            .update(req.body)
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Supprimer une matière
router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase
            .from('matieres')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true, message: 'Matière supprimée' });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

module.exports = router;