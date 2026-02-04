import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const TambahBarang = ({ onCancel, onSuccess }) => {
  const [categories, setCategories] = useState([]);
  
  // State Data Barang
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  
  // State Khusus Gambar
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);

  // 1. Ambil Kategori
  useEffect(() => {
    fetch('http://localhost:3000/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  // 2. Generate Kode Otomatis
  useEffect(() => {
    if (categoryId) {
      setCode('Generating...');
      fetch(`http://localhost:3000/api/generate-code/${categoryId}`)
        .then(res => res.json())
        .then(data => setCode(data.code))
        .catch(err => console.error(err));
    }
  }, [categoryId]);

  // 3. Handle saat user memilih file gambar
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      // Buat URL sementara untuk preview gambar
      setPreview(URL.createObjectURL(file));
    }
  };

  // 4. Submit dengan FormData (Wajib untuk upload file)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Gunakan FormData untuk membungkus teks + file
    const formData = new FormData();
    formData.append('code', code);
    formData.append('name', name);
    formData.append('category_id', categoryId);
    formData.append('price', price);
    formData.append('stock', stock);
    
    // Masukkan file gambar jika ada
    if (image) {
      formData.append('image', image);
    }

    try {
      // Perhatikan: Tidak perlu header 'Content-Type': 'application/json'
      // Browser otomatis mengatur tipe data multipart/form-data
      const response = await fetch('http://localhost:3000/api/products', {
        method: 'POST',
        body: formData 
      });

      if (response.ok) {
        Swal.fire('Berhasil!', 'Barang dan gambar berhasil disimpan.', 'success');
        onSuccess();
      } else {
        throw new Error('Gagal simpan');
      }
    } catch (error) {
      Swal.fire('Gagal!', 'Terjadi kesalahan server.', 'error');
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-header bg-white border-0 py-3">
        <h5 className="fw-bold text-primary mb-0">Tambah Barang Baru</h5>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          
          <div className="row">
            {/* KOLOM KIRI: FORM DATA */}
            <div className="col-md-8">
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label small text-muted">Kode (Auto)</label>
                  <input type="text" className="form-control bg-light fw-bold text-primary" readOnly value={code} placeholder="..." />
                </div>
                <div className="col-md-8">
                  <label className="form-label small text-muted">Nama Barang</label>
                  <input type="text" className="form-control" required value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: Kopi Susu" />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label small text-muted">Kategori</label>
                  <select className="form-select" required value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                    <option value="">Pilih Kategori...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small text-muted">Harga (Rp)</label>
                  <input type="number" className="form-control" required value={price} onChange={e => setPrice(e.target.value)} />
                </div>
                <div className="col-md-3">
                  <label className="form-label small text-muted">Stok</label>
                  <input type="number" className="form-control" required value={stock} onChange={e => setStock(e.target.value)} />
                </div>
              </div>
            </div>

            {/* KOLOM KANAN: UPLOAD GAMBAR */}
            <div className="col-md-4">
              <label className="form-label small text-muted">Foto Produk</label>
              
              <div className="border rounded-4 p-3 text-center bg-light position-relative" style={{minHeight: '200px', borderStyle: 'dashed !important'}}>
                {preview ? (
                  // Tampilan jika gambar sudah dipilih
                  <div className="position-relative">
                    <img src={preview} alt="Preview" className="img-fluid rounded-3 shadow-sm" style={{maxHeight: '180px', objectFit: 'cover'}} />
                    <button 
                      type="button"
                      className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 rounded-circle"
                      onClick={() => { setImage(null); setPreview(null); }}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  </div>
                ) : (
                  // Tampilan jika belum ada gambar
                  <div className="d-flex flex-column align-items-center justify-content-center h-100 py-4 text-muted">
                    <i className="bi bi-image fs-1 mb-2 opacity-25"></i>
                    <small>Klik untuk upload gambar</small>
                  </div>
                )}

                {/* Input File Transparan Menutupi Area */}
                {!preview && (
                  <input 
                    type="file" 
                    accept="image/*"
                    className="position-absolute top-0 start-0 w-100 h-100 opacity-0"
                    style={{cursor: 'pointer'}}
                    onChange={handleImageChange}
                  />
                )}
              </div>
              <div className="form-text small text-center mt-2">Format: JPG, PNG (Max 2MB)</div>
            </div>
          </div>

          <div className="d-flex gap-2 justify-content-end mt-4 border-top pt-3">
            <button type="button" className="btn btn-light" onClick={onCancel}>
              <i className="bi bi-arrow-left me-2"></i>Kembali
            </button>
            <button type="submit" className="btn btn-primary px-4">
              <i className="bi bi-save me-2"></i>Simpan Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TambahBarang;