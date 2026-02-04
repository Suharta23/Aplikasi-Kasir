import { useState } from "react";
import InputForm from '../Elements/Input/Index.jsx';
import Button from '../Elements/Button/Index.jsx';
import Swal from 'sweetalert2'; // Jangan lupa install: npm install sweetalert2

const FormLogin = ({ buttonText, type }) => {
  // 1. STATE
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullname, setFullname] = useState("");
  const [loading, setLoading] = useState(false); // Untuk efek loading tombol

  // 2. FUNGSI LOGIN (KE BACKEND)
  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true); // Mulai loading

    // Logika Login vs Signup (Sementara kita fokus Login dulu)
    if (type === 'signup') {
        // Logika Register nanti disini
        Swal.fire('Info', 'Fitur pendaftaran belum tersedia.', 'info');
        setLoading(false);
        return;
    }

    try {
      // Panggil API Login
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // SUKSES: Simpan Kartu Akses
        localStorage.setItem('user', JSON.stringify(result.data));

        Swal.fire({
          icon: 'success',
          title: 'Login Berhasil!',
          text: `Selamat datang, ${result.data.name}`,
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          window.location.href = "/dashboard";
        });
      } else {
        // GAGAL: Password/Email Salah
        Swal.fire({
          icon: 'error',
          title: 'Gagal Masuk',
          text: result.message || 'Email atau password salah!',
          confirmButtonColor: '#d33'
        });
      }
    } catch (error) {
      // ERROR JARINGAN
      Swal.fire({
        icon: 'error',
        title: 'Error Server',
        text: 'Tidak dapat terhubung ke server database.',
        confirmButtonColor: '#d33'
      });
      console.error(error);
    } finally {
      setLoading(false); // Selesai loading
    }
  };

  return (
    <form onSubmit={handleLogin} className="px-2">
      
      {/* Input Nama (Hanya muncul jika type='signup') */}
      {type === 'signup' && (
        <div className="mb-3">
            <InputForm
            labelFor="fullname"
            labelText="Full Name"
            inputType="text"
            inputId="fullname"
            inputPlaceholder="John Doe"
            onChange={(e) => setFullname(e.target.value)}
            />
        </div>
      )}

      {/* Input Email */}
      <div className="mb-3">
        <InputForm
            labelFor="email" 
            labelText="Email Address" 
            inputType="email" 
            inputId="email" 
            inputPlaceholder="nama@smkpasundan.sch.id" 
            onChange={(e) => setEmail(e.target.value)} 
        />
      </div>

      {/* Input Password */}
      <div className="mb-4">
        <InputForm
            labelFor="password" 
            labelText="Password" 
            inputType="password" 
            inputId="password" 
            inputPlaceholder="••••••••" 
            onChange={(e) => setPassword(e.target.value)} 
        />
        {type !== 'signup' && (
            <div className="text-end mt-1">
                <a href="#" className="text-muted small text-decoration-none hover-primary">Lupa password?</a>
            </div>
        )}
      </div>

      {/* Tombol Login */}
      <Button 
        type="submit" 
        className={`w-100 py-3 fw-bold shadow-sm ${loading ? 'opacity-75' : ''}`}
        // Jika Button component Bapak support props 'disabled', tambahkan ini: disabled={loading}
      >
        {loading ? (
            <span><i className="bi bi-arrow-repeat bi-spin me-2"></i>Memuat...</span>
        ) : (
            <span>{buttonText} <i className="bi bi-arrow-right ms-2"></i></span>
        )}
      </Button>
    </form>
  );
};

export default FormLogin;