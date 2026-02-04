import React from 'react';

const CardModern = (props) => {
  const { title, value, icon, color = "primary", subtitle } = props;

  // Mapping warna bootstrap ke kode Hex untuk style custom
  const getColorHex = (colorName) => {
    const colors = {
      primary: '#0d6efd',
      success: '#198754',
      warning: '#ffc107',
      danger: '#dc3545',
      purple: '#5a32a3', // Warna Khas POS Pasundan
      info: '#0dcaf0'
    };
    return colors[colorName] || '#6c757d';
  };

  const themeColor = getColorHex(color);

  return (
    <div 
      className="card border-0 shadow-sm h-100 position-relative overflow-hidden"
      style={{ 
        borderRadius: '15px',
        transition: 'transform 0.3s, box-shadow 0.3s',
        cursor: 'default'
      }}
      // Event untuk efek Hover manual tanpa CSS eksternal
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 .125rem .25rem rgba(0,0,0,.075)';
      }}
    >
      {/* Garis Aksen di Kiri */}
      <div 
        className="position-absolute top-0 start-0 bottom-0" 
        style={{ width: '5px', backgroundColor: themeColor }}
      ></div>

      <div className="card-body p-4 ps-5"> {/* Padding kiri lebih besar agar tidak kena garis */}
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <p className="text-muted mb-1 fw-bold text-uppercase" style={{ fontSize: '12px', letterSpacing: '1px' }}>
              {title}
            </p>
            <h3 className="fw-bold mb-0" style={{ color: '#333' }}>
              {value}
            </h3>
            {subtitle && <small className="text-muted mt-2 d-block" style={{fontSize: '11px'}}>{subtitle}</small>}
          </div>

          {/* Ikon Utama dalam Lingkaran Halus */}
          <div 
            className="d-flex align-items-center justify-content-center rounded-3"
            style={{ 
              width: '50px', 
              height: '50px', 
              backgroundColor: `${themeColor}20`, // Transparansi 20%
              color: themeColor 
            }}
          >
            <i className={`bi ${icon} fs-4`}></i>
          </div>
        </div>
      </div>

      {/* Dekorasi Ikon Besar Transparan di Background (Opsional) */}
      <i 
        className={`bi ${icon} position-absolute`} 
        style={{ 
          fontSize: '100px', 
          bottom: '-20px', 
          right: '-20px', 
          opacity: '0.05', 
          color: themeColor,
          transform: 'rotate(-15deg)'
        }}
      ></i>
    </div>
  );
};

export default CardModern;