import React, { useState, useEffect } from 'react';

const DaftarHarga = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // State Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('');

  // 1. AMBIL DATA
  useEffect(() => {
    fetch('http://localhost:3000/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setFilteredProducts(data);
      });

    fetch('http://localhost:3000/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  // 2. LOGIKA FILTER
  useEffect(() => {
    let result = products;

    if (searchTerm) {
      result = result.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.code.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      result = result.filter(item => String(item.category_id) === String(selectedCategory));
    }

    if (sortBy === 'cheap') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'expensive') {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [searchTerm, selectedCategory, sortBy, products]);

  // 3. FUNGSI PRINT
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="container-fluid p-0">
      
      {/* --- 1. CSS KHUSUS PRINT (MAGIC DISINI) --- */}
      <style>
        {`
          @media print {
            /* Atur Kertas A4 */
            @page { size: A4; margin: 15mm; }
            
            /* Sembunyikan elemen Web yang tidak perlu */
            .d-print-none { display: none !important; }
            .d-print-block { display: block !important; }

            /* RESET STYLE AGAR KOTAK & TEGAS (JANGAN ROUNDED) */
            body { background-color: white !important; -webkit-print-color-adjust: exact; }
            .card { 
              border: none !important; 
              box-shadow: none !important; 
              background: none !important;
              border-radius: 0 !important; /* HILANGKAN ROUNDED */
            }
            .rounded-4, .rounded-3, .rounded-pill, .btn, .form-control {
              border-radius: 0 !important; /* PAKSA JADI KOTAK */
            }
            
            /* Styling Tabel Print - Garis Hitam Tipis */
            table { width: 100% !important; border-collapse: collapse; }
            th, td { 
              border: 1px solid #000 !important; /* Garis hitam tegas */
              padding: 6px 10px !important;
              color: #000 !important; 
            }
            thead th {
              background-color: #eee !important; /* Abu muda biar hemat tinta */
              font-weight: bold;
              text-transform: uppercase;
              text-align: center;
              border-bottom: 2px solid #000 !important;
            }
            
            /* Rata Kanan untuk Harga */
            .text-end { text-align: right !important; }
            .text-center { text-align: center !important; }
            
            /* Hilangkan Badge warna-warni saat print, jadikan teks biasa */
            .badge { 
              border: none !important; 
              color: black !important; 
              background: none !important;
              padding: 0; 
              font-weight: normal;
              font-size: 12px;
            }
          }
        `}
      </style>

      {/* --- 2. TAMPILAN WEB (Panel Kontrol) --- */}
      {/* Container ini mirip halaman Stok Barang Bapak: Putih, Rounded, Shadow */}
      <div className='col-12 px-3 px-md-4 pt-4'>
      <div className="card border-0 shadow-sm rounded-4 mb-4 d-print-none">
        <div className="card-body p-4">
          <div className="row g-3 align-items-center">
            
            {/* Judul & Info */}
            <div className="col-md-3">
              <h5 className="fw-bold text-dark mb-1">Daftar Harga</h5>
              <small className="text-muted">Total Menu: {filteredProducts.length}</small>
            </div>

            {/* Search */}
            <div className="col-md-3">
              <div className="input-group">
                <span className="input-group-text bg-light border-0"><i className="bi bi-search text-muted"></i></span>
                <input 
                  type="text" 
                  className="form-control bg-light border-0" 
                  placeholder="Cari nama menu..." 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                />
              </div>
            </div>

            {/* Filter Kategori */}
            <div className="col-md-2">
              <select className="form-select border-0 bg-light" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
                <option value="">Semua Kategori</option>
                {categories.map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
              </select>
            </div>

            {/* Sort */}
            <div className="col-md-2">
              <select className="form-select border-0 bg-light" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="">Urutan Default</option>
                <option value="cheap">Harga Terendah</option>
                <option value="expensive">Harga Tertinggi</option>
              </select>
            </div>

            {/* Tombol Print */}
            <div className="col-md-2">
              <button className="btn btn-primary w-100 fw-bold rounded-3" onClick={handlePrint}>
                <i className="bi bi-printer me-2"></i> Print
              </button>
            </div>
          </div>
        </div>
      </div>
     

      {/* --- 3. AREA TABEL (Konten Utama) --- */}
      {/* Di Web: Card Putih Rounded. Di Print: Kertas Polos Kotak */}
    
      <div className="card border-0 shadow-sm rounded-4 print-area">
        
        {/* === KOP SURAT (Hanya muncul pas Print) === */}
        <div className="d-none d-print-block text-center mb-4 pt-4 px-4">
          <h3 className="fw-bold text-uppercase mb-1" style={{letterSpacing: '2px'}}>POS PASUNDAN</h3>
          <p className="mb-0 small text-uppercase">Jl. Pasundan No. 123, Subang, Jawa Barat</p>
          <div className="border-bottom border-2 border-dark mt-3 mb-2"></div>
          <h4 className="fw-bold text-uppercase mt-4 text-decoration-underline">DAFTAR HARGA RESMI</h4>
        </div>

        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 w-100">
              {/* Header: Di Web (Background Abu Soft), Di Print (Background Abu Tegas) */}
              <thead className="bg-light">
                <tr>
                  <th className="py-3 ps-4 text-secondary text-uppercase small" style={{width: '10%'}}>Kode</th>
                  <th className="py-3 text-secondary text-uppercase small" style={{width: '35%'}}>Nama Menu</th>
                  <th className="py-3 text-secondary text-uppercase small" style={{width: '25%'}}>Kategori</th>
                  <th className="py-3 text-end pe-4 text-secondary text-uppercase small" style={{width: '20%'}}>Harga</th>
                  <th className="py-3 text-center text-secondary text-uppercase small d-print-none" style={{width: '10%'}}>Stok</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-5 fst-italic text-muted">Menu tidak ditemukan</td></tr>
                ) : (
                  filteredProducts.map((item, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td className="ps-4 fw-bold font-monospace text-muted">{item.code}</td>
                      <td>
                        <div className="fw-bold text-dark">{item.name}</div>
                      </td>
                      <td>
                        {/* Di Web: Badge Abu rounded. Di Print: Teks biasa hitam */}
                        <span className="badge bg-secondary bg-opacity-10 text-secondary border border-secondary border-opacity-10 px-2 py-1 rounded-2">
                          {item.category_name}
                        </span>
                      </td>
                      <td className="text-end pe-4 fw-bold text-dark">
                        Rp {item.price.toLocaleString('id-ID')}
                      </td>
                      
                      {/* Stok (Hanya Web) */}
                      <td className="text-center d-print-none">
                        {item.stock > 0 ? 
                          <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2">Ready</span> : 
                          <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-2">Habis</span>
                        }
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </div>

      {/* === FOOTER TANDA TANGAN (Hanya muncul pas Print) === */}
      <div className="d-none d-print-block mt-5 px-4">
        <div className="row">
          <div className="col-8"></div>
          <div className="col-4 text-center">
            <p className="mb-5">Subang, {new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
            <br /><br />
            <p className="fw-bold text-decoration-underline mb-0">( Manager Operasional )</p>
          </div>
        </div>
      </div>

    </div>

  );
};

export default DaftarHarga;