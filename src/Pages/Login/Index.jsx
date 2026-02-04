import React, { useEffect } from 'react'; // <--- 1. Jangan lupa import useEffect
import Auth from '../../components/Layouts/Auth'; // Sesuaikan path Auth Bapak

const LoginPage = () => {

  // --- 2. LOGIKA "GUEST GUARD" ---
  useEffect(() => {
    // Cek saku celana (localStorage)
    const userToken = localStorage.getItem('user');

    // Kalau ternyata SUDAH ADA kartu akses
    if (userToken) {
      // Langsung lempar masuk ke Dashboard
      window.location.href = '/dashboard';
    }
  }, []);
  // --------------------------------

  return (
    <Auth 
      title="Selamat Datang Kembali"
      subtitle="Silakan Masuk ke Akun Anda"
      buttonText="LOGIN SEKARANG"
      qution="Belum punya akun?"
      link="Daftar di sini"
      href="/register"
      type="login"
    />
  );
};

export default LoginPage;