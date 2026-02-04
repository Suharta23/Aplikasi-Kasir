import React, { useEffect, useState } from 'react';

const Struk = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const storedData = localStorage.getItem('printData');
    
    if (storedData) {
      setData(JSON.parse(storedData));

      // --- LOGIKA UTAMA: AUTO CLOSE ---
      // Fungsi ini akan jalan SETELAH dialog print ditutup (baik Print / Cancel)
      window.onafterprint = () => {
        window.close(); 
      };

      // Trigger Print otomatis setelah data siap (delay sedikit agar CSS render dulu)
      setTimeout(() => {
        window.print();
      }, 800);

    } else {
      window.close();
    }
  }, []);

  // Fungsi manual jika tombol diklik (Opsional, jaga-jaga kalau auto print gagal)
  const handlePrint = () => {
    window.print();
  };

  const handleClose = () => {
    window.close();
  };

  if (!data) return <div className="text-center mt-5">Memuat...</div>;

  return (
    <>
      {/* CSS KHUSUS THERMAL PRINTER */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime&display=swap');

        /* 1. SETUP UKURAN KERTAS AGAR TIDAK ADA MARGIN A4 */
        @page {
          size: 80mm auto; /* Lebar 80mm, Tinggi menyesuaikan isi (Gulungan) */
          margin: 0mm;     /* Hilangkan margin default browser */
        }

        body {
          background-color: #eee;
          margin: 0;
          padding: 0;
          font-family: 'Courier Prime', monospace;
        }

        /* Container Struk di Layar Komputer */
        .struk-container {
          background: white;
          width: 80mm; /* Sesuai lebar kertas thermal 80mm */
          min-height: 100vh;
          margin: 0 auto;
          padding: 5mm;
          box-sizing: border-box;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
          color: black;
          position: relative;
        }

        /* TOMBOL AKSI (Hanya muncul di layar, hilang saat diprint) */
        .action-buttons {
          position: fixed;
          top: 20px;
          right: 20px;
          display: flex;
          gap: 10px;
        }

        /* SETUP SAAT DIPRINT (Tampilan Kertas) */
        @media print {
          body { background: none; }
          .struk-container {
            width: 100%;
            margin: 0;
            padding: 2mm; /* Padding tipis di kertas */
            box-shadow: none;
            border: none;
          }
          .action-buttons { display: none !important; } /* Sembunyikan tombol */
          
          /* Sembunyikan Header/Footer Browser (URL, Date, dll) */
          @page { margin: 0; }
        }

        /* Utility Classes */
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        .fw-bold { fontWeight: bold; }
        .border-bottom { border-bottom: 1px dashed #000; margin: 8px 0; }
        
        .item-row { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px; }
        .item-name { width: 100%; font-weight: bold; margin-bottom: 2px; font-size: 12px;}
        .item-details { display: flex; justify-content: space-between; width: 100%; font-size: 11px; }
        
        .total-row { display: flex; justify-content: space-between; font-weight: bold; margin-top: 4px; font-size: 12px; }
      `}</style>

      {/* TOMBOL MANUAL (Jaga-jaga) */}
      <div className="action-buttons">
        <button onClick={handlePrint} style={{padding: '10px 20px', cursor:'pointer', fontWeight:'bold'}}>🖨️ Print Lagi</button>
        <button onClick={handleClose} style={{padding: '10px 20px', cursor:'pointer', fontWeight:'bold', background:'#ffdddd', border:'1px solid red', color:'red'}}>❌ Tutup</button>
      </div>

      {/* ISI STRUK */}
      <div className="struk-container">
        
        {/* HEADER */}
        <div className="text-center">
          <h2 style={{margin: '0 0 5px 0', fontSize: '18px'}}>POS PASUNDAN</h2>
          <p style={{fontSize: '10px', margin: '0'}}>Jl. Pasundan No. 123, Subang</p>
          <p style={{fontSize: '10px', margin: '0'}}>Telp: 0812-3456-7890</p>
        </div>

        <div className="border-bottom"></div>

        {/* INFO */}
        <div style={{fontSize: '10px'}}>
          <div style={{display:'flex', justifyContent:'space-between'}}>
            <span>No: {data.invoice}</span>
            <span>{data.date.split(',')[1]}</span> {/* Ambil jam saja */}
          </div>
          <div>{data.date.split(',')[0]}</div> {/* Ambil tanggal saja */}
          <div>Kasir: {data.cashier}</div>
        </div>

        <div className="border-bottom"></div>

        {/* ITEMS */}
        <div>
          {data.items.map((item, index) => (
            <div key={index} style={{marginBottom: '6px'}}>
              <div className="item-name">{item.name}</div>
              <div className="item-details">
                <span>{item.qty} x {item.price.toLocaleString('id-ID')}</span>
                <span>{(item.qty * item.price).toLocaleString('id-ID')}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="border-bottom"></div>

        {/* TOTAL */}
        <div>
          <div className="total-row" style={{fontSize: '14px'}}>
            <span>TOTAL</span>
            <span>{data.total.toLocaleString('id-ID')}</span>
          </div>
          <div className="total-row" style={{fontWeight: 'normal'}}>
            <span>Tunai</span>
            <span>{data.cash.toLocaleString('id-ID')}</span>
          </div>
          <div className="total-row" style={{fontWeight: 'normal'}}>
            <span>Kembali</span>
            <span>{data.change.toLocaleString('id-ID')}</span>
          </div>
        </div>

        <div className="border-bottom"></div>

        {/* FOOTER */}
        <div className="text-center" style={{fontSize: '10px', marginTop: '10px'}}>
          <p style={{margin:'5px 0'}}>Terima Kasih</p>
          <p style={{margin:'0'}}>Barang yang sudah dibeli<br/>tidak dapat ditukar/dikembalikan</p>
        </div>

        {/* Barcode Space (Opsional) */}
        <div className="text-center" style={{marginTop: '15px'}}>
          <p style={{fontSize: '10px'}}>*** LUNAS ***</p>
        </div>

      </div>
    </>
  );
};

export default Struk;