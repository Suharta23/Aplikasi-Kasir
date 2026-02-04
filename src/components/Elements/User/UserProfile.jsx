import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

const UserProfile = () => {
  // 1. STATE
  const [user, setUser] = useState({
    id: null,
    name: 'Loading...',
    role: '...',
    image: null // Tambah state image
  });

  // Helper URL Gambar
  const getImageUrl = (imgName) => `http://localhost:3000/uploads/${imgName}`;

  // 2. USE EFFECT: Ambil data dari LocalStorage & Server
  useEffect(() => {
    // A. Ambil data sementara dari LocalStorage (biar gak loading lama)
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) {
      setUser(prev => ({ ...prev, ...storedUser }));

      // B. Request ke Server untuk dapat data TERBARU (termasuk Foto)
      if (storedUser.id) {
        fetch(`http://localhost:3000/api/users/${storedUser.id}`)
          .then(res => res.json())
          .then(data => {
            if (data) setUser(data);
          })
          .catch(err => console.error("Gagal ambil foto:", err));
      }
    }
  }, []);

  // 3. FUNGSI LOGOUT
  const handleLogout = (e) => {
    e.preventDefault(); 
    Swal.fire({
      title: 'Yakin ingin keluar?',
      text: "Anda harus login kembali untuk mengakses sistem.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ya, Logout',
      cancelButtonText: 'Batal'
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('user');
        localStorage.removeItem('activeMenu');
        Swal.fire({
          title: 'Logout Berhasil!',
          text: 'Sampai jumpa lagi.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          window.location.href = '/';
        });
      }
    });
  };

  return (
    <div className="dropdown">
      <div className="d-flex align-items-center gap-3 dropdown-toggle" id="dropdownProfile" data-bs-toggle="dropdown" style={{ cursor: 'pointer' }}>
        <div className="text-end d-none d-md-block">
          <div className="fw-bold small text-dark text-nowrap">{user.name}</div>
          <div className="text-muted" style={{ fontSize: '10px' }}>{user.role}</div>
        </div>
        
        {/* --- LOGIC TAMPILAN FOTO --- */}
        <div className="rounded-circle overflow-hidden shadow-sm border" style={{width: '35px', height: '35px'}}>
            {user.image ? (
                // JIKA ADA FOTO DI SERVER
                <img 
                  src={getImageUrl(user.image)} 
                  className="w-100 h-100" 
                  style={{objectFit: 'cover'}}
                  alt="profile"
                  onError={(e) => {
                      // Fallback kalau gambar rusak, ganti ke inisial
                      e.target.onerror = null; 
                      e.target.src = `https://ui-avatars.com/api/?name=${user.name}&background=5a32a3&color=fff`;
                  }}
                />
            ) : (
                // JIKA TIDAK ADA FOTO, PAKAI INISIAL
                <img 
                  src={`https://ui-avatars.com/api/?name=${user.name}&background=5a32a3&color=fff`} 
                  className="w-100 h-100" 
                  alt="profile" 
                />
            )}
        </div>

      </div>

      <ul className="dropdown-menu dropdown-menu-end shadow border-0 p-2 mt-2">
        <li>
          <button 
            className="dropdown-item d-flex align-items-center gap-2" 
            onClick={() => {
                localStorage.setItem('activeMenu', 'Profile');
                window.location.reload(); 
            }}
          >
            <i className="bi bi-person"></i> Profile Saya
          </button>
        </li>
        <li><hr className="dropdown-divider" /></li>
        
        {/* TOMBOL LOGOUT */}
        <li>
          <a 
            className="dropdown-item rounded-2 text-danger" 
            href="#" 
            onClick={handleLogout} 
          >
            <i className="bi bi-box-arrow-right me-2"></i> Logout
          </a>
        </li>
      </ul>
    </div>
  );
};

export default UserProfile;