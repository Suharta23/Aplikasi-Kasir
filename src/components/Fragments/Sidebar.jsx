import React, { useState, useEffect } from 'react';

const Sidebar = ({ activeMenu, setActiveMenu }) => {
  // 1. AMBIL DATA USER
  const storedUser = JSON.parse(localStorage.getItem('user')) || { id: null, role: 'kasir', name: 'User', image: null };
  const [user, setUser] = useState(storedUser);

  const getImageUrl = (imgName) => `http://localhost:3000/uploads/${imgName}`;

  // Fetch Data Terbaru
  useEffect(() => {
    if (storedUser.id) {
      fetch(`http://localhost:3000/api/users/${storedUser.id}`)
        .then(res => res.json())
        .then(data => { if (data) setUser(data); })
        .catch(err => console.error(err));
    }
  }, []);

  const allMenus = [
    { name: 'Dashboard', icon: 'bi-grid-fill', roles: ['admin'] },
    { name: 'Transaksi Kasir', icon: 'bi-cart-fill', roles: ['admin', 'kasir'] },
    { name: 'Stok Barang', icon: 'bi-box-seam-fill', roles: ['admin'] },
    { name: 'Daftar Harga', icon: 'bi-tags-fill', roles: ['admin'] },
    { name: 'Laporan Harian', icon: 'bi-bar-chart-fill', roles: ['admin'] },
    { name: 'Riwayat Transaksi', icon: 'bi-clock-history', roles: ['admin', 'kasir'] },
    { name: 'Manajemen Member', icon: 'bi-people-fill', roles: ['admin', 'kasir'] },
    { name: 'Kelola Pegawai', icon: 'bi-person-badge-fill', roles: ['admin'] }, 
  ];

  const allowedMenus = allMenus.filter(menu => menu.roles.includes(user.role));

  // Cek apakah sedang di halaman Profile
  const isProfileActive = activeMenu === 'Profile';

  return (
    // 1. BACKGROUND GRADASI UNGU (Sama dengan Tombol Transaksi)
   // Tambahkan minWidth: '280px' agar isi sidebar TETAP UTUH walau wadahnya mengecil
<div className="vh-100 border-end d-flex flex-column text-white shadow-lg" 
     style={{ 
       width: '280px', // Tetap set lebar asli konten
       minWidth: '280px', // KUNCI UTAMA: Agar konten tidak "gepeng" saat animasi menutup
       background: 'linear-gradient(180deg, #5a32a3 0%, #8e44ad 100%)' 
     }}>
      
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        /* MENU UTAMA STYLE */
        .sidebar-btn {
          color: rgba(255, 255, 255, 0.7);
          font-weight: 500;
          transition: all 0.3s ease;
          border-radius: 12px; position: relative; overflow: hidden; z-index: 1;
        }
        .sidebar-btn:hover { background-color: rgba(255, 255, 255, 0.15); color: #fff; padding-left: 24px !important; }
        
        .sidebar-btn.active {
          background: #ffffff;
          color: #5a32a3 !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
          font-weight: 700;
        }
        .sidebar-btn.active i { color: #5a32a3 !important; }

        /* USER CARD STYLE (FOOTER) */
        .user-card { 
          transition: all 0.3s ease; 
          border: 1px solid rgba(255,255,255,0.1); 
          background: rgba(255,255,255,0.1); 
          cursor: pointer;
        }
        .user-card:hover { 
          background: rgba(255,255,255,0.2); 
          transform: translateY(-3px);
        }

        /* STATE PROFILE AKTIF (Sama seperti menu di atas) */
        .user-card.active {
          background: #ffffff !important;
          border-color: #ffffff;
          box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.2);
        }
        
        /* Ubah warna teks saat Profile Aktif */
        .user-card.active h6 { color: #5a32a3 !important; }
        .user-card.active small { color: #8e44ad !important; opacity: 0.8 !important; }
        .user-card.active i { color: #5a32a3 !important; }
      `}</style>

      {/* BRAND HEADER */}
      <div className="p-4 d-flex align-items-center gap-3 pb-4 border-bottom border-white border-opacity-10">
        <div className="bg-white text-primary d-flex align-items-center justify-content-center rounded-4 shadow-sm" style={{width: 48, height: 48}}>
           <i className="bi bi-calculator-fill fs-4" style={{color: '#5a32a3'}}></i>
        </div>
        <div>
          <h5 className="fw-bolder mb-0 text-white" style={{letterSpacing: '-0.5px', fontSize:'1.1rem'}}>POS PASUNDAN</h5>
          <div className="d-flex align-items-center gap-1">
             <span className="badge bg-warning rounded-pill" style={{width:6, height:6, padding:0}}></span>
             <small className="text-white-50 fw-bold" style={{fontSize: '10px'}}>ONLINE SYSTEM</small>
          </div>
        </div>
      </div>

      {/* MENU LIST */}
      <div className="flex-grow-1 overflow-auto px-3 hide-scrollbar pt-4">
        <small className="text-white-50 fw-bold ms-3 mb-3 d-block opacity-75" style={{ fontSize: '10px', letterSpacing: '1.2px' }}>MAIN MENU</small>
        <ul className="list-unstyled d-flex flex-column gap-1">
          {allowedMenus.map((item) => (
            <li key={item.name}>
              <button
                onClick={() => setActiveMenu(item.name)}
                className={`btn w-100 text-start d-flex align-items-center gap-3 px-3 py-3 sidebar-btn 
                  ${activeMenu === item.name ? 'active' : ''}`}
              >
                <i className={`bi ${item.icon} fs-5`}></i>
                <span style={{ fontSize: '0.95rem' }}>{item.name}</span>
                {activeMenu === item.name && (
                  <i className="bi bi-chevron-right ms-auto" style={{fontSize: '12px'}}></i>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* FOOTER USER INFO (PROFILE BUTTON) */}
      <div className="p-3 mt-auto">
        {/* Tambahkan onClick untuk pindah ke Profile */}
        <div 
          onClick={() => setActiveMenu('Profile')} 
          className={`user-card p-3 rounded-4 d-flex align-items-center gap-3 ${isProfileActive ? 'active' : ''}`}
        >
           
           <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm flex-shrink-0 text-primary fw-bold overflow-hidden bg-white" 
                style={{width: 42, height: 42}}>
              
              {user.image ? (
                <img 
                  src={getImageUrl(user.image)} 
                  alt="User" 
                  className="w-100 h-100 object-fit-cover"
                  onError={(e) => { e.target.onerror = null; e.target.style.display='none'; e.target.nextSibling.style.display='block'; }} 
                />
              ) : (
                <span style={{color: '#5a32a3'}}>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
              )}

            </div>
           
           <div className="overflow-hidden flex-grow-1">
              <h6 className="fw-bold mb-0 text-truncate text-white" style={{fontSize:'0.95rem'}}>{user.name || 'User'}</h6>
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-white-50 text-uppercase" style={{fontSize: '10px', letterSpacing: '0.5px', fontWeight:600}}>
                  {user.role}
                </small>
                {/* Ikon panah berubah jika aktif */}
                {isProfileActive ? 
                  <i className="bi bi-check-circle-fill text-success" style={{fontSize:'14px'}}></i> : 
                  <i className="bi bi-gear-fill text-white-50" style={{fontSize:'14px'}}></i>
                }
              </div>
           </div>
        </div>
        
        <div className="text-center mt-3 mb-1">
          <small className="text-white-90 opacity-50 fw-bold" style={{fontSize: '9px'}}>VERSION 2.0.0 PRO</small>
        </div>
      </div>

    </div>
  );
};

export default Sidebar;