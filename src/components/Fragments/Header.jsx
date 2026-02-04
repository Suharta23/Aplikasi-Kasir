import React, { useState, useEffect } from 'react';
import UserProfile from '../Elements/User/UserProfile';

const Header = ({ isSidebarOpen, setIsSidebarOpen, title }) => {
  // --- STATE TANGGAL OTOMATIS ---
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 60000); // Update tiap menit
    return () => clearInterval(timer);
  }, []);

  // Format Tanggal: "Kamis, 30 Januari 2026"
  const formattedDate = currentDate.toLocaleDateString('id-ID', {
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric'
  });

  return (
    // HEADER CONTAINER DENGAN GLASS EFFECT
    <header 
      className="d-flex justify-content-between align-items-center m-3 m-md-4 p-3 rounded-4 sticky-top transition-all"
      style={{
        background: 'rgba(255, 255, 255, 0.85)', // Putih transparan
        backdropFilter: 'blur(12px)',             // Efek blur di belakangnya
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.03)', // Bayangan sangat halus
        border: '1px solid rgba(255, 255, 255, 0.5)',
        zIndex: 1000
      }}
    >
      
      {/* CSS KHUSUS UNTUK HEADER */}
      <style>{`
        .btn-toggle {
          width: 45px; height: 45px;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s ease;
          background: white;
          color: #64748b;
        }
        .btn-toggle:hover {
          background: #f1f5f9;
          color: #5a32a3; /* Ungu saat hover */
          transform: scale(1.05);
        }
        
        .header-icon-btn {
          width: 40px; height: 40px;
          border-radius: 50%;
          background: transparent;
          color: #94a3b8;
          transition: 0.2s;
        }
        .header-icon-btn:hover {
          background: #f8fafc;
          color: #5a32a3;
        }
      `}</style>

      {/* --- BAGIAN KIRI: TOGGLE & JUDUL --- */}
      <div className="d-flex align-items-center gap-3">
        
        {/* Tombol Sidebar Toggle */}
        <button 
          className="btn btn-toggle border-0 shadow-sm rounded-circle" 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          title={isSidebarOpen ? "Tutup Sidebar" : "Buka Sidebar"}
        >
          <i className={`bi ${isSidebarOpen ? 'bi-text-indent-right' : 'bi-text-indent-left'} fs-4`}></i>
        </button>

        {/* Judul Halaman & Tanggal */}
        <div>
           <h5 className="mb-0 fw-bold text-dark" style={{letterSpacing: '-0.5px'}}>
              {title}
           </h5>
           <small className="text-muted d-none d-sm-block" style={{fontSize: '11px', marginTop: '-2px'}}>
              <i className="bi bi-calendar4-week me-1"></i> {formattedDate}
           </small>
        </div>
      </div>

      {/* --- BAGIAN KANAN: NOTIFIKASI & PROFILE --- */}
      <div className="d-flex align-items-center gap-2">
      

        {/* Komponen User Profile (Yang sudah kita buat sebelumnya) */}
        <UserProfile />
        
      </div>

    </header>
  );
};

export default Header;