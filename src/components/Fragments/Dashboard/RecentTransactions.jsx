import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const RecentTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();

  // Fungsi ambil data
  const fetchData = () => {
    setIsRefreshing(true);
    fetch('http://localhost:3000/api/transactions/recent')
      .then(res => {
        if (!res.ok) throw new Error("Gagal fetch data");
        return res.json();
      })
      .then(data => {
        setTransactions(data);
        setIsLoading(false);
        setTimeout(() => setIsRefreshing(false), 500);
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

  // Format Waktu (Ambil Jam:Menit saja)
  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 h-100 position-relative overflow-hidden">
      
      {/* STYLE KHUSUS */}
      <style>{`
        .trx-item { transition: all 0.2s ease; border-left: 4px solid transparent; }
        .trx-item:hover { 
          background-color: #f8f9fa; 
          transform: translateX(5px); 
          border-left-color: #5a32a3; /* Warna Ungu saat hover */
        }
        .spin-anim { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        
        /* Skeleton Animation */
        .skeleton-row {
          height: 60px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 12px;
          margin-bottom: 10px;
        }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>

      <div className="card-body p-4 d-flex flex-column">
        
        {/* HEADER */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h5 className="fw-bold mb-1 text-dark">Transaksi Terakhir</h5>
            <p className="text-muted small mb-0">5 aktivitas penjualan terbaru</p>
          </div>
          <button 
            onClick={fetchData} 
            className="btn btn-light btn-sm rounded-circle shadow-sm"
            disabled={isRefreshing}
          >
            <i className={`bi bi-arrow-clockwise text-primary ${isRefreshing ? 'spin-anim d-inline-block' : ''}`}></i>
          </button>
        </div>

        {/* LIST TRANSAKSI */}
        <div className="d-flex flex-column gap-2 flex-grow-1">
          {isLoading ? (
            // SKELETON LOADING
            <>
              <div className="skeleton-row"></div>
              <div className="skeleton-row"></div>
              <div className="skeleton-row"></div>
            </>
          ) : transactions.length === 0 ? (
            // EMPTY STATE
            <div className="text-center py-5 text-muted opacity-50">
              <i className="bi bi-receipt fs-1 mb-2 d-block"></i>
              Belum ada transaksi hari ini
            </div>
          ) : (
            // DATA LIST
            transactions.map((trx) => (
              <div 
                key={trx.id} 
                className="trx-item d-flex align-items-center justify-content-between p-3 rounded-3 bg-white border border-light"
                style={{cursor: 'pointer'}}
                onClick={() => navigate('/dashboard')} // Bisa diarahkan ke detail history nanti
              >
                {/* Bagian Kiri: Ikon & Info */}
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-success bg-opacity-10 text-success p-2 rounded-circle d-flex align-items-center justify-content-center" style={{width: 45, height: 45}}>
                    <i className="bi bi-cart-check-fill fs-5"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold mb-0 text-dark" style={{fontSize: '0.95rem'}}>{trx.invoice_code}</h6>
                    <div className="d-flex align-items-center text-muted small">
                      <i className="bi bi-clock me-1" style={{fontSize:'10px'}}></i>
                      {formatTime(trx.date)}
                    </div>
                  </div>
                </div>

                {/* Bagian Kanan: Harga */}
                <div className="text-end">
                  <h6 className="fw-bold text-primary mb-0">
                    + Rp {Number(trx.total_price).toLocaleString('id-ID')}
                  </h6>
                  <span className="badge bg-light text-success border border-success px-2 py-0 rounded-pill" style={{fontSize: '10px'}}>
                    Lunas
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* FOOTER LINK */}
        {!isLoading && transactions.length > 0 && (
          <div className="mt-3 text-center border-top pt-3">
             <button 
               onClick={() => {
                 // Simpan menu aktif ke localStorage agar sidebar pindah
                 localStorage.setItem('activeMenu', 'Riwayat Transaksi');
                 // Paksa reload agar parent component membaca perubahan menu
                 window.location.reload(); 
               }} 
               className="btn btn-link text-decoration-none text-muted small fw-bold"
             >
               Lihat Semua Riwayat <i className="bi bi-arrow-right ms-1"></i>
             </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default RecentTransactions;