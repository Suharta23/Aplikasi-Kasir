const Input = ({ type, id, placeholder, className, onChange }) => {
  return (
    <input 
      type={type} 
      id={id} 
      placeholder={placeholder} 
      className={`form-control ${className}`}
      onChange={onChange} // <--- Pastikan ini ada
    />
  );
};

export default Input