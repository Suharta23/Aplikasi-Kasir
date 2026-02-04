import Input from "./Input";
import Label from "./Label";

const InputForm = (props) => {
  // 1. Destructuring props
  const { labelFor, labelText, inputType, inputId, inputPlaceholder, inputClassName, onChange } = props;

  return (
    <div className="mb-3"> 
      {/* 2. Hubungkan props ke komponen Label */}
      <Label htmlFor={labelFor}>
        {labelText}
      </Label>

      {/* 3. Hubungkan props ke komponen Input */}
      <Input 
        type={inputType} 
        id={inputId} 
        placeholder={inputPlaceholder} 
        className={inputClassName}
        onChange={onChange}
      />
    </div>
  );
};

export default InputForm;