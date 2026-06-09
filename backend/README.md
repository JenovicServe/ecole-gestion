# 🏫 API École Gestion - Backend

API RESTful complète pour la gestion numérique d'un établissement scolaire.
Gestion des élèves, professeurs, parents, notes, bulletins et import Excel.

---

## 🚀 Technologies

| Technologie | Utilité |
|-------------|---------|
| **Node.js** | Environnement d'exécution |
| **Express.js** | Framework API REST |
| **Supabase** | Base de données PostgreSQL + Auth |
| **Multer** | Upload de fichiers |
| **XLSX** | Lecture/écriture de fichiers Excel |
| **JWT** | Authentification sécurisée |

ecole-gestion/
├── profiles          → Utilisateurs (admin, professeur, parent)
├── annees_scolaires  → Années scolaires (2025-2026)
├── classes           → Classes par niveau
├── eleves            → Élèves (matricule auto-généré)
├── matieres          → Matières avec coefficient
├── notes             → Notes par trimestre
└── imports_historique → Historique des imports Excel

 Sécurité
✅ Row Level Security (RLS) activé

✅ JWT pour l'authentification

✅ Validation des données

✅ Protection contre les doublons

✅ CORS configuré

✅ Variables d'environnement (.env)



## 📦 Installation

```bash
# Cloner le projet
git clone https://github.com/votre-compte/ecole-gestion.git
cd ecole-gestion/backend

# Installer les dépendances
npm install