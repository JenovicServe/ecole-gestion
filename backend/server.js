const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'API École en ligne 🚀', version: '1.0.0' });
});

// Routes API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/eleves', require('./routes/eleves'));
app.use('/api/classes', require('./routes/classes'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api/import', require('./routes/import'));
app.use('/api/matieres', require('./routes/matieres'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/parents', require('./routes/parents'));
app.use('/api/professeurs', require('./routes/professeurs'));
app.use('/api/admin', require('./routes/admin'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Serveur démarré sur le port ${PORT}`);
});