const express = require('express');
const router = express.Router();
const multer = require('multer');
const XLSX = require('xlsx');
const supabase = require('../config/supabase');

// Configuration multer (stockage en mémoire)
const upload = multer({ storage: multer.memoryStorage() });

// Upload et analyse du fichier Excel
router.post('/upload', upload.single('fichier'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'Aucun fichier fourni' });
        }

        // Lire le fichier Excel
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(sheet);

        if (data.length === 0) {
            return res.status(400).json({ success: false, error: 'Fichier vide' });
        }

        // Récupérer les classes existantes
        const { data: classes } = await supabase
            .from('classes')
            .select('id, nom');

        const classesMap = {};
        classes.forEach(c => { classesMap[c.nom] = c.id; });

        // Analyser chaque ligne
        const valides = [];
        const erreurs = [];

        for (let i = 0; i < data.length; i++) {
            const ligne = data[i];
            const erreursLigne = [];

            // Vérifier les champs obligatoires
            if (!ligne.Nom) erreursLigne.push('Nom manquant');
            if (!ligne.Prenom) erreursLigne.push('Prénom manquant');
            if (!ligne.Classe) erreursLigne.push('Classe manquante');
            if (!ligne.Sexe) erreursLigne.push('Sexe manquant');

            // Vérifier si la classe existe
            if (ligne.Classe && !classesMap[ligne.Classe]) {
                erreursLigne.push(`Classe "${ligne.Classe}" inexistante`);
            }

            // Vérifier le sexe
            if (ligne.Sexe && !['M', 'F'].includes(ligne.Sexe)) {
                erreursLigne.push('Sexe doit être M ou F');
            }

            if (erreursLigne.length === 0) {
                valides.push({
                    nom: ligne.Nom,
                    prenom: ligne.Prenom || '',
                    date_naissance: ligne.Date_Naissance || null,
                    sexe: ligne.Sexe,
                    classe_id: classesMap[ligne.Classe],
                    statut: 'actif'
                });
            } else {
                erreurs.push({
                    ligne: i + 2,
                    donnees: ligne,
                    erreurs: erreursLigne
                });
            }
        }

        res.json({
            success: true,
            data: {
                total: data.length,
                valides: valides.length,
                erreurs: erreurs.length,
                preview: valides.slice(0, 5),
                erreurs: erreurs.slice(0, 10),
                lignesValides: valides
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Valider et insérer les élèves
router.post('/valider', async (req, res) => {
    try {
        const { eleves } = req.body;

        if (!eleves || eleves.length === 0) {
            return res.status(400).json({ success: false, error: 'Aucun élève à importer' });
        }

        const inseres = [];
        const echoues = [];

        for (const eleve of eleves) {
            const { error } = await supabase
                .from('eleves')
                .insert({
                    nom: eleve.nom,
                    prenom: eleve.prenom,
                    date_naissance: eleve.date_naissance,
                    sexe: eleve.sexe,
                    classe_id: eleve.classe_id,
                    statut: 'actif'
                });

            if (error) {
                echoues.push({ eleve, erreur: error.message });
            } else {
                inseres.push(eleve);
            }
        }

        res.json({
            success: true,
            data: {
                total: eleves.length,
                inseres: inseres.length,
                echoues: echoues.length,
                details_echoues: echoues.slice(0, 10)
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Télécharger le modèle Excel
router.get('/modele', async (req, res) => {
    try {
        // Récupérer la liste des classes
        const { data: classes } = await supabase
            .from('classes')
            .select('nom')
            .order('nom');

        const nomsClasses = classes.map(c => c.nom).join(', ');

        // Créer le fichier modèle avec des noms congolais
        const modele = [
            {
                Nom: 'KASONGO',
                Prenom: 'Franck',
                Date_Naissance: '12/03/2010',
                Sexe: 'M',
                Classe: classes[0]?.nom || '6ème A'
            },
            {
                Nom: 'MUTOMBO',
                Prenom: 'Grâce',
                Date_Naissance: '15/05/2011',
                Sexe: 'F',
                Classe: classes[1]?.nom || '6ème B'
            },
            {
                Nom: 'TSHIBAMBA',
                Prenom: 'Daniel',
                Date_Naissance: '22/08/2009',
                Sexe: 'M',
                Classe: classes[2]?.nom || '5ème A'
            }
        ];

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(modele);

        // Ajouter une feuille d'information
        const info = [
            { Information: 'Classes disponibles :' },
            { Information: nomsClasses },
            { Information: '' },
            { Information: 'Sexe : M pour Masculin, F pour Féminin' },
            { Information: 'Date : JJ/MM/AAAA' }
        ];
        const wsInfo = XLSX.utils.json_to_sheet(info);

        XLSX.utils.book_append_sheet(wb, ws, 'Eleves');
        XLSX.utils.book_append_sheet(wb, wsInfo, 'Info');

        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', 'attachment; filename=modele_import_eleves.xlsx');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;