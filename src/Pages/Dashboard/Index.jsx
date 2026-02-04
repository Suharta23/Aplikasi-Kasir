import React, { useState, useEffect } from 'react';

// --- IMPORT KOMPONEN ---
// Saya biarkan path ini SESUAI dengan kode yang Bapak kirim terakhir
import Sidebar from '../../components/Fragments/Sidebar'; 
import Header from '../../components/Fragments/Header';


import StatsOverview from '../../components/Fragments/StatsOverview';
import LowStockAlert from '../../components/Fragments/Dashboard/LowStockAlert';
import RecentTransactions from '../../components/Fragments/Dashboard/RecentTransactions';
import SalesChart from '../../components/Fragments/Dashboard/SalesChart';
import StokBarang from '../Barang/StokBarang'; 
import DaftarHarga from '../DaftarHarga/index';
import LaporanHarian from '../LaporanHarian/Index';
import Transaksi from '../Transaksi/Index';
import RiwayatTransaksi from '../RiwayatTransaksi/Index';
import ManajemenMember from '../ManajemenMember/Index';
import Profile from '../Profile/Index';
import KelolaPegawai from '../Pegawai/Index';

const DashboardKasir = () => {
  // --- 1. STATE MENU (MODIFIKASI DI SINI) ---
  const [activeMenu, setActiveMenu] = useState(() => {
    // A. Cek apakah user habis refresh halaman (Prioritas Utama)
    const savedMenu = localStorage.getItem('activeMenu');
    if (savedMenu) return savedMenu;

    // B. Jika Login Baru (LocalStorage Kosong), Cek Role User
    const user = JSON.parse(localStorage.getItem('user')) || {};
    
    // Jika Kasir -> Masuk Profile dulu
    if (user.role === 'kasir') {
        return 'Profile'; 
    }
    
    // Jika Admin -> Masuk Dashboard
    return 'Dashboard'; 
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    localStorage.setItem('activeMenu', activeMenu);
  }, [activeMenu]);

  // --- RENDER CONTENT ---
  const renderContent = () => {
    switch (activeMenu) {
      case 'Dashboard':
        return (
          <>
            <StatsOverview />

            <div className="px-3 px-md-4 mt-4">
              <SalesChart />
            </div>

            <div className="px-3 px-md-4 mt-4 pb-4"> {/* Tambah padding bottom */}
              <div className="row g-4">
                <div className="col-lg-8">
                  <RecentTransactions />
                </div>
                <div className="col-lg-4">
                  <LowStockAlert />
                </div>
              </div>
            </div>
          </>
        );
      case 'Stok Barang': return <StokBarang />;
      case 'Transaksi Kasir': return <Transaksi />;
      case 'Daftar Harga': return <DaftarHarga />;
      case 'Laporan Harian': return <LaporanHarian />;
      case 'Riwayat Transaksi': return <RiwayatTransaksi />;
      case 'Manajemen Member': return <ManajemenMember />;
      case 'Profile': return <Profile />;
      case 'Kelola Pegawai': return <KelolaPegawai />;
      default: return null;
    }
  };

  return (
    // 1. CONTAINER UTAMA: vh-100 (Tinggi Pas Layar) & overflow-hidden (Anti Scroll Body)
    <div className="d-flex bg-light vh-100 font-sans overflow-hidden vw-100">
      
      {/* 2. SIDEBAR WRAPPER: Statis di kiri */}
      <div 
        style={{
          width: isSidebarOpen ? '280px' : '0px', 
          opacity: isSidebarOpen ? 1 : 0,          
          transition: 'all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)', 
          whiteSpace: 'nowrap', 
          overflow: 'hidden',   
          flexShrink: 0         
        }}
      >
        <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
      </div>

      {/* 3. KONTEN KANAN WRAPPER */}
      <div className="d-flex flex-column flex-grow-1 h-100 position-relative" 
           style={{
             transition: 'all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)',
             width: isSidebarOpen ? 'calc(100% - 280px)' : '100%'
           }}
      >
        
        {/* HEADER: Ditaruh di luar <main> agar tetap diam di atas */}
        {activeMenu !== 'Transaksi Kasir' && (
          <div className="flex-shrink-0"> {/* flex-shrink-0 agar header tidak gepeng */}
             <Header 
                isSidebarOpen={isSidebarOpen} 
                setIsSidebarOpen={setIsSidebarOpen} 
                title={activeMenu} 
             />
          </div>
        )}

        {/* 4. AREA SCROLL: Hanya bagian ini yang boleh discroll */}
        <main className="flex-grow-1 overflow-auto custom-scroll position-relative">
           <div key={activeMenu} style={{animation: 'fadeInUp 0.5s ease-out forwards'}}>
              {renderContent()}
           </div>
        </main>

      </div>

      {/* CSS Scrollbar Cantik */}
      <style>{`
        /* Animasi */
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Scrollbar hanya untuk area konten */
        .custom-scroll::-webkit-scrollbar { width: 8px; }
        .custom-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scroll::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        .font-sans { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
      `}</style>

    </div>
  );
};

export default DashboardKasir;