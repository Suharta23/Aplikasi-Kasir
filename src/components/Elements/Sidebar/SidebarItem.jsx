import React from 'react';

const SidebarItem = ({ name, icon, isActive, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`d-flex align-items-center p-3 mb-2 rounded-3 transition-all ${
        isActive ? 'bg-white text-dark shadow' : 'text-white-50 hover-sidebar'
      }`}
      style={{ cursor: 'pointer' }}
    >
      <i className={`bi ${icon} fs-5 me-3`}></i>
      <span className="fw-medium">{name}</span>
    </div>
  );
};

export default SidebarItem;