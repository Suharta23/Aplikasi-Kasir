import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LowStockAlert = () => {
  const [lowStockItems, setLowStockItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();

  const fetchData = () => {
    setIsRefreshing(true);
    fetch('http://localhost:3000/api/products/low-stock')
      .then(res => res.json())
      .then(data => {
        setLowStockItems(data);
        setIsLoading(false);
        setTimeout(() => setIsRefreshing(false), 500); // Delay dikit biar animasi kelihatan
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Helper untuk warna status
  const getStatusColor = (stock) => {
    if (stock === 0) return 'danger'; // Merah (Habis)
    if (stock <= 2) return 'warning'; // Kuning (Kritis)
    return 'primary'; // Biru (Aman/Sedikit)
  };

  // Helper hitung persentase bar (Asumsi batas aman = 10)
  const getProgress = (stock) => {
    const percentage = (stock / 10) * 100;
    return percentage > 100 ? 100 : percentage;
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden position-relative">
      
      {/* CSS KHUSUS WIDGET INI */}
      <style>{`
        .hover-scale:hover { transform: scale(1.02); background-color: #f8f9fa; cursor: pointer; }
        .spin-anim { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        
        /* Skeleton Loading Animation */
        .skeleton {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>

      <div className="card-body p-4 d-flex flex-column">
        
        {/* HEADER: JUDUL & TOMBOL REFRESH */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div className="d-flex align-items-center gap-2">
            <div className="bg-warning bg-opacity-10 text-warning p-2 rounded-circle">
              <i className="bi bi-bell-fill"></i>
            </div>
            <h5 className="fw-bold mb-0 text-dark">Stok Menipis</h5>
          </div>
          
          <button 
            onClick={fetchData} 
            className="btn btn-light btn-sm rounded-circle shadow-sm"
            title="Refresh Data"
            disabled={isRefreshing}
          >
            <i className={`bi bi-arrow-clockwise text-primary ${isRefreshing ? 'spin-anim d-inline-block' : ''}`}></i>
          </button>
        </div>

        {/* KONTEN */}
        <div className="d-flex flex-column gap-3 flex-grow-1">
          
          {isLoading ? (
            // --- SKELETON LOADING (TAMPILAN PURA-PURA LOADING) ---
            [1, 2, 3].map(i => (
              <div key={i} className="d-flex align-items-center gap-3 p-3">
                <div className="skeleton" style={{width: 40, height: 40, borderRadius: '50%'}}></div>
                <div className="flex-grow-1">
                  <div className="skeleton mb-2" style={{width: '60%', height: 14}}></div>
                  <div className="skeleton" style={{width: '40%', height: 10}}></div>
                </div>
              </div>
            ))
          ) : lowStockItems.length === 0 ? (
            // --- KONDISI AMAN ---
            <div className="text-center py-5">
               <div className="mb-3 position-relative d-inline-block">
                 <i className="bi bi-shield-check text-success display-1 opacity-25"></i>
                 <i className="bi bi-check-circle-fill text-success fs-1 position-absolute bottom-0 end-0"></i>
               </div>
               <h6 className="fw-bold text-dark">Semua Stok Aman!</h6>
               <p className="text-muted small">Kerja bagus, tidak ada barang urgent.</p>
            </div>
          ) : (
            // --- LIST ITEM ---
            lowStockItems.map((item) => {
              const color = getStatusColor(item.stock);
              return (
                <div 
                  key={item.id} 
                  className="d-flex align-items-center justify-content-between p-3 rounded-4 border border-light transition-all hover-scale"
                  onClick={() => navigate('/dashboard')} // Nanti arahkan ke halaman edit barang
                >
                  <div className="d-flex align-items-center gap-3 w-100">
                    
                    {/* Icon Status */}
                    <div className={`flex-shrink-0 bg-${color} bg-opacity-10 text-${color} p-3 rounded-4 d-flex align-items-center justify-content-center`} style={{width:50, height:50}}>
                      <i className={`bi ${item.stock === 0 ? 'bi-x-octagon-fill' : 'bi-exclamation-triangle-fill'} fs-5`}></i>
                    </div>

                    {/* Detail & Progress Bar */}
                    <div className="flex-grow-1" style={{minWidth: 0}}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <h6 className="fw-bold mb-0 text-dark text-truncate">{item.name}</h6>
                        <span className={`badge bg-${color} rounded-pill`}>
                          Sisa: {item.stock} {item.unit}
                        </span>
                      </div>
                      
                      {/* Visual Bar */}
                      <div className="progress" style={{height: '6px', borderRadius: '10px'}}>
                        <div 
                          className={`progress-bar bg-${color}`} 
                          role="progressbar" 
                          style={{width: `${getProgress(item.stock)}%`}} 
                        ></div>
                      </div>
                    </div>

                  </div>
                  
                  {/* Panah Navigasi Kecil */}
                  <div className="ms-3 text-muted opacity-25">
                    <i className="bi bi-chevron-right"></i>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER LINK */}
        {!isLoading && lowStockItems.length > 0 && (
          <div className="mt-3 text-center border-top pt-3">
             <button onClick={() => {
                 // Simpan menu aktif ke localStorage agar sidebar pindah
                 localStorage.setItem('activeMenu', 'Stok Barang');
                 // Paksa reload agar parent component membaca perubahan menu
                 window.location.reload(); 
               }}  className="btn btn-link text-decoration-none text-muted small fw-bold">
               Lihat Semua Barang <i className="bi bi-arrow-right ms-1"></i>
             </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default LowStockAlert;