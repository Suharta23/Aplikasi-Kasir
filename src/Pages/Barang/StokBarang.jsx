import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

// Import semua anak buah
import ListBarang from './ListBarang'; 
import TambahBarang from './TambahBarang'; 
import EditBarang from './EditBarang'; // <--- Import file baru

const StokBarang = () => {
  const [view, setView] = useState('list'); // 'list' | 'tambah' | 'edit'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // STATE BARU: Untuk menyimpan data barang yang sedang diedit
  const [editingItem, setEditingItem] = useState(null); 

  // --- LOGIKA UTAMA (Sama seperti sebelumnya) ---
  const fetchProducts = () => {
    setLoading(true);
    fetch('http://localhost:3000/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = (id, name) => { /* ... kode delete sama ... */ 
    Swal.fire({
      title: 'Hapus Barang?',
      text: `Yakin menghapus ${name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Ya, Hapus!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        await fetch(`http://localhost:3000/api/products/${id}`, { method: 'DELETE' });
        setProducts(products.filter(item => item.id !== id));
        Swal.fire('Terhapus!', 'Data berhasil dihapus.', 'success');
      }
    });
  };

  // --- FUNGSI BARU: PINDAH KE HALAMAN EDIT ---
  const handleEditClick = (item) => {
    setEditingItem(item); // Simpan data barang yang diklik ke state
    setView('edit');      // Ganti tampilan ke mode edit
  };

  // --- RENDER TAMPILAN ---
  return (
    <div className="px-3 px-md-4">
      
      {/* 1. TAMPILAN LIST (TABEL) */}
      {view === 'list' && (
        <ListBarang 
          data={products} 
          loading={loading} 
          onDelete={handleDelete} 
          onTambah={() => setView('tambah')}
          onEdit={handleEditClick} // <--- Oper fungsi edit ke anak
        />
      )}

      {/* 2. TAMPILAN TAMBAH */}
      {view === 'tambah' && (
        <TambahBarang 
          onCancel={() => setView('list')} 
          onSuccess={() => { setView('list'); fetchProducts(); }} 
        />
      )}

      {/* 3. TAMPILAN EDIT (BARU) */}
      {view === 'edit' && editingItem && (
        <EditBarang 
          product={editingItem} // Kirim data lama ke form edit
          onCancel={() => setView('list')} 
          onSuccess={() => { setView('list'); fetchProducts(); }} 
        />
      )}

    </div>
  );
};

export default StokBarang;