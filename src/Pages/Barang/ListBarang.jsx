import React from 'react';

const ListBarang = ({ data, loading, onDelete, onTambah, onEdit }) => {
  
  // Fungsi helper untuk menyusun URL gambar
  const getImageUrl = (imageName) => {
    return `http://localhost:3000/uploads/${imageName}`;
  };

  return (
    <div className="card border-0 shadow-sm rounded-4">
      {/* HEADER: Judul & Tombol Tambah */}
      <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
        <h5 className="fw-bold mb-0 text-secondary">Daftar Stok Barang</h5>
        <button 
          className="btn btn-primary btn-sm rounded-3 shadow-sm"
          onClick={onTambah} 
        >
          <i className="bi bi-plus-lg me-2"></i>Tambah Barang
        </button>
      </div>
      
      {/* TABEL */}
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="bg-light">
              <tr>
                <th className="ps-4 border-0">Kode</th>
                <th className="border-0">Gambar</th> {/* KOLOM BARU */}
                <th className="border-0">Nama Barang</th>
                <th className="border-0">Kategori</th>
                <th className="border-0">Harga</th>
                <th className="border-0 text-center">Stok</th>
                <th className="border-0 text-end pe-4">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                 <tr><td colSpan="7" className="text-center py-5">Loading data...</td></tr>
              ) : data.length === 0 ? (
                 <tr><td colSpan="7" className="text-center py-5 text-muted">Belum ada barang data.</td></tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id}>
                    {/* 1. KODE */}
                    <td className="ps-4 fw-medium text-secondary">{item.code}</td>
                    
                    {/* 2. GAMBAR (BARU) */}
                    <td>
                      {item.image ? (
                        <img 
                          src={getImageUrl(item.image)} 
                          alt={item.name} 
                          className="rounded-3 shadow-sm border"
                          style={{ width: '50px', height: '50px', objectFit: 'cover' }} 
                        />
                      ) : (
                        // Placeholder jika tidak ada gambar
                        <div className="bg-light rounded-3 d-flex align-items-center justify-content-center border text-muted" 
                             style={{ width: '50px', height: '50px' }}>
                          <i className="bi bi-image"></i>
                        </div>
                      )}
                    </td>

                    {/* 3. NAMA */}
                    <td className="fw-bold text-dark">{item.name}</td>
                    
                    {/* 4. KATEGORI */}
                    <td>
                      <span className="badge bg-light text-secondary border">
                        {item.category_name || 'Umum'}
                      </span>
                    </td>
                    
                    {/* 5. HARGA */}
                    <td>Rp {item.price.toLocaleString('id-ID')}</td>
                    
                    {/* 6. STOK */}
                    <td className="text-center">
                      <span className={`badge ${item.stock < 10 ? 'bg-danger' : 'bg-success bg-opacity-10 text-success'}`}>
                        {item.stock} pcs
                      </span>
                    </td>
                    
                    {/* 7. AKSI */}
                    <td className="text-end pe-4">
                      <button className="btn btn-sm btn-light text-primary me-2" onClick={() => onEdit(item)}>
                        <i className="bi bi-pencil-square"></i>
                      </button>
                      <button 
                        className="btn btn-sm btn-light text-danger" 
                        onClick={() => onDelete(item.id, item.name)} 
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListBarang;