import FormLogin from "../Fragments/FormLogin"; 
import { Link } from "react-router-dom";
import bgImage from "../../assets/img/gedung.jpg"; 

const Auth = (props) => {
  const { title, subtitle, qution, link, href, buttonText, type } = props;

  // Hapus baris const bgImage = "..." yang lama karena sudah di-import di atas

  return (
    <div 
      className="container-fluid vw-100 vh-100 d-flex justify-content-center align-items-center"
      style={{ 
        // 2. Variable 'bgImage' sekarang berisi alamat asli yang sudah diproses sistem
        backgroundImage: `linear-gradient(rgba(90, 50, 163, 0.90), rgba(90, 50, 163, 0.75)), url(${bgImage})`,
        
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }} 
    >
      {/* ... sisa kode ke bawah sama ... */}
      <div 
        className="card p-4 col-lg-4 col-md-6 col-10 border-0" 
        style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.85)', 
          backdropFilter: 'blur(5px)', 
          borderRadius: '24px', 
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)' 
        }}
      >
        <div className="logo text-center mt-2">
          <h3 className='fw-bold mb-1' style={{ color: '#5a32a3', letterSpacing: '-1px' }}>
            POS PASUNDAN
          </h3>
          <small className="text-muted d-block mb-3">{title}</small>
          <h5 className='fw-bold mb-4 text-dark'>{subtitle}</h5>
        </div>

        <FormLogin buttonText={buttonText} type={type} />

        <div className='text-center mt-4 mb-2'>
          <small className="text-muted">{qution}</small>
          <Link to={href} className='text-decoration-none fw-bold ms-1' style={{ color: '#5a32a3' }}>
            {link}
          </Link>
        </div>
      </div>
    </div>
  )
};

export default Auth;