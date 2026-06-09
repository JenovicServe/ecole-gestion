const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// ============ PROFESSEURS ============

// Ajouter un professeur
router.post('/professeurs', async (req, res) => {
    try {
        const { email, password, nom_complet, telephone } = req.body;
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
        if (authError) throw authError;

        const { data, error } = await supabase.from('profiles').insert({
            user_id: authData.user.id, nom_complet, role: 'professeur', telephone
        }).select().single();
        if (error) throw error;

        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Modifier un professeur
router.put('/professeurs/:id', async (req, res) => {
    try {
        const { nom_complet, telephone } = req.body;
        const { data, error } = await supabase.from('profiles').update({ nom_complet, telephone }).eq('id', req.params.id).select().single();
        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Supprimer un professeur
router.delete('/professeurs/:id', async (req, res) => {
    try {
        const { data: profile } = await supabase.from('profiles').select('user_id').eq('id', req.params.id).single();
        if (profile) await supabase.auth.admin.deleteUser(profile.user_id);
        await supabase.from('profiles').delete().eq('id', req.params.id);
        res.json({ success: true, message: 'Professeur supprime' });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Liste des professeurs avec stats
router.get('/professeurs', async (req, res) => {
    try {
        const { data, error } = await supabase.from('profiles').select('*').eq('role', 'professeur').order('nom_complet');
        if (error) throw error;

        // Pour chaque prof, compter ses assignations
        const { data: assignations } = await supabase.from('professeur_matieres').select('*');
        const profsAvecStats = data.map(p => ({
            ...p,
            nbCours: assignations.filter(a => a.professeur_id === p.id).length
        }));

        res.json({ success: true, data: profsAvecStats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ============ ASSIGNATIONS ============

// Assigner un prof
router.post('/assigner-prof', async (req, res) => {
    try {
        const { professeur_id, classe_id, matiere_id } = req.body;
        const { data, error } = await supabase.from('professeur_matieres').insert({ professeur_id, classe_id, matiere_id }).select().single();
        if (error) throw error;
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Voir les assignations (avec filtre optionnel par classe)
router.get('/assignations', async (req, res) => {
    try {
        let query = supabase.from('professeur_matieres').select('*, profiles(nom_complet), classes(nom), matieres(nom)');
        if (req.query.classe_id) query = query.eq('classe_id', req.query.classe_id);
        if (req.query.matiere_id) query = query.eq('matiere_id', req.query.matiere_id);
        const { data, error } = await query;
        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Supprimer une assignation
router.delete('/assignation/:id', async (req, res) => {
    try {
        await supabase.from('professeur_matieres').delete().eq('id', req.params.id);
        res.json({ success: true, message: 'Assignation supprimee' });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// ============ PARENTS ============

// Ajouter un parent
router.post('/parents', async (req, res) => {
    try {
        const { email, password, nom_complet, telephone } = req.body;
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
        if (authError) throw authError;

        const { data, error } = await supabase.from('profiles').insert({
            user_id: authData.user.id, nom_complet, role: 'parent', telephone
        }).select().single();
        if (error) throw error;

        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Liste des parents
router.get('/parents', async (req, res) => {
    try {
        const { data, error } = await supabase.from('profiles').select('*').eq('role', 'parent').order('nom_complet');
        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Lier un parent à un élève
router.post('/lier-parent', async (req, res) => {
    try {
        const { parent_id, eleve_id } = req.body;
        const { data, error } = await supabase.from('eleves').update({ parent_id }).eq('id', eleve_id).select().single();
        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

module.exports = router;