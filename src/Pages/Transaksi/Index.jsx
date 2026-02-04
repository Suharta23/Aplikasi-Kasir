import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const Transaksi = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cash, setCash] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [user, setUser] = useState(null);

  // --- HELPER URL GAMBAR ---
  const getImageUrl = (imageName) => {
    return `http://localhost:3000/uploads/${imageName}`;
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resProd, resCat] = await Promise.all([
        fetch('http://localhost:3000/api/products'),
        fetch('http://localhost:3000/api/categories')
      ]);
      setProducts(await resProd.json());
      setCategories(await resCat.json());
    } catch (error) { console.error(error); }
  };

  // --- LOGIC ---
  const addToCart = (product) => {
    if (product.stock <= 0) return Swal.fire({ icon: 'error', title: 'Oops', text: 'Stok Habis!', timer: 1000, showConfirmButton: false });
    
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      if (existingItem.qty >= product.stock) return Swal.fire({ icon: 'warning', title: 'Maksimal', text: 'Stok tidak cukup', timer: 1000 });
      setCart(cart.map(item => item.id === product.id ? {...item, qty: item.qty + 1} : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateQty = (id, delta) => {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    const newQty = item.qty + delta;
    if (newQty <= 0) setCart(cart.filter(i => i.id !== id));
    else if (newQty <= item.stock) setCart(cart.map(i => i.id === id ? {...i, qty: newQty} : i));
  };

  // FITUR: Tambah 000 otomatis
  const handleAddZero = () => {
    if (!cash) return;
    setCash(prev => prev + "000");
  };

  const grandTotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  
  // FITUR: Hitung kembalian real-time
  const changeAmount = cash ? parseInt(cash) - grandTotal : -grandTotal;

  const handleCheckout = async () => {
    if (grandTotal === 0) return Swal.fire('Kosong', 'Pilih menu dulu!', 'info');
    if (!cash || parseInt(cash) < grandTotal) return Swal.fire('Kurang', 'Uang tidak cukup', 'error');

    setIsProcessing(true);
    try {
      const res = await fetch('http://localhost:3000/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 1,
          total_price: grandTotal,
          cash: parseInt(cash),
          change_amount: parseInt(cash) - grandTotal,
          items: cart
        })
      });

      const result = await res.json();

      if (result.success) {
        // === PRINT STRUK ===
        const printData = {
          invoice: result.invoice, 
          date: new Date().toLocaleString('id-ID'),
          cashier: user?.name || 'Kasir',
          items: cart,
          total: grandTotal,
          cash: parseInt(cash),
          change: parseInt(cash) - grandTotal
        };
        localStorage.setItem('printData', JSON.stringify(printData));
        window.open('/struk', '_blank', 'width=400,height=600,scrollbars=yes');

        // === RESET ===
        Swal.fire({ 
          icon: 'success', 
          title: 'Transaksi Berhasil!', 
          timer: 1500,
          showConfirmButton: false
        });
        
        setCart([]); 
        setCash(""); 
        fetchData(); // Refresh stok
      }
    } catch (err) { 
      Swal.fire('Error', 'Gagal Transaksi', 'error'); 
    } finally { 
      setIsProcessing(false); 
    }
  };

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(keyword.toLowerCase());
    const matchCat = selectedCategory === "All" || String(p.category_id) === String(selectedCategory);
    return matchSearch && matchCat;
  });

  const getCategoryIcon = (name) => {
    const n = name.toLowerCase();
    if (n.includes('coffee')) return 'bi-cup-hot-fill';
    if (n.includes('tea')) return 'bi-cup-fill';
    if (n.includes('food') || n.includes('makan')) return 'bi-egg-fried';
    if (n.includes('snack')) return 'bi-cookie';
    return 'bi-tag-fill';
  };

  return (
    <div className="container-fluid px-4 pt-0 bg-light" style={{ height: '100vh', overflow: 'hidden', marginBottom: '-30px' }}>
      
      <style>{`
        .custom-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-scroll::-webkit-scrollbar-thumb { background-color: #e0e0e0; border-radius: 20px; }
        
        .glass-card { 
          background: white; 
          border-radius: 24px; 
          box-shadow: 0 4px 20px rgba(0,0,0,0.03);
          border: 1px solid rgba(0,0,0,0.02);
        }

        .product-card { 
          transition: all 0.2s; 
          border-radius: 16px; 
          border: 1px solid #f0f0f0;
        }
        .product-card:hover { 
          transform: translateY(-5px); 
          box-shadow: 0 10px 15px rgba(90, 50, 163, 0.1); 
          border-color: #5a32a3; 
        }

        .cat-pill { 
          border-radius: 12px; 
          transition: 0.2s; 
          font-weight: 600; 
          font-size: 0.85rem; 
          cursor: pointer;
          white-space: nowrap;
        }
        .cat-pill:hover { background: #f8f9fa; color: #5a32a3; }
        .cat-pill.active { background: #5a32a3; color: white; box-shadow: 0 4px 10px rgba(90, 50, 163, 0.2); }
        
        .input-group-text-btn {
          cursor: pointer;
          transition: 0.2s;
        }
        .input-group-text-btn:hover {
          background-color: #eaddff !important;
          color: #5a32a3 !important;
        }
      `}</style>

      <div className="row h-100 g-4 py-3">
        
        {/* ================= MODUL KIRI: MENU (70%) ================= */}
        <div className="col-md-8 h-100 d-flex flex-column ">
          <div className="glass-card h-100 d-flex flex-column overflow-hidden p-0 pb-4">
            
            {/* Header Area */}
            <div className="px-4 pt-4 pb-2 bg-white z-index-10 ">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h4 className="fw-bold mb-1" style={{color: '#2d3436'}}>Order Menu</h4>
                  <p className="text-muted small mb-0">Pilih kategori favorit pelanggan</p>
                </div>
                
                <div className="position-relative" style={{width: '280px'}}>
                  <input 
                    type="text" 
                    className="form-control ps-5 border-0 bg-light" 
                    style={{borderRadius: '12px', height: '45px'}}
                    placeholder="Cari sesuatu..." 
                    value={keyword} onChange={e => setKeyword(e.target.value)}
                  />
                  <span className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted">
                    <i className="bi bi-search fs-5"></i>
                  </span>
                </div>
              </div>

              {/* Kategori Tabs */}
              <div className="d-flex gap-2 overflow-auto custom-scroll pb-3">
                <div 
                  className={`cat-pill px-4 py-2 d-flex align-items-center gap-2 ${selectedCategory === "All" ? 'active' : 'bg-light text-muted'}`} 
                  onClick={() => setSelectedCategory("All")}
                >
                  <i className="bi bi-grid-fill fs-6"></i>
                  <span>All Menu</span>
                </div>

                {categories.map(cat => (
                <div 
                      key={cat.id} 
                      className={`cat-pill px-4 py-2 d-flex align-items-center gap-2 ${selectedCategory == cat.id ? 'active' : 'bg-light text-muted'}`} 
                      onClick={() => setSelectedCategory(cat.id)}
                    >
                      <i className={`bi ${getCategoryIcon(cat.name)} fs-6`}></i>
                      <span>{cat.name}</span>
                    </div>
                  ))}
                </div>
            </div>

            {/* Grid Produk (SCROLLABLE AREA) */}
            <div className="flex-grow-1 overflow-auto px-4 pb-4 custom-scroll bg-white">
              <div className="row g-3">
                {filteredProducts.map(product => (
                  <div key={product.id} className="col-xl-3 col-lg-4 col-6">
                    <div className="product-card h-100 bg-white overflow-hidden p-2" onClick={() => addToCart(product)} style={{cursor: 'pointer'}}>
                      
                      {/* --- BAGIAN GAMBAR PRODUK --- */}
                      <div className="position-relative rounded-4 overflow-hidden mb-2 border" style={{height: '140px', backgroundColor: '#f8f9fa'}}>
                        {product.image ? (
                          <img 
                            src={getImageUrl(product.image)} 
                            className="w-100 h-100" 
                            style={{objectFit: 'cover'}} 
                            alt={product.name}
                            onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/150?text=No+Img"; }} // Fallback kalau gambar rusak
                          />
                        ) : (
                          // Placeholder Icon jika tidak ada gambar
                          <div className="w-100 h-100 d-flex align-items-center justify-content-center text-secondary opacity-25">
                            <i className="bi bi-camera-fill fs-1"></i>
                          </div>
                        )}
                        
                        {/* Badge Stok di Pojok Kanan Bawah Gambar */}
                        <div className="position-absolute bottom-0 end-0 m-2">
                           <span className={`badge shadow-sm rounded-3 px-2 py-1 ${product.stock < 5 ? 'bg-danger text-white' : 'bg-white text-dark'}`} style={{fontSize: '10px'}}>
                             {product.stock} left
                           </span>
                        </div>
                      </div>

                      <div className="px-1">
                        <h6 className="fw-bold text-dark text-truncate mb-1" title={product.name}>{product.name}</h6>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="text-primary fw-bold small">Rp {product.price.toLocaleString('id-ID')}</span>
                          <button className="btn btn-sm btn-light rounded-circle text-primary border" style={{width:'24px', height:'24px', padding:0}}>
                            <i className="bi bi-plus" style={{fontSize: '16px'}}></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================= MODUL KANAN: KERANJANG (30%) ================= */}
        <div className="col-md-4  h-100">
          <div className="glass-card h-100 d-flex flex-column overflow-hidden position-relative">
            
            {/* Header Cart */}
            <div className="p-4 border-bottom border-light">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="fw-bold mb-0">Current Order</h5>
                <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2">#{Math.floor(Math.random() * 1000)}</span>
              </div>
              {user && (
                 <div className="mt-3 p-3 rounded-4 bg-light d-flex align-items-center gap-3">
                    <div className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{width:'40px', height:'40px'}}><i className="bi bi-person-fill text-secondary"></i></div>
                    <div><small className="text-muted d-block" style={{fontSize:'10px'}}>KASIR BERTUGAS</small><span className="fw-bold text-dark">{user.name}</span></div>
                 </div>
              )}
            </div>

            {/* List Cart */}
            <div className="flex-grow-1 p-3 overflow-auto custom-scroll">
              {cart.length === 0 ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-muted opacity-50">
                   <i className="bi bi-basket fs-1 mb-2"></i>
                   <span className="small fw-bold">Belum ada pesanan</span>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="d-flex align-items-center gap-3 mb-3 p-2 rounded-4 hover-bg-light transition-all border border-light">
                    {/* Gambar Mini di Cart */}
                    <div className="rounded-3 bg-light d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden" style={{width: '50px', height: '50px'}}>
                       {item.image ? (
                         <img src={getImageUrl(item.image)} className="w-100 h-100 object-fit-cover" />
                       ) : (
                         <i className="bi bi-cup-fill text-secondary opacity-50"></i>
                       )}
                    </div>
                    
                    <div className="flex-grow-1 overflow-hidden">
                      <h6 className="fw-bold mb-0 text-dark small text-truncate">{item.name}</h6>
                      <small className="text-muted" style={{fontSize:'11px'}}>@ Rp {item.price.toLocaleString('id-ID')}</small>
                    </div>
                    <div className="d-flex align-items-center bg-light rounded-pill p-1 border">
                      <button className="btn btn-sm rounded-circle bg-white shadow-sm p-0 text-danger" style={{width:'24px', height:'24px'}} onClick={() => updateQty(item.id, -1)}>-</button>
                      <span className="fw-bold small mx-2" style={{width: '20px', textAlign: 'center'}}>{item.qty}</span>
                      <button className="btn btn-sm rounded-circle bg-white shadow-sm p-0 text-success" style={{width:'24px', height:'24px'}} onClick={() => updateQty(item.id, 1)}>+</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Checkout */}
            <div className="p-4 bg-white border-top border-light shadow-lg" style={{zIndex: 10}}>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted small">Subtotal</span>
                <span className="fw-bold text-dark">Rp {grandTotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="d-flex justify-content-between mb-3 align-items-center">
                <span className="fw-bold text-dark fs-5">Total</span>
                <span className="fw-bold text-primary fs-4">Rp {grandTotal.toLocaleString('id-ID')}</span>
              </div>

              {/* INPUT UANG + SHORTCUT 000 */}
              <div className="mb-2">
                 <div className="input-group bg-light rounded-4 overflow-hidden border">
                    <span className="input-group-text border-0 bg-transparent text-muted ps-3"><i className="bi bi-cash-stack"></i></span>
                    <input 
                      type="number" 
                      className="form-control bg-transparent border-0 fw-bold text-dark shadow-none" 
                      placeholder="Input Tunai"
                      value={cash} onChange={e => setCash(e.target.value)}
                    />
                    <button 
                      className="btn input-group-text-btn fw-bold text-primary border-0 bg-transparent pe-3"
                      onClick={handleAddZero}
                      type="button"
                    >
                      .000
                    </button>
                 </div>
              </div>

              {/* INFO KEMBALIAN REALTIME */}
              <div className="d-flex justify-content-between align-items-center mb-3 px-1" style={{height: '24px'}}>
                 {cash && (
                   <>
                     <small className={changeAmount < 0 ? "text-danger fw-bold" : "text-success fw-bold"}>
                       {changeAmount < 0 ? "Kurang Bayar" : "Kembalian"}
                     </small>
                     <span className={changeAmount < 0 ? "text-danger fw-bold" : "text-success fw-bold"}>
                       Rp {Math.abs(changeAmount).toLocaleString('id-ID')}
                     </span>
                   </>
                 )}
              </div>

              <button 
                className="btn btn-primary w-100 py-3 rounded-4 fw-bold shadow-sm d-flex justify-content-center align-items-center gap-2"
                onClick={handleCheckout} disabled={isProcessing}
                style={{background: 'linear-gradient(45deg, #5a32a3, #8e44ad)', border: 'none'}}
              >
                {isProcessing ? <div className="spinner-border spinner-border-sm text-white"></div> : 
                  <><span>Proses Pembayaran</span><i className="bi bi-arrow-right"></i></>
                }
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Transaksi;