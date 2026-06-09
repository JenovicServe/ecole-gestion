const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Lister tous les élèves
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('eleves')
            .select('*, classes(nom, niveau)')
            .order('nom');

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Ajouter un élève
router.post('/', async (req, res) => {
    try {
        const { nom, prenom, date_naissance, sexe, classe_id, parent_id } = req.body;

        // Vérifier les doublons
        const { data: existant } = await supabase
            .from('eleves')
            .select('id')
            .eq('nom', nom)
            .eq('prenom', prenom)
            .eq('classe_id', classe_id)
            .eq('statut', 'actif')
            .maybeSingle();

        if (existant) {
            return res.status(400).json({ 
                success: false, 
                error: 'Un élève avec le même nom et prénom existe déjà dans cette classe.' 
            });
        }

        const eleveData = {
            nom,
            prenom,
            date_naissance,
            sexe,
            classe_id,
            parent_id: parent_id || null
        };

        const { data, error } = await supabase
            .from('eleves')
            .insert(eleveData)
            .select()
            .single();

        if (error) throw error;
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Modifier un élève
router.put('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('eleves')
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

// Désactiver un élève (soft delete)
router.delete('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('eleves')
            .update({ statut: 'inactif' })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, message: 'Élève désactivé', data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Supprimer définitivement un élève (hard delete)
router.delete('/:id/hard', async (req, res) => {
    try {
        // Supprimer d'abord les notes de l'élève
        await supabase
            .from('notes')
            .delete()
            .eq('eleve_id', req.params.id);

        // Puis supprimer l'élève
        const { error } = await supabase
            .from('eleves')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ success: true, message: 'Élève supprimé définitivement' });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Réactiver un élève
router.put('/:id/reactiver', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('eleves')
            .update({ statut: 'actif' })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, message: 'Élève réactivé', data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Élèves par classe
router.get('/classe/:classeId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('eleves')
            .select('*, classes(nom, niveau)')
            .eq('classe_id', req.params.classeId)
            .eq('statut', 'actif')
            .order('nom');

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Rechercher un élève
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        const { data, error } = await supabase
            .from('eleves')
            .select('*, classes(nom, niveau)')
            .or(`nom.ilike.%${q}%,prenom.ilike.%${q}%,matricule.ilike.%${q}%`);

        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;