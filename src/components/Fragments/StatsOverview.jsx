import React, { useState, useEffect } from 'react';
import CardModern from '../../components/Elements/Card/CardModern'; // Sesuaikan path ini jika merah

const StatsOverview = () => {

  // Di dalam StatsOverview.jsx
useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/stats');
      const data = await response.json();
      
      // --- TAMBAHKAN INI UNTUK PENGECEKAN ---
      console.log("DATA DARI SERVER:", data); 
      // --------------------------------------

      setStats(data);
      setLoading(false);
    } catch (error) {
      console.error(error);
    }
  };
  fetchData();
}, []);
  // 1. STATE: Tempat menyimpan data dari server
  // Kita set default 0 agar tidak error saat loading
  const [stats, setStats] = useState({
    total_omzet: 0,
    total_transaksi: 0,
    stok_menipis: 0,
    produk_terlaris: '-' // Nanti bisa ditambahkan query-nya
  });

  const [loading, setLoading] = useState(true);

  // 2. USE EFFECT: Panggil pelayan saat komponen muncul
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Minta data ke Server Backend (Port 3000)
        const response = await fetch('http://localhost:3000/api/stats');
        const data = await response.json();
        
        // Simpan data ke State
        setStats(data);
        setLoading(false);
      } catch (error) {
        console.error("Gagal koneksi ke server:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []); // Kurung siku kosong [] artinya jalan sekali saja saat awal

  return (
    <div className="row ps-4 pt-2 w-100">
      {/* Kartu 1: Total Penjualan */}
      <div className="col-md-3 mb-3 mb-md-0">
        <CardModern 
          title="Total Penjualan" 
          // Format angka jadi Rupiah
          value={loading ? "Loading..." : `Rp ${Number(stats.total_omzet || 0).toLocaleString('id-ID')}`} 
          icon="bi-wallet2" 
          color="purple" 
          subtitle="Data Realtime dari DB"
        />
      </div>

      {/* Kartu 2: Total Transaksi */}
      <div className="col-md-3 mb-3 mb-md-0">
        <CardModern 
          title="Total Transaksi" 
          value={loading ? "..." : stats.total_transaksi} 
          icon="bi-receipt" 
          color="primary" 
          subtitle="Transaksi tercatat"
        />
      </div>

      {/* Kartu 3: Produk Terlaris (Sementara Hardcode dulu) */}
     {/* Kartu 3: Produk Terlaris */}
      <div className="col-md-3 mb-3 mb-md-0">
        <CardModern 
          title="Produk Terlaris" 
          // UPDATE DI SINI:
          value={stats.produk_terlaris || '-'} 
          icon="bi-award" 
          color="warning" 
          subtitle="Paling diminati"
        />
      </div>

      {/* Kartu 4: Stok Menipis */}
      <div className="col-md-3 mb-3 mb-md-0">
        <CardModern 
          title="Stok Menipis" 
          value={loading ? "..." : `${stats.stok_menipis} Item`} 
          icon="bi-box-seam" 
          color="danger" 
          subtitle="Segera restock!"
        />
      </div>
    </div>
  );
};

export default StatsOverview;