import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const Profile = () => {
  const [user, setUser] = useState({ id: '', name: '', email: '', role: '', image: '' });
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activities, setActivities] = useState([]); // State untuk log
  
  // --- STATE BARU: MODAL AKTIVITAS ---
  const [showActivityModal, setShowActivityModal] = useState(false); 

  // State untuk Gambar
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  const storedUser = JSON.parse(localStorage.getItem('user')) || {};
  const userId = storedUser.id;

  const getImageUrl = (imgName) => `http://localhost:3000/uploads/${imgName}`;

  // --- FETCH DATA ---
  useEffect(() => {
    if (userId) {
      // 1. Fetch User Data
      fetch(`http://localhost:3000/api/users/${userId}`)
        .then(res => res.json())
        .then(data => {
          setUser(data);
          if (data.image) setPreview(getImageUrl(data.image));
          setLoading(false);
        })
        .catch(err => console.error(err));

      // 2. Fetch Activity Logs
      // Pastikan backend mengirim cukup banyak data (misal limit 20 atau 50)
      fetch(`http://localhost:3000/api/activity-logs/${userId}`)
        .then(res => res.json())
        .then(data => setActivities(data))
        .catch(err => console.error("Gagal ambil log:", err));
    }
  }, [userId]);

  // --- HANDLE GANTI GAMBAR ---
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // --- UPDATE PROFILE ---
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', user.name);
    formData.append('email', user.email);
    formData.append('role', user.role);
    if (image) formData.append('image', image);

    try {
      const res = await fetch(`http://localhost:3000/api/users/update/${userId}`, {
        method: 'PUT',
        body: formData
      });
      const result = await res.json();
      
      if (result.success) {
        Swal.fire('Berhasil', 'Profil berhasil diperbarui!', 'success');
        const updatedStorage = { ...storedUser, name: user.name, email: user.email };
        localStorage.setItem('user', JSON.stringify(updatedStorage));
        setIsEditing(false);
        window.location.reload();
      }
    } catch (error) {
      Swal.fire('Error', 'Gagal update profil', 'error');
    }
  };

  // --- GANTI PASSWORD ---
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!password) return Swal.fire('Warning', 'Password tidak boleh kosong', 'warning');

    try {
      const formData = new FormData();
      formData.append('name', user.name);
      formData.append('email', user.email);
      formData.append('role', user.role);
      formData.append('password', password); 

      const res = await fetch(`http://localhost:3000/api/users/update/${userId}`, {
        method: 'PUT',
        body: formData
      });
      
      const result = await res.json();
      if (result.success) {
        Swal.fire('Sukses', 'Password berhasil diganti. Login ulang diperlukan.', 'success')
          .then(() => handleLogout());
      }
    } catch (error) {
      Swal.fire('Error', 'Gagal ganti password', 'error');
    }
  };

  // --- LOGOUT ---
  const handleLogout = () => {
    Swal.fire({
      title: 'Keluar Aplikasi?',
      text: "Anda akan diarahkan ke halaman login.",
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Logout'
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('user');
        localStorage.removeItem('activeMenu');
        window.location.href = '/';
      }
    });
  };

  if (loading) return <div className="p-5 text-center">Loading Profile...</div>;

  // --- KOMPONEN ITEM LOG (Biar bisa dipakai ulang di Modal) ---
  const ActivityItem = ({ log, isLast }) => (
    <div className="timeline-item" key={log.id}>
      {!isLast && <div className="timeline-line"></div>}
      <div className="timeline-dot" 
           style={{
             background: log.action_type === 'LOGIN' ? '#5a32a3' : 
                         log.action_type === 'TRANSACTION' ? '#198754' : '#fd7e14',
             boxShadow: log.action_type === 'LOGIN' ? '0 0 0 2px #5a32a3' : 'none',
             border: log.action_type === 'LOGIN' ? '2px solid white' : 'none'
           }}>
      </div>
      <div className="d-flex justify-content-between">
        <div>
          <h6 className="fw-bold mb-1" style={{fontSize:'0.95rem'}}>
            {log.action_type === 'LOGIN' && 'Login ke Dashboard'}
            {log.action_type === 'UPDATE' && 'Update Profil'}
            {log.action_type === 'TRANSACTION' && 'Transaksi Penjualan'}
            {!['LOGIN','UPDATE','TRANSACTION'].includes(log.action_type) && log.action_type}
          </h6>
          <p className="text-muted small mb-0">{log.description}</p>
        </div>
        <span className="badge bg-light text-dark border align-self-start">
          {new Date(log.created_at).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}
          <br/>
          <small className='fw-normal text-muted' style={{fontSize:'9px'}}>
             {new Date(log.created_at).toLocaleDateString('id-ID', {day: 'numeric', month:'short'})}
          </small>
        </span>
      </div>
    </div>
  );

  return (
    <div className="container-fluid px-4 pt-4" style={{background: '#f0f2f5', minHeight: '100vh'}}>
      <style>{`
        .clean-card { background: white; border-radius: 24px; border: none; box-shadow: 0 4px 20px rgba(0,0,0,0.02); padding: 30px; height: 100%; }
        .avatar-container { position: relative; width: 140px; height: 140px; margin: 0 auto 20px; }
        .avatar-circle { width: 100%; height: 100%; border-radius: 50%; background: linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%); display: flex; align-items: center; justify-content: center; font-size: 3.5rem; font-weight: bold; color: #5a32a3; border: 4px solid white; box-shadow: 0 8px 25px rgba(90, 50, 163, 0.15); overflow: hidden; }
        .avatar-edit-btn { position: absolute; bottom: 5px; right: 5px; width: 35px; height: 35px; background: #5a32a3; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: 0.2s; border: 2px solid white; }
        .avatar-edit-btn:hover { transform: scale(1.1); background: #482585; }
        .info-label { font-size: 0.85rem; color: #aaa; margin-bottom: 4px; }
        .info-value { font-size: 1rem; font-weight: 600; color: #333; margin-bottom: 15px; }
        
        /* Timeline Style */
        .timeline-item { position: relative; padding-left: 35px; margin-bottom: 25px; }
        .timeline-line { position: absolute; left: 10px; top: 5px; bottom: -30px; width: 2px; background: #eee; }
        .timeline-item:last-child .timeline-line { display: none; }
        .timeline-dot { position: absolute; left: 4px; top: 5px; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 0 2px #5a32a3; background: #5a32a3; }
        
        .purple-card { background: linear-gradient(135deg, #5a32a3, #8e44ad); color: white; border-radius: 24px; padding: 30px; position: relative; overflow: hidden; }
        .purple-circle { position: absolute; width: 150px; height: 150px; background: rgba(255,255,255,0.1); border-radius: 50%; bottom: -50px; right: -50px; }
        .btn-icon { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition:0.2s; cursor:pointer;}
        .btn-icon:hover { transform: translateY(-3px); }
        .form-clean { background: #f8f9fa; border: none; border-radius: 12px; padding: 10px 15px; }
        .form-clean:focus { background: white; box-shadow: 0 0 0 3px rgba(90,50,163,0.1); }
      `}</style>

      <div className="row g-4">
        
        {/* 1. KIRI ATAS: BIODATA & FOTO */}
        <div className="col-lg-8">
          <div className="clean-card d-flex flex-column flex-md-row align-items-center gap-5">
            <div className="text-center">
              <div className="avatar-container">
                <div className="avatar-circle">
                   {preview ? <img src={preview} alt="Profile" className="w-100 h-100 object-fit-cover" /> : user.name.charAt(0).toUpperCase()}
                </div>
                {isEditing && (
                  <label className="avatar-edit-btn shadow-sm" title="Ganti Foto">
                    <i className="bi bi-camera-fill small"></i>
                    <input type="file" className="d-none" accept="image/*" onChange={handleImageChange} />
                  </label>
                )}
              </div>
              <span className={`badge rounded-pill px-3 py-2 ${user.role === 'admin' ? 'bg-primary' : 'bg-success'} bg-opacity-10 ${user.role === 'admin' ? 'text-primary' : 'text-success'}`}>
                 {user.role ? user.role.toUpperCase() : 'USER'}
              </span>
            </div>
            
            <div className="flex-grow-1 w-100">
              <div className="d-flex justify-content-between align-items-start mb-3 border-bottom pb-3">
                <div>
                   <h3 className="fw-bold m-0 text-dark">{user.name}</h3>
                   <small className="text-muted">Kelola informasi pribadi Anda</small>
                </div>
                {!isEditing && (
                  <button onClick={() => setIsEditing(true)} className="btn btn-light rounded-circle shadow-sm text-primary" style={{width:40, height:40}}>
                    <i className="bi bi-pencil-fill"></i>
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleUpdateProfile}>
                   <div className="row g-3">
                      <div className="col-md-6">
                         <label className="small fw-bold text-muted">Nama Lengkap</label>
                         <input type="text" className="form-control form-clean" value={user.name} onChange={e => setUser({...user, name: e.target.value})} />
                      </div>
                      <div className="col-md-6">
                         <label className="small fw-bold text-muted">Email</label>
                         <input type="email" className="form-control form-clean" value={user.email} onChange={e => setUser({...user, email: e.target.value})} />
                      </div>
                      <div className="col-12 d-flex gap-2 justify-content-end mt-3">
                        <button type="button" onClick={() => { setIsEditing(false); setPreview(getImageUrl(user.image)); }} className="btn btn-light rounded-pill px-4">Batal</button>
                        <button type="submit" className="btn btn-primary rounded-pill px-4" style={{background:'#5a32a3', border:'none'}}>Simpan Perubahan</button>
                      </div>
                   </div>
                </form>
              ) : (
                <div className="row">
                  <div className="col-md-6">
                    <div className="info-label">Email Address</div>
                    <div className="info-value d-flex align-items-center gap-2"><i className="bi bi-envelope text-primary opacity-50"></i> {user.email}</div>
                    <div className="info-label">Tanggal Bergabung</div>
                    <div className="info-value">29 Januari 2026</div>
                  </div>
                  <div className="col-md-6">
                    <div className="info-label">Lokasi</div>
                    <div className="info-value">Subang, Jawa Barat</div>
                    <div className="info-label">Status Akun</div>
                    <div className="info-value text-success d-flex align-items-center gap-1"><i className="bi bi-check-circle-fill"></i> Active Verified</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 2. KANAN ATAS: STATISTIK MINI */}
        <div className="col-lg-4">
          <div className="clean-card">
            <h6 className="fw-bold mb-4">Statistik Akun</h6>
            <div className="p-3 rounded-4 bg-light mb-3 d-flex justify-content-between align-items-center">
              <div><small className="text-muted d-block">ID Pegawai</small><h5 className="fw-bold m-0 text-dark font-monospace">PGW-{user.id.toString().padStart(4, '0')}</h5></div>
              <i className="bi bi-qr-code text-muted fs-2 opacity-25"></i>
            </div>
            <div className="row g-2">
               <div className="col-6"><div className="p-3 rounded-4 bg-white border text-center h-100"><i className="bi bi-shield-check fs-2 text-success mb-2 d-block"></i><small className="d-block text-muted fw-bold">Verified</small></div></div>
               <div className="col-6"><div className="p-3 rounded-4 bg-white border text-center h-100"><i className="bi bi-star-fill fs-2 text-warning mb-2 d-block"></i><small className="d-block text-muted fw-bold">4.9/5.0</small></div></div>
            </div>
          </div>
        </div>

        {/* 3. KIRI BAWAH: TIMELINE AKTIVITAS (LIMIT 4) */}
        <div className="col-lg-8">
          <div className="clean-card">
             <div className="d-flex justify-content-between align-items-center mb-4">
                <h6 className="fw-bold m-0">Aktivitas Terakhir</h6>
                {activities.length > 4 && (
                  <button onClick={() => setShowActivityModal(true)} className="btn btn-sm btn-light text-primary rounded-pill px-3">
                    Lihat Semua
                  </button>
                )}
             </div>

             {activities.length === 0 ? (
               <div className="text-center text-muted py-4 opacity-50">
                 <i className="bi bi-clock-history fs-1 mb-2"></i>
                 <p className="small">Belum ada aktivitas tercatat.</p>
               </div>
             ) : (
               // HANYA TAMPILKAN 4 TERAKHIR (.slice(0, 4))
               activities.slice(0, 4).map((log, index) => (
                 <ActivityItem key={log.id} log={log} isLast={index === 3 || index === activities.length - 1} />
               ))
             )}
          </div>
        </div>

        {/* 4. KANAN BAWAH: UNGU (Ganti Password) */}
        <div className="col-lg-4">
          <div className="purple-card h-100 d-flex flex-column justify-content-between">
             <div className="purple-circle"></div>
             <div>
               <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="bg-white bg-opacity-25 rounded-circle p-2"><i className="bi bi-shield-lock-fill fs-4"></i></div>
                  <h5 className="fw-bold m-0">Keamanan</h5>
               </div>
               <p className="opacity-75 small">Ganti password secara berkala untuk menjaga keamanan data toko.</p>
             </div>
             <form onSubmit={handleChangePassword} className="position-relative mt-3" style={{zIndex:2}}>
               <input type="password" className="form-control border-0 mb-3" placeholder="Password Baru..." style={{borderRadius: '12px', padding: '12px', background:'rgba(255,255,255,0.9)'}} value={password} onChange={e => setPassword(e.target.value)}/>
               <button type="submit" className="btn w-100 fw-bold py-2 shadow-sm" style={{background: '#341f97', color:'white', borderRadius: '12px'}}>Update Password</button>
             </form>
             <button onClick={handleLogout} className="btn btn-outline-light w-100 mt-3 rounded-3 border-0 bg-white bg-opacity-10 text-start px-3">
                <i className="bi bi-box-arrow-right me-2"></i> Logout Aplikasi
             </button>
          </div>
        </div>

      </div>

      {/* --- MODAL LIHAT SEMUA AKTIVITAS --- */}
      {showActivityModal && (
        <div className="modal d-block" style={{background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)', zIndex: 1050}}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 pb-0 pt-4 px-4">
                <h5 className="fw-bold">
                  <i className="bi bi-clock-history text-primary me-2"></i>
                  Riwayat Aktivitas Lengkap
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowActivityModal(false)}></button>
              </div>
              <div className="modal-body p-4">
                {activities.map((log, index) => (
                   <ActivityItem key={log.id} log={log} isLast={index === activities.length - 1} />
                ))}
              </div>
              <div className="modal-footer border-0">
                <button className="btn btn-light rounded-pill px-4" onClick={() => setShowActivityModal(false)}>Tutup</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Profile;