const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Liste de tous les professeurs
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('role', 'professeur')
            .order('nom_complet');

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Assigner un prof comme prof principal d'une classe
router.put('/assigner-classe', async (req, res) => {
    try {
        const { professeur_id, classe_id } = req.body;

        const { data, error } = await supabase
            .from('classes')
            .update({ professeur_principal_id: professeur_id })
            .eq('id', classe_id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, message: 'Professeur assigné à la classe', data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

module.exports = router;