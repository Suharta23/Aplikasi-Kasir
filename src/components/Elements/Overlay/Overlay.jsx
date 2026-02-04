import React from 'react';

const Overlay = ({ onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="position-fixed top-0 start-0 w-100 h-100 bg-dark opacity-50"
      style={{ zIndex: 1900 }}
    ></div>
  );
};

export default Overlay;