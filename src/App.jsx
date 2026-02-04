import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import "./assets/css/main_style.css";

// Import Halaman
import Signin from './Pages/Signin/Index';
import Login from './Pages/Login/Index';
import DashboardPage from './Pages/Dashboard/Index';
import Struk from './Pages/Struk/Index'; // <--- 1. IMPORT HALAMAN STRUK

function App() {
  return (
    <Router>
      <Routes>
        {/* Rute Halaman Utama */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signin />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        
        {/* Rute Khusus Cetak Struk (Akan dibuka di tab/jendela baru) */}
        <Route path="/struk" element={<Struk />} /> {/* <--- 2. DAFTARKAN DI SINI */}
      </Routes>
    </Router>
  )
}

export default App;