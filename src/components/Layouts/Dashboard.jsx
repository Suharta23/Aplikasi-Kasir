import React, { useState, useEffect } from 'react';
import Sidebar from '../Fragments/Sidebar';
import Header from '../Fragments/Header';
import Overlay from '../Elements/Overlay/Overlay';

const DashboardLayout = ({ children, activeMenu, setActiveMenu, menus, hideHeader = false }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const userToken = localStorage.getItem('user');
    if (!userToken) window.location.href = '/'; 
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    // 1. CONTAINER UTAMA: vh-100 (Tinggi Full Layar) & overflow-hidden (Matikan scroll browser)
    <div className="d-flex bg-light vh-100 w-100 overflow-hidden vw-100">
      
      {/* 2. SIDEBAR WRAPPER */}
      <div 
        className={`d-print-none border-end bg-white flex-shrink-0 transition-all ${!isSidebarOpen && !isMobile ? 'd-none' : ''}`}
        style={{ 
          width: '280px',               // Lebar tetap 280px (jangan 0px, nanti isinya gepeng)
          height: '100%', 
          position: isMobile ? 'fixed' : 'relative', // KUNCI: Di HP dia Mengambang (Fixed), di Laptop dia Diam (Relative)
          left: 0,
          top: 0,
          display: (isMobile && !isSidebarOpen) ? 'none' : 'block',
          zIndex: 2000
        }}
      >
        <Sidebar 
          isOpen={isSidebarOpen} isMobile={isMobile} activeMenu={activeMenu}
          setActiveMenu={setActiveMenu} setIsOpen={setIsSidebarOpen} menus={menus}
        />
      </div>

      {/* 3. CONTENT WRAPPER (Kanan) */}
      <div className="d-flex flex-column flex-grow-1 w-100 h-100 position-relative">
        
        {/* Header */}
        {!hideHeader && (
          <div className="d-print-none flex-shrink-0" style={{zIndex: 1020}}>
            <Header 
              isSidebarOpen={isSidebarOpen} 
              setIsSidebarOpen={setIsSidebarOpen} 
              title={activeMenu} 
            />
          </div>
        )}
        
        {/* 4. AREA KONTEN UTAMA (YANG BISA DI-SCROLL) */}
        {/* overflow-auto: Scrollbar ada di sini, bukan di browser */}
        <main className="flex-grow-1 overflow-auto bg-light w-100 p-0 position-relative pb-4">
          {children}
        </main>
      </div>

      {/* OVERLAY MOBILE */}
      {isMobile && isSidebarOpen && (
        <Overlay onClick={() => setIsSidebarOpen(false)} />
      )}
    </div>
  );
};

export default DashboardLayout;