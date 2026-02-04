import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const EditBarang = ({ product, onCancel, onSuccess }) => {
  const [categories, setCategories] = useState([]);
  
  // State Data Barang
  const [code, setCode] = useState(product.code);
  const [name, setName] = useState(product.name);
  const [categoryId, setCategoryId] = useState(product.category_id);
  const [price, setPrice] = useState(product.price);
  const [stock, setStock] = useState(product.stock);

  // State Gambar
  const [image, setImage] = useState(null); // File baru yg diupload
  const [preview, setPreview] = useState(
    product.image ? `http://localhost:3000/uploads/${product.image}` : null
  ); // Preview (bisa url lama atau blob baru)

  // Ambil Kategori
  useEffect(() => {
    fetch('http://localhost:3000/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  // Handle Ganti Gambar
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file)); // Tampilkan preview gambar baru
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Pakai FormData karena ada potensi upload file
    const formData = new FormData();
    formData.append('name', name);
    formData.append('category_id', categoryId);
    formData.append('price', price);
    formData.append('stock', stock);
    
    // Hanya append image jika user memilih file baru
    if (image) {
      formData.append('image', image);
    }

    try {
      const response = await fetch(`http://localhost:3000/api/products/${product.id}`, {
        method: 'PUT',
        body: formData // Kirim sebagai FormData
      });

      if (response.ok) {
        Swal.fire('Berhasil!', 'Data barang diperbarui.', 'success');
        onSuccess(); 
      } else {
        throw new Error('Gagal update');
      }
    } catch (error) {
      Swal.fire('Gagal!', 'Terjadi kesalahan server.', 'error');
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-header bg-white border-0 py-3">
        <h5 className="fw-bold text-warning mb-0">Edit Barang</h5>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          
          <div className="row">
            {/* KOLOM KIRI: TEKS */}
            <div className="col-md-8">
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label small text-muted">Kode Barang</label>
                  <input type="text" className="form-control bg-light" readOnly value={code} />
                  <div className="form-text text-muted" style={{fontSize: '10px'}}>
                    Kode barang tidak dapat diubah.
                  </div>
                </div>
                <div className="col-md-8">
                  <label className="form-label small text-muted">Nama Barang</label>
                  <input type="text" className="form-control" required 
                    value={name} onChange={e => setName(e.target.value)} 
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label small text-muted">Kategori</label>
                  <select className="form-select" required
                    value={categoryId} onChange={e => setCategoryId(e.target.value)}
                  >
                    <option value="">Pilih...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small text-muted">Harga (Rp)</label>
                  <input type="number" className="form-control" required 
                    value={price} onChange={e => setPrice(e.target.value)} 
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small text-muted">Stok</label>
                  <input type="number" className="form-control" required 
                    value={stock} onChange={e => setStock(e.target.value)} 
                  />
                </div>
              </div>
            </div>

            {/* KOLOM KANAN: GAMBAR */}
            <div className="col-md-4">
               <label className="form-label small text-muted">Foto Produk</label>
               
               <div className="border rounded-4 p-3 text-center bg-light position-relative" style={{minHeight: '200px'}}>
                  {preview ? (
                    <div className="position-relative">
                      <img src={preview} alt="Preview" className="img-fluid rounded-3 shadow-sm" style={{maxHeight: '180px', objectFit: 'cover'}} />
                      {/* Tombol Reset Gambar (Hanya muncul jika user upload baru) */}
                      {image && (
                        <button 
                          type="button"
                          className="btn btn-sm btn-dark position-absolute top-0 end-0 m-1 rounded-circle"
                          onClick={() => { 
                             setImage(null); 
                             // Kembalikan ke gambar lama (kalau ada)
                             setPreview(product.image ? `http://localhost:3000/uploads/${product.image}` : null);
                          }}
                          title="Batalkan perubahan gambar"
                        >
                          <i className="bi bi-arrow-counterclockwise"></i>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="d-flex flex-column align-items-center justify-content-center h-100 py-4 text-muted">
                      <i className="bi bi-image fs-1 mb-2 opacity-25"></i>
                      <small>Belum ada gambar</small>
                    </div>
                  )}

                  <input 
                    type="file" 
                    accept="image/*"
                    className="position-absolute top-0 start-0 w-100 h-100 opacity-0"
                    style={{cursor: 'pointer'}}
                    onChange={handleImageChange}
                  />
               </div>
               <div className="text-center mt-2">
                 <small className="text-muted fst-italic">Klik gambar untuk mengganti</small>
               </div>
            </div>
          </div>

          <div className="d-flex gap-2 justify-content-end mt-4 border-top pt-3">
            <button type="button" className="btn btn-light" onClick={onCancel}>
              Batal
            </button>
            <button type="submit" className="btn btn-warning px-4 text-white">
              <i className="bi bi-save me-2"></i>Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBarang;