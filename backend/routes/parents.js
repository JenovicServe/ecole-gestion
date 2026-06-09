const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Lier un parent à un élève
router.post('/lier', async (req, res) => {
    try {
        const { parent_id, eleve_id } = req.body;

        const { data, error } = await supabase
            .from('eleves')
            .update({ parent_id })
            .eq('id', eleve_id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, message: 'Parent lié à l\'élève', data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Voir les enfants d'un parent
router.get('/enfants/:parentId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('eleves')
            .select('*, classes(nom, niveau)')
            .eq('parent_id', req.params.parentId)
            .eq('statut', 'actif');

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Liste de tous les parents
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('role', 'parent')
            .order('nom_complet');

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;