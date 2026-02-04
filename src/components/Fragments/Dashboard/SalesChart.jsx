import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

const SalesChart = () => {
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- FETCH DATA (Logic Aman Anti-Crash) ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const resSales = await fetch('http://localhost:3000/api/stats/weekly-sales');
        if (resSales.ok) {
           const result = await resSales.json();
           setSalesData(Array.isArray(result) ? result : []);
        }

        const resCat = await fetch('http://localhost:3000/api/stats/category-distribution');
        if (resCat.ok) {
           const result = await resCat.json();
           setCategoryData(Array.isArray(result) ? result : []);
        }
      } catch (error) {
        console.error("Gagal koneksi grafik:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // ==========================================
  // 1. CONFIG LINE CHART (Modern Gradient)
  // ==========================================
  const lineChartData = {
    labels: salesData.map(item => {
        const d = new Date(item.tanggal);
        return isNaN(d.getTime()) ? item.tanggal : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }),
    datasets: [{
      label: 'Pendapatan',
      data: salesData.map(item => item.total),
      borderColor: '#6366f1', // Warna Indigo Modern
      borderWidth: 3,
      // Membuat Gradient Background
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)'); // Indigo pudar
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.0)'); // Putih transparan
        return gradient;
      },
      tension: 0.4, // Lengkungan halus (Bezier Curve)
      fill: true,
      pointBackgroundColor: '#ffffff',
      pointBorderColor: '#6366f1',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }, // Hilangkan legend default biar bersih
      tooltip: {
        backgroundColor: '#1e293b', // Tooltip Gelap
        padding: 12,
        titleFont: { size: 13 },
        bodyFont: { size: 14, weight: 'bold' },
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context) => `Rp ${parseInt(context.raw).toLocaleString('id-ID')}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false }, // Hilangkan grid vertikal
        ticks: { color: '#64748b', font: { size: 11 } }
      },
      y: {
        border: { display: false }, // Hilangkan garis sumbu Y
        grid: { color: '#f1f5f9', borderDash: [5, 5] }, // Grid horizontal putus-putus halus
        ticks: { 
          color: '#64748b',
          callback: (value) => value >= 1000 ? (value / 1000) + 'k' : value 
        }
      }
    }
  };

  // ==========================================
  // 2. CONFIG DOUGHNUT CHART (Soft Colors)
  // ==========================================
  const doughnutData = {
    labels: categoryData.map(item => item.name),
    datasets: [{
      data: categoryData.map(item => item.total_produk),
      // Palet warna modern (Indigo, Pink, Teal, Amber, Cyan)
      backgroundColor: [
        '#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#06b6d4', '#8b5cf6'
      ],
      borderWidth: 5, // Border tebal agar terlihat terpisah
      borderColor: '#ffffff',
      hoverOffset: 4
    }],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%', // Lubang tengah lebih besar (Modern Look)
    plugins: {
      legend: {
        position: 'bottom',
        labels: { 
          usePointStyle: true, 
          padding: 20,
          font: { size: 11, family: "'Inter', sans-serif" },
          color: '#64748b'
        }
      }
    }
  };

  // --- LOADING STATE ---
  if (loading) return (
    <div className="row g-4">
       {[1, 2].map(i => (
         <div key={i} className={`col-lg-${i===1?8:4}`}>
            <div className="card border-0 shadow-sm rounded-4 h-100 p-5 d-flex align-items-center justify-content-center">
               <div className="spinner-border text-primary opacity-25" role="status"></div>
            </div>
         </div>
       ))}
    </div>
  );

  return (
    <div className="row g-4">
        {/* --- KARTU 2: KATEGORI --- */}
      <div className="col-lg-4">
        <div className="card border-0 shadow-sm rounded-4 h-100">
          <div className="card-body p-4 d-flex flex-column">
            
            <div className="d-flex justify-content-between align-items-start mb-2">
               <div>
                 <h6 className="fw-bold text-dark mb-1">Stok Kategori</h6>
                 <small className="text-muted">Distribusi barang</small>
               </div>
               <button className="btn btn-light btn-sm rounded-circle text-muted">
                 <i className="bi bi-three-dots-vertical"></i>
               </button>
            </div>

            {/* CHART WRAPPER */}
            <div className="flex-grow-1 d-flex align-items-center justify-content-center position-relative my-3">
                {Array.isArray(categoryData) && categoryData.length > 0 ? (
                  <>
                    <Doughnut data={doughnutData} options={doughnutOptions} />
                    {/* TOTAL DI TENGAH DONAT */}
                    <div className="position-absolute text-center" style={{pointerEvents: 'none'}}>
                       <h4 className="fw-bold text-dark m-0">
                         {categoryData.reduce((acc, curr) => acc + curr.total_produk, 0)}
                       </h4>
                       <small className="text-muted d-block" style={{fontSize:'10px'}}>TOTAL ITEM</small>
                    </div>
                  </>
                ) : (
                  <EmptyState message="Data Kosong" icon="bi-pie-chart" />
                )}
            </div>

          </div>
        </div>
      </div>
      
      {/* --- KARTU 1: GRAFIK PENJUALAN --- */}
      <div className="col-lg-8">
        <div className="card border-0 shadow-sm rounded-4 h-100 position-relative overflow-hidden">
          <div className="card-body p-4">
            
            {/* HEADER CARD DENGAN ACTION */}
            <div className="d-flex justify-content-between align-items-center mb-4">
               <div>
                  <h6 className="fw-bold text-dark mb-1">Tren Pendapatan</h6>
                  <small className="text-muted">Statistik 7 hari terakhir</small>
               </div>
               
               {/* Dropdown Filter (Hiasan UI) */}
               <div className="bg-light rounded-pill px-3 py-1 border d-flex align-items-center gap-2" style={{cursor:'pointer'}}>
                  <span className="small fw-bold text-secondary">Minggu Ini</span>
                  <i className="bi bi-chevron-down small text-muted"></i>
               </div>
            </div>

            {/* AREA CHART */}
            <div style={{ height: '320px' }}>
               {Array.isArray(salesData) && salesData.length > 0 ? (
                 <Line data={lineChartData} options={lineOptions} />
               ) : (
                 <EmptyState message="Belum ada transaksi minggu ini" icon="bi-graph-down" />
               )}
            </div>
          </div>
        </div>
      </div>

      
    </div>
  );
};

// Komponen Kecil untuk Tampilan Kosong
const EmptyState = ({ message, icon }) => (
  <div className="d-flex h-100 align-items-center justify-content-center text-muted flex-column opacity-50">
     <div className="bg-light rounded-circle p-3 mb-2">
        <i className={`bi ${icon} fs-1`}></i>
     </div>
     <small className="fw-bold">{message}</small>
  </div>
);

export default SalesChart;