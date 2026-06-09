const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

router.get('/', async (req, res) => {
    try {
        console.log('>>> REQUETE CLASSES RECUE <<<');
        const { data, error } = await supabase
            .from('classes')
            .select('*')
            .order('nom');

        console.log('>>> CLASSES TROUVEES:', data?.length || 0);
        
        if (error) throw error;
        res.json({ success: true, data });
    } catch (error) {
        console.error('>>> ERREUR CLASSES:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;