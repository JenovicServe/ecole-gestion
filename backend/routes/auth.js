const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

// Inscription
router.post('/register', async (req, res) => {
    try {
        const { email, password, nom_complet, role, telephone } = req.body;

        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email, password, email_confirm: true
        });
        if (authError) throw authError;

        const { data: profile, error: profileError } = await supabase
            .from('profiles').insert({ user_id: authData.user.id, nom_complet, role, telephone })
            .select().single();
        if (profileError) throw profileError;

        res.status(201).json({ success: true, data: profile });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Connexion
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        const { data: profile } = await supabase
            .from('profiles').select('*').eq('user_id', data.user.id).maybeSingle();

        res.json({ success: true, data: { session: data.session, profile: profile || null } });
    } catch (error) {
        res.status(401).json({ success: false, error: error.message });
    }
});

// Profil connecté
router.get('/me', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (error) throw error;

        const { data: profile } = await supabase
            .from('profiles').select('*').eq('user_id', user.id).maybeSingle();

        res.json({ success: true, data: profile });
    } catch (error) {
        res.status(401).json({ success: false, error: error.message });
    }
});

// Modifier le profil (parent, prof, admin)
router.put('/profile', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError) throw authError;

        const { nom_complet, telephone, new_password } = req.body;

        const updateData = {};
        if (nom_complet) updateData.nom_complet = nom_complet;
        if (telephone) updateData.telephone = telephone;

        if (Object.keys(updateData).length > 0) {
            const { error } = await supabase.from('profiles').update(updateData).eq('user_id', user.id);
            if (error) throw error;
        }

        if (new_password) {
            await supabase.auth.admin.updateUserById(user.id, { password: new_password });
        }

        const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();

        res.json({ success: true, data: profile });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

module.exports = router;