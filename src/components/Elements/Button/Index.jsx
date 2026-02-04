const Button = (props) => {
  const { 
    type = 'submit', 
    className = '', 
    children, 
    onClick, 
    style,             // Untuk style tambahan dari luar (opsional)
    variant = "primary" // Default warna Ungu
  } = props;

  // 1. Definisikan Warna Tema
  const variants = {
    primary: { // Ungu Pasundan (Default)
      backgroundColor: '#5a32a3',
      color: '#ffffff'
    },
    warning: { // Kuning (Opsional, buat tombol lain nanti)
      backgroundColor: '#ffc107',
      color: '#5a32a3'
    },
    secondary: { // Abu-abu
      backgroundColor: '#6c757d',
      color: '#ffffff'
    }
  };

  // 2. Gabungkan Style Dasar + Style Varian + Style Custom dari luar
  const combinedStyle = {
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    transition: '0.3s opacity', // Transisi untuk efek hover
    padding: '12px 20px',       // Padding standar tombol
    ...variants[variant],       // Ambil warna sesuai varian
    ...style                    // Timpa jika ada style custom dari luar
  };

  return (
    <button
      type={type}
      className={`btn ${className}`} // Tetap bisa terima class Bootstrap (seperti w-100, shadow-sm)
      onClick={onClick}
      style={combinedStyle}
      
      // Efek Hover Otomatis (Mengubah opacity sedikit saat disorot)
      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
      onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
    >
      {children}
    </button>
  );
};

export default Button;