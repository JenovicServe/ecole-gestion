import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import Eleves from './pages/admin/Eleves';
import Classes from './pages/admin/Classes';
import ImportExcel from './pages/admin/ImportExcel';
import Gestion from './pages/admin/Gestion';
import DashboardProf from './pages/professeur/Dashboard';
import DashboardParent from './pages/parent/Dashboard';

function App() {
    return (
        <ThemeProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/eleves" element={<Eleves />} />
                    <Route path="/admin/classes" element={<Classes />} />
                    <Route path="/admin/import" element={<ImportExcel />} />
                    <Route path="/admin/gestion" element={<Gestion />} />
                    <Route path="/professeur/dashboard" element={<DashboardProf />} />
                    <Route path="/parent/dashboard" element={<DashboardParent />} />
                </Routes>
            </Router>
        </ThemeProvider>
    );
}

export default App;