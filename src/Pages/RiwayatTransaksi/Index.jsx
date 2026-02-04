import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const RiwayatTransaksi = () => {
  const today = new Date().toISOString().split('T')[0];
  
  const [transactions, setTransactions] = useState([]);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [searchTerm, setSearchTerm] = useState(""); // Fitur tambahan: Cari Invoice
  
  // State Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedTrx, setSelectedTrx] = useState(null);
  const [detailItems, setDetailItems] = useState([]);

  // 1. Fetch Data
  const fetchHistory = () => {
    fetch(`http://localhost:3000/api/history?startDate=${startDate}&endDate=${endDate}`)
      .then(res => res.json())
      .then(data => setTransactions(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchHistory();
  }, [startDate, endDate]);

  // 2. View Detail
  const handleViewDetail = async (trx) => {
    setSelectedTrx(trx);
    try {
      const res = await fetch(`http://localhost:3000/api/history/${trx.id}/items`);
      const items = await res.json();
      setDetailItems(items);
      setShowModal(true);
    } catch (error) {
      Swal.fire('Error', 'Gagal memuat detail', 'error');
    }
  };

  // 3. Reprint Struk
  const handleReprint = async (trx) => {
    try {
      const res = await fetch(`http://localhost:3000/api/history/${trx.id}/items`);
      const items = await res.json();

      const printData = {
        invoice: trx.invoice_code,
        date: new Date(trx.date).toLocaleString('id-ID'),
        cashier: trx.cashier_name || 'Admin',
        items: items.map(item => ({
          name: item.product_name,
          price: item.price_at_transaction,
          qty: item.quantity
        })),
        total: trx.total_price,
        cash: trx.cash,
        change: trx.change_amount
      };

      localStorage.setItem('printData', JSON.stringify(printData));
      window.open('/struk', '_blank', 'width=400,height=600,scrollbars=yes');

    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'Gagal memproses struk', 'error');
    }
  };

  // Filter Search Invoice (Client Side)
  const filteredTransactions = transactions.filter(trx => 
    trx.invoice_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalRevenue = filteredTransactions.reduce((acc, curr) => acc + Number(curr.total_price), 0);

  return (
    <div className="container-fluid px-4 pt-4 bg-light" style={{minHeight: '100vh'}}>
      
      {/* --- MODERN CSS STYLING --- */}
      <style>{`
        /* Card Styling */
        .glass-panel {
          background: white;
          border-radius: 20px;
          border: 1px solid rgba(0,0,0,0.03);
          box-shadow: 0 4px 24px rgba(0,0,0,0.02);
        }

        /* Modern Input Date */
        .input-date-custom {
          border: 1px solid #eee;
          background: #fcfcfc;
          border-radius: 12px;
          padding: 10px 15px;
          font-weight: 600;
          color: #555;
          transition: 0.2s;
        }
        .input-date-custom:focus {
          border-color: #5a32a3;
          box-shadow: 0 0 0 3px rgba(90, 50, 163, 0.1);
          outline: none;
        }

        /* Floating Table Rows */
        .table-modern { border-collapse: separate; border-spacing: 0 8px; }
        .table-modern tbody tr {
          background: white;
          box-shadow: 0 2px 5px rgba(0,0,0,0.02);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .table-modern tbody tr:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.05);
          z-index: 10;
          position: relative;
        }
        .table-modern td {
          border: none;
          padding: 15px 20px;
          vertical-align: middle;
        }
        .table-modern td:first-child { border-top-left-radius: 16px; border-bottom-left-radius: 16px; }
        .table-modern td:last-child { border-top-right-radius: 16px; border-bottom-right-radius: 16px; }

        /* Modal Animation */
        .modal-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0,0,0,0.4); 
          z-index: 9999; /* <--- UPGRADE KE 9999 (Biar di atas Sidebar) */
          display: flex; align-items: center; justify-content: center;
          backdrop-filter: blur(5px); /* Efek Blur Kaca */
        }
        .modal-animate { animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes slideUp { from { transform: translateY(50px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>

      {/* HEADER & SUMMARY CARD */}
      <div className="row g-4 mb-4">
        <div className="col-md-8">
          <h3 className="fw-bold text-dark mb-1">Riwayat Transaksi</h3>
          <p className="text-muted small">Pantau semua pemasukan dan detail penjualan di sini.</p>
          
          {/* SEARCH & FILTER BAR */}
          <div className="d-flex gap-3 align-items-center mt-3 bg-white p-2 rounded-4 shadow-sm d-inline-flex">
            <div className="d-flex align-items-center px-3 border-end">
              <i className="bi bi-calendar4-week text-primary me-2"></i>
              <input type="date" className="border-0 bg-transparent fw-bold text-dark" value={startDate} onChange={e => setStartDate(e.target.value)} style={{outline:'none', width:'110px'}} />
              <span className="mx-2 text-muted">-</span>
              <input type="date" className="border-0 bg-transparent fw-bold text-dark" value={endDate} onChange={e => setEndDate(e.target.value)} style={{outline:'none', width:'110px'}} />
            </div>
            <div className="position-relative">
              <input 
                type="text" 
                className="form-control border-0 bg-light rounded-pill ps-5" 
                placeholder="Cari No. Invoice..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            </div>
          </div>
        </div>

        {/* STAT CARD (GRADIENT) */}
        <div className="col-md-4">
          <div className="p-4 rounded-4 text-white shadow-lg h-100 d-flex flex-column justify-content-center position-relative overflow-hidden" 
               style={{background: 'linear-gradient(135deg, #5a32a3 0%, #8e44ad 100%)'}}>
            <i className="bi bi-wallet2 position-absolute top-0 end-0 opacity-25" style={{fontSize: '8rem', marginRight: '-20px', marginTop: '-20px'}}></i>
            <span className="opacity-75 mb-1 fw-bold">Total Pendapatan (Periode Ini)</span>
            <h2 className="fw-bold mb-0">Rp {totalRevenue.toLocaleString('id-ID')}</h2>
            <small className="opacity-75 mt-2"><i className="bi bi-check-circle-fill me-1"></i> {filteredTransactions.length} Transaksi Berhasil</small>
          </div>
        </div>
      </div>

      {/* MODERN TABLE */}
      <div className="pb-5">
        <div className="table-responsive">
          <table className="table table-modern w-100">
            <thead>
              <tr>
                <th className="ps-4 text-muted small text-uppercase border-0">Invoice Info</th>
                <th className="text-muted small text-uppercase border-0">Kasir</th>
                <th className="text-muted small text-uppercase border-0 text-end">Total Belanja</th>
                <th className="pe-4 text-muted small text-uppercase border-0 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-5 bg-transparent shadow-none">
                    <div className="opacity-50">
                      <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                      Tidak ada data transaksi ditemukan
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(trx => (
                  <tr key={trx.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-light p-2 rounded-3 text-primary">
                          <i className="bi bi-receipt fs-4"></i>
                        </div>
                        <div>
                          <div className="fw-bold text-dark">{trx.invoice_code}</div>
                          <small className="text-muted">
                            <i className="bi bi-clock me-1"></i>
                            {new Date(trx.date).toLocaleDateString('id-ID')} • {new Date(trx.date).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'})}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center" style={{width:'30px', height:'30px'}}>
                          <i className="bi bi-person-fill small"></i>
                        </div>
                        <span className="fw-bold text-secondary small">{trx.cashier_name || 'Admin'}</span>
                      </div>
                    </td>
                    <td className="text-end">
                      <h6 className="fw-bold text-dark mb-0">Rp {Number(trx.total_price).toLocaleString('id-ID')}</h6>
                      <small className="text-success" style={{fontSize:'10px'}}>● Lunas</small>
                    </td>
                    <td className="text-center pe-4">
                      <div className="d-flex justify-content-center gap-2">
                        <button 
                          className="btn btn-light text-primary rounded-3 shadow-sm border-0" 
                          title="Lihat Detail" 
                          onClick={() => handleViewDetail(trx)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button 
                          className="btn btn-light text-dark rounded-3 shadow-sm border-0" 
                          title="Cetak Ulang" 
                          onClick={() => handleReprint(trx)}
                        >
                          <i className="bi bi-printer"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DETAIL (APP-LIKE) */}
      {showModal && selectedTrx && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="glass-panel modal-animate overflow-hidden" style={{width: '450px', maxWidth:'90%'}} onClick={e => e.stopPropagation()}>
            
            <div className="p-4 bg-light border-bottom d-flex justify-content-between align-items-center">
              <div>
                <h5 className="fw-bold mb-0">Detail Transaksi</h5>
                <small className="text-muted font-monospace">{selectedTrx.invoice_code}</small>
              </div>
              <button className="btn-close shadow-none" onClick={() => setShowModal(false)}></button>
            </div>
            
            <div className="p-4 custom-scroll" style={{maxHeight: '60vh', overflowY: 'auto'}}>
              {/* List Barang */}
              {detailItems.map((item, idx) => (
                <div key={idx} className="d-flex align-items-center justify-content-between mb-3 border-bottom border-light pb-2">
                  <div className="d-flex align-items-center gap-3">
                    <div className="bg-light rounded-3 d-flex align-items-center justify-content-center" style={{width:'40px', height:'40px'}}>
                       <span className="fw-bold text-muted">{item.quantity}x</span>
                    </div>
                    <div>
                      <div className="fw-bold text-dark small">{item.product_name}</div>
                      <small className="text-muted" style={{fontSize:'11px'}}>@ Rp {item.price_at_transaction.toLocaleString('id-ID')}</small>
                    </div>
                  </div>
                  <div className="fw-bold text-dark small">
                    Rp {item.subtotal.toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
              
              {/* Summary Payment */}
              <div className="bg-light rounded-4 p-3 mt-4">
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted small">Total Tagihan</span>
                  <span className="fw-bold text-primary fs-5">Rp {Number(selectedTrx.total_price).toLocaleString('id-ID')}</span>
                </div>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="text-muted">Tunai</span>
                  <span>Rp {Number(selectedTrx.cash).toLocaleString('id-ID')}</span>
                </div>
                <div className="d-flex justify-content-between small">
                  <span className="text-muted">Kembali</span>
                  <span className="text-success fw-bold">Rp {Number(selectedTrx.change_amount).toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            <div className="p-3 border-top bg-white">
              <button 
                className="btn btn-primary w-100 rounded-pill py-2 fw-bold shadow-sm" 
                onClick={() => { handleReprint(selectedTrx); setShowModal(false); }}
                style={{backgroundColor: '#5a32a3', borderColor: '#5a32a3'}}
              >
                <i className="bi bi-printer-fill me-2"></i> Cetak Struk
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default RiwayatTransaksi;