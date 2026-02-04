import React, { useState, useEffect } from 'react';

const LaporanHarian = () => {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ totalOmset: 0, totalTransaksi: 0 });

  useEffect(() => {
    fetch(`http://localhost:3000/api/reports/daily?date=${selectedDate}`)
      .then(res => res.json())
      .then(data => {
        setTransactions(data);
        const total = data.reduce((acc, curr) => acc + Number(curr.total_price), 0);
        setSummary({ totalOmset: total, totalTransaksi: data.length });
      })
      .catch(err => console.error(err));
  }, [selectedDate]);

  const formatRupiah = (num) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="container-fluid px-4 pt-4 bg-light" style={{minHeight: '100vh'}}>
      
      {/* --- CSS KHUSUS (WEB & PRINT) --- */}
      <style>
        {`
          /* --- TAMPILAN WEB --- */
          .glass-panel {
            background: white;
            border-radius: 20px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.02);
            border: 1px solid rgba(0,0,0,0.03);
          }
          
          .gradient-card {
            background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
            color: white;
            border-radius: 20px;
            box-shadow: 0 10px 20px rgba(56, 239, 125, 0.2);
          }

          .input-date-modern {
            border: none;
            background: #f1f3f5;
            padding: 10px 20px;
            border-radius: 50px;
            font-weight: bold;
            color: #495057;
            outline: none;
          }

          /* Table Modern Style */
          .table-modern { border-collapse: separate; border-spacing: 0 8px; }
          .table-modern thead th { border: none; font-size: 0.85rem; text-transform: uppercase; color: #6c757d; font-weight: 600; padding-bottom: 10px;}
          .table-modern tbody tr { background: white; box-shadow: 0 2px 5px rgba(0,0,0,0.02); transition: 0.2s; }
          .table-modern tbody tr:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.05); }
          .table-modern td { border: none; padding: 15px 20px; vertical-align: middle; }
          .table-modern td:first-child { border-top-left-radius: 15px; border-bottom-left-radius: 15px; }
          .table-modern td:last-child { border-top-right-radius: 15px; border-bottom-right-radius: 15px; }

          /* --- TAMPILAN PRINT (RESET JADI FORMAL) --- */
          @media print {
            @page { size: A4; margin: 15mm; }
            body { background-color: white !important; -webkit-print-color-adjust: exact; }
            .d-print-none { display: none !important; }
            .d-print-block { display: block !important; }
            
            /* Matikan Gaya Modern */
            .glass-panel, .gradient-card, .table-modern tbody tr { 
              box-shadow: none !important; 
              background: none !important; 
              color: black !important;
              border-radius: 0 !important;
              transform: none !important;
            }

            /* Tabel Formal */
            table { width: 100% !important; border-collapse: collapse !important; border-spacing: 0 !important; }
            th, td { 
              border: 1px solid #000 !important; 
              padding: 5px 10px !important; 
              color: #000 !important; 
              border-radius: 0 !important;
            }
            thead th { background-color: #eee !important; border-bottom: 2px solid #000 !important; font-weight: bold; text-align: center; }
            .text-success, .text-primary, .text-muted { color: black !important; }
            
            /* Header Print */
            .print-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid black; padding-bottom: 10px; }
          }
        `}
      </style>

      {/* --- HEADER & CONTROLS (WEB ONLY) --- */}
      <div className="d-print-none mb-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <div>
            <h3 className="fw-bold text-dark mb-1">Laporan Harian</h3>
            <p className="text-muted small mb-0">Ringkasan penjualan real-time per hari.</p>
          </div>
          
          <div className="d-flex align-items-center gap-3 bg-white p-2 rounded-pill shadow-sm">
            <input 
              type="date" 
              className="input-date-modern" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <button className="btn btn-dark rounded-pill px-4 fw-bold" onClick={handlePrint}>
              <i className="bi bi-printer-fill me-2"></i> Print Laporan
            </button>
          </div>
        </div>
      </div>

      {/* --- SUMMARY CARDS --- */}
      <div className="row g-4 mb-4 d-print-none">
        {/* Card Omset (Gradient) */}
        <div className="col-md-8">
          <div className="gradient-card p-4 h-100 position-relative overflow-hidden d-flex align-items-center">
            <div className="position-absolute end-0 bottom-0 opacity-25 me-n3 mb-n3">
              <i className="bi bi-graph-up-arrow" style={{fontSize: '8rem'}}></i>
            </div>
            <div className="position-relative z-index-1">
              <span className="opacity-75 fw-bold text-uppercase small ls-1">Total Omset Hari Ini</span>
              <h1 className="fw-bold mb-0 display-5">{formatRupiah(summary.totalOmset)}</h1>
              <div className="mt-2 opacity-75 small">
                <i className="bi bi-calendar-check me-1"></i> {new Date(selectedDate).toLocaleDateString('id-ID', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}
              </div>
            </div>
          </div>
        </div>

        {/* Card Transaksi (White) */}
        <div className="col-md-4">
          <div className="glass-panel p-4 h-100 d-flex flex-column justify-content-center">
            <div className="d-flex align-items-center gap-3 mb-2">
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle">
                <i className="bi bi-receipt-cutoff fs-4"></i>
              </div>
              <div>
                <h2 className="fw-bold mb-0 text-dark">{summary.totalTransaksi}</h2>
                <span className="text-muted small">Total Transaksi</span>
              </div>
            </div>
            <hr className="my-3 opacity-10"/>
            <div className="d-flex justify-content-between small text-muted">
              <span>Status</span>
              <span className="text-success fw-bold">Active <i className="bi bi-check-circle-fill"></i></span>
            </div>
          </div>
        </div>
      </div>

      {/* --- PRINT HEADER (HIDDEN ON WEB) --- */}
      <div className="d-none d-print-block print-header">
        <h2 className="fw-bold text-uppercase m-0">POS PASUNDAN</h2>
        <p className="m-0 small">Jl. Pasundan No. 123, Subang, Jawa Barat</p>
        <p className="m-0 small">Laporan Penjualan Harian - {new Date(selectedDate).toLocaleDateString('id-ID')}</p>
      </div>

      {/* --- TABLE SECTION --- */}
      <div className="table-responsive">
        <table className="table table-modern w-100">
          <thead>
            <tr>
              <th className="ps-4" style={{width: '5%'}}>No</th>
              <th style={{width: '15%'}}>Waktu</th>
              <th style={{width: '30%'}}>No. Invoice</th>
              <th className="text-end pe-4">Nominal Transaksi</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-5">
                  <div className="text-muted opacity-50">
                    <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                    Belum ada data penjualan
                  </div>
                </td>
              </tr>
            ) : (
              transactions.map((trx, index) => (
                <tr key={trx.id}>
                  <td className="ps-4 fw-bold text-muted">{index + 1}</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <i className="bi bi-clock text-muted d-print-none"></i>
                      <span className="font-monospace">
                        {trx.date ? new Date(trx.date).toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'}) : '-'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="fw-bold text-primary">{trx.invoice_code}</span>
                  </td>
                  <td className="text-end pe-4">
                    <span className="fw-bold text-dark">{formatRupiah(trx.total_price)}</span>
                  </td>
                </tr>
              ))
            )}
            
            {/* Footer Total Row (Muncul di Web & Print) */}
            {transactions.length > 0 && (
              <tr className="fw-bold" style={{background: '#f8f9fa'}}>
                <td colSpan="3" className="text-end py-3 pe-4 text-uppercase text-muted">Total Pendapatan</td>
                <td className="text-end py-3 pe-4 fs-5 text-dark" style={{borderTop: '2px solid #ddd'}}>
                  {formatRupiah(summary.totalOmset)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- SIGNATURE (PRINT ONLY) --- */}
      <div className="d-none d-print-block mt-5">
        <div className="row">
          <div className="col-8"></div>
          <div className="col-4 text-center">
            <p className="mb-5">Subang, {new Date(selectedDate).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</p>
            <br /><br />
            <p className="fw-bold text-decoration-underline">( Staff Administrasi )</p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default LaporanHarian;