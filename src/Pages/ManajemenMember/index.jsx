import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const ManajemenMember = () => {
  const [members, setMembers] = useState([]);
  const [keyword, setKeyword] = useState("");
  
  // State Modal
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ id: '', code: '', name: '', phone: '', address: '' });

  // 1. Fetch Data
  const fetchMembers = () => {
    fetch('http://localhost:3000/api/members')
      .then(res => res.json())
      .then(data => setMembers(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // 2. Handle Form
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isEditing 
      ? `http://localhost:3000/api/members/${form.id}`
      : 'http://localhost:3000/api/members';
    
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const result = await res.json();
      
      if (result.success) {
        Swal.fire('Berhasil', result.message, 'success');
        setShowModal(false);
        fetchMembers();
        resetForm();
      } else {
        Swal.fire('Gagal', 'Terjadi kesalahan database', 'error');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Yakin hapus member ini?',
      text: "Data tidak bisa dikembalikan!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Hapus!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await fetch(`http://localhost:3000/api/members/${id}`, { method: 'DELETE' });
        Swal.fire('Terhapus!', 'Member telah dihapus.', 'success');
        fetchMembers();
      }
    });
  };

  const handleEdit = (member) => {
    setForm(member);
    setIsEditing(true);
    setShowModal(true);
  };

  const resetForm = () => {
    setForm({ id: '', code: '', name: '', phone: '', address: '' });
    setIsEditing(false);
  };

  // 3. Filter Search
  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(keyword.toLowerCase()) || 
    m.code.toLowerCase().includes(keyword.toLowerCase())
  );

  return (
    <div className="container-fluid px-4 pt-4 bg-light" style={{minHeight: '100vh'}}>
      
      <style>{`
        .glass-panel {
          background: white;
          border-radius: 20px;
          border: 1px solid rgba(0,0,0,0.03);
          box-shadow: 0 4px 24px rgba(0,0,0,0.02);
        }
        .member-card {
          transition: 0.2s;
          border-radius: 16px;
          border: 1px solid #f0f0f0;
          background: white;
        }
        .member-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(90, 50, 163, 0.08);
          border-color: #5a32a3;
        }
        .avatar-circle {
          width: 50px; height: 50px;
          border-radius: 50%;
          background: linear-gradient(135deg, #5a32a3 0%, #8e44ad 100%);
          color: white;
          display: flex; align-items: center; justify-content: center;
          font-weight: bold; font-size: 1.2rem;
        }
        
        /* Modal Overlay */
        .modal-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.4); 
            z-index: 9999; /* <--- UPGRADE JADI TINGGI */
            display: flex; align-items: center; justify-content: center;
            backdrop-filter: blur(5px);
          }
        .modal-content-custom {
          background: white; width: 500px; max-width: 90%;
          border-radius: 20px; padding: 25px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.2);
          animation: slideUp 0.3s ease;
        }
        @keyframes slideUp { from { transform: translateY(50px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold text-dark mb-1">Manajemen Member</h3>
          <p className="text-muted small mb-0">Kelola data pelanggan setia POS Pasundan.</p>
        </div>
        <button 
          className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
          style={{background: '#5a32a3', borderColor: '#5a32a3'}}
          onClick={() => { resetForm(); setShowModal(true); }}
        >
          <i className="bi bi-plus-lg me-2"></i> Tambah Member
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="glass-panel p-3 mb-4 d-flex align-items-center">
        <i className="bi bi-search text-muted ms-2 me-3 fs-5"></i>
        <input 
          type="text" 
          className="form-control border-0 bg-transparent fw-bold" 
          placeholder="Cari nama member atau kode..." 
          value={keyword} onChange={e => setKeyword(e.target.value)}
        />
        <span className="badge bg-light text-primary rounded-pill px-3 py-2">
          {filteredMembers.length} Member
        </span>
      </div>

      {/* GRID MEMBER LIST */}
      <div className="row g-3 pb-5">
        {filteredMembers.length === 0 ? (
          <div className="text-center py-5 text-muted opacity-50">
            <i className="bi bi-people fs-1 mb-2 d-block"></i>
            Belum ada data member
          </div>
        ) : (
          filteredMembers.map(member => (
            <div key={member.id} className="col-md-4 col-xl-3">
              <div className="member-card p-4 h-100 position-relative">
                
                {/* Tombol Aksi (Edit/Delete) */}
                <div className="position-absolute top-0 end-0 m-3 d-flex gap-2">
                  <button className="btn btn-sm btn-light text-primary rounded-circle shadow-sm" onClick={() => handleEdit(member)}>
                    <i className="bi bi-pencil-fill"></i>
                  </button>
                  <button className="btn btn-sm btn-light text-danger rounded-circle shadow-sm" onClick={() => handleDelete(member.id)}>
                    <i className="bi bi-trash-fill"></i>
                  </button>
                </div>

                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="avatar-circle">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h6 className="fw-bold text-dark mb-0 text-truncate" style={{maxWidth: '150px'}}>{member.name}</h6>
                    <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill" style={{fontSize: '10px'}}>
                      {member.code}
                    </span>
                  </div>
                </div>

                <div className="small text-muted border-top pt-3">
                  <div className="d-flex align-items-center mb-2">
                    <i className="bi bi-telephone me-2 text-primary opacity-50"></i>
                    {member.phone || '-'}
                  </div>
                  <div className="d-flex align-items-start">
                    <i className="bi bi-geo-alt me-2 text-primary opacity-50 mt-1"></i>
                    <span className="text-truncate-2" style={{lineHeight: '1.2'}}>
                      {member.address || 'Tidak ada alamat'}
                    </span>
                  </div>
                </div>

              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL FORM ADD/EDIT */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content-custom" onClick={e => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">{isEditing ? 'Edit Member' : 'Member Baru'}</h5>
              <button className="btn-close" onClick={() => setShowModal(false)}></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-muted">Kode Member (Unik)</label>
                <input 
                  type="text" name="code" className="form-control bg-light border-0 rounded-3" 
                  placeholder="Contoh: MEM-001" required 
                  value={form.code} onChange={handleChange}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-bold text-muted">Nama Lengkap</label>
                <input 
                  type="text" name="name" className="form-control bg-light border-0 rounded-3" 
                  placeholder="Nama Siswa / Guru" required 
                  value={form.name} onChange={handleChange}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-bold text-muted">No. Telepon / WA</label>
                <input 
                  type="text" name="phone" className="form-control bg-light border-0 rounded-3" 
                  placeholder="08xxxxxxxx" 
                  value={form.phone} onChange={handleChange}
                />
              </div>
              <div className="mb-4">
                <label className="form-label small fw-bold text-muted">Alamat</label>
                <textarea 
                  name="address" className="form-control bg-light border-0 rounded-3" rows="2"
                  placeholder="Alamat domisili..." 
                  value={form.address} onChange={handleChange}
                ></textarea>
              </div>

              <div className="d-grid">
                <button type="submit" className="btn btn-primary rounded-pill py-2 fw-bold" style={{background: '#5a32a3', borderColor: '#5a32a3'}}>
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ManajemenMember;