import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const KelolaPegawai = () => {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({ id: '', name: '', email: '', password: '', role: 'kasir' });
  const [image, setImage] = useState(null); // File baru
  const [preview, setPreview] = useState(null); // Preview gambar
  
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Helper URL Gambar
  const getImageUrl = (img) => img ? `http://localhost:3000/uploads/${img}` : null;

  // Ambil Data
  const fetchUsers = () => {
    fetch('http://localhost:3000/api/users')
      .then(res => res.json())
      .then(data => setUsers(data));
  };

  useEffect(() => { fetchUsers(); }, []);

  // Handle Image Change
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Handle Simpan (Pakai FormData)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const url = isEditing 
      ? `http://localhost:3000/api/users/update/${formData.id}` 
      : 'http://localhost:3000/api/users/register';
    const method = isEditing ? 'PUT' : 'POST';

    const data = new FormData();
    data.append('name', formData.name);
    data.append('email', formData.email);
    data.append('role', formData.role);
    if (formData.password) data.append('password', formData.password);
    if (image) data.append('image', image);

    try {
      const res = await fetch(url, { method: method, body: data });
      if (res.ok) {
        Swal.fire('Sukses', 'Data pegawai berhasil disimpan', 'success');
        fetchUsers();
        closeModal();
      }
    } catch (error) { Swal.fire('Error', 'Gagal menyimpan', 'error'); }
  };

  // Handle Hapus
  const handleDelete = (id) => {
    Swal.fire({
      title: 'Yakin hapus pegawai ini?',
      text: "Akses login mereka akan hilang selamanya.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Pecat!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await fetch(`http://localhost:3000/api/users/${id}`, { method: 'DELETE' });
        fetchUsers();
        Swal.fire('Dihapus!', 'Pegawai telah dihapus.', 'success');
      }
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({ id: '', name: '', email: '', password: '', role: 'kasir' });
    setImage(null);
    setPreview(null);
    setIsEditing(false);
  };

  return (
    <div className="container-fluid px-4 pt-4">
      
      {/* HEADER SECTION */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
           <h3 className="fw-bold text-dark mb-0">Tim & Pegawai</h3>
           <p className="text-muted small">Kelola akses login untuk admin dan kasir toko.</p>
        </div>
        <button 
          className="btn btn-primary rounded-pill px-4 py-2 shadow-sm fw-bold" 
          style={{background: 'linear-gradient(45deg, #5a32a3, #8e44ad)', border: 'none'}}
          onClick={() => { closeModal(); setShowModal(true); }}
        >
          <i className="bi bi-person-plus-fill me-2"></i>Tambah Pegawai
        </button>
      </div>

      {/* CARD LIST */}
      <div className="row g-3">
        {users.map(user => (
           <div key={user.id} className="col-md-6 col-xl-4">
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100 position-relative group-hover">
                 <div className="card-body p-4 d-flex align-items-center gap-3">
                    
                    {/* AVATAR */}
                    <div className="position-relative">
                       <div className="rounded-circle overflow-hidden shadow-sm d-flex align-items-center justify-content-center bg-light text-secondary fw-bold fs-3" 
                            style={{width: '70px', height: '70px', border: '3px solid white'}}>
                          {user.image ? (
                             <img src={getImageUrl(user.image)} className="w-100 h-100 object-fit-cover" alt={user.name} />
                          ) : (
                             user.name.charAt(0).toUpperCase()
                          )}
                       </div>
                       {/* Badge Status Online (Hiasan) */}
                       <span className="position-absolute bottom-0 end-0 bg-success border border-white rounded-circle" 
                             style={{width: '15px', height: '15px'}}></span>
                    </div>

                    {/* INFO */}
                    <div className="flex-grow-1 overflow-hidden">
                       <h5 className="fw-bold text-dark mb-1 text-truncate">{user.name}</h5>
                       <small className="text-muted d-block text-truncate mb-2"><i className="bi bi-envelope me-1"></i> {user.email}</small>
                       
                       <span className={`badge rounded-pill px-3 py-1 ${user.role === 'admin' ? 'bg-primary bg-opacity-10 text-primary' : 'bg-success bg-opacity-10 text-success'}`}>
                          {user.role === 'admin' ? <i className="bi bi-shield-lock-fill me-1"></i> : <i className="bi bi-cart-fill me-1"></i>}
                          {user.role.toUpperCase()}
                       </span>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="d-flex flex-column gap-2">
                       <button className="btn btn-sm btn-light text-primary rounded-circle shadow-sm" style={{width:35, height:35}}
                          onClick={() => {
                             setFormData({...user, password: ''}); 
                             setPreview(getImageUrl(user.image));
                             setIsEditing(true);
                             setShowModal(true);
                          }}
                       >
                          <i className="bi bi-pencil-fill"></i>
                       </button>
                       <button className="btn btn-sm btn-light text-danger rounded-circle shadow-sm" style={{width:35, height:35}}
                          onClick={() => handleDelete(user.id)}
                       >
                          <i className="bi bi-trash-fill"></i>
                       </button>
                    </div>

                 </div>
              </div>
           </div>
        ))}
      </div>

      {/* MODAL FORM */}
      {showModal && (
        <div className="modal d-block" style={{background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)'}}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 pb-0">
                <h5 className="fw-bold">{isEditing ? 'Edit Pegawai' : 'Tambah Pegawai Baru'}</h5>
                <button type="button" className="btn-close" onClick={closeModal}></button>
              </div>
              <div className="modal-body p-4">
                <form onSubmit={handleSubmit}>
                  
                  {/* UPLOAD FOTO */}
                  <div className="text-center mb-4">
                     <div className="position-relative d-inline-block">
                        <div className="rounded-circle overflow-hidden bg-light border d-flex align-items-center justify-content-center mx-auto" 
                             style={{width: '100px', height: '100px'}}>
                           {preview ? (
                              <img src={preview} className="w-100 h-100 object-fit-cover" />
                           ) : (
                              <i className="bi bi-camera-fill fs-1 text-secondary opacity-25"></i>
                           )}
                        </div>
                        <label className="btn btn-sm btn-primary rounded-circle position-absolute bottom-0 end-0 shadow-sm" style={{cursor:'pointer'}}>
                           <i className="bi bi-pencil-fill small"></i>
                           <input type="file" className="d-none" accept="image/*" onChange={handleImageChange} />
                        </label>
                     </div>
                     <div className="small text-muted mt-2">Upload Foto Profil</div>
                  </div>

                  <div className="row g-3">
                     <div className="col-12">
                        <label className="form-label small fw-bold text-muted">Nama Lengkap</label>
                        <input type="text" className="form-control rounded-3 py-2" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                     </div>
                     <div className="col-12">
                        <label className="form-label small fw-bold text-muted">Email Login</label>
                        <input type="email" className="form-control rounded-3 py-2" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                     </div>
                     <div className="col-md-6">
                        <label className="form-label small fw-bold text-muted">Password {isEditing && '(Opsional)'}</label>
                        <input type="password" className="form-control rounded-3 py-2" required={!isEditing} placeholder={isEditing ? "******" : ""} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                     </div>
                     <div className="col-md-6">
                        <label className="form-label small fw-bold text-muted">Role</label>
                        <select className="form-select rounded-3 py-2" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                           <option value="kasir">Kasir</option>
                           <option value="admin">Admin</option>
                        </select>
                     </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                    <button type="button" className="btn btn-light rounded-pill px-4" onClick={closeModal}>Batal</button>
                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold" style={{background: '#5a32a3', borderColor: '#5a32a3'}}>Simpan Data</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KelolaPegawai;