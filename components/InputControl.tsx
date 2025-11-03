
import React from 'react';

type InputControlProps = {
  label: string;
  as?: 'input' | 'textarea';
} & (React.InputHTMLAttributes<HTMLInputElement> | React.TextareaHTMLAttributes<HTMLTextAreaElement>);

const InputControl: React.FC<InputControlProps> = ({ label, as = 'input', ...props }) => {
  const commonClasses = "block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-cyan-500 focus:border-cyan-500 text-white placeholder-gray-400";
  
  const inputElement = as === 'textarea'
    ? <textarea {...props as React.TextareaHTMLAttributes<HTMLTextAreaElement>} className={`${commonClasses} py-2 px-3`} />
    : <input {...props as React.InputHTMLAttributes<HTMLInputElement>} className={`${commonClasses} py-2 px-3`} />;

  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
      {inputElement}
    </div>
  );
};

export default InputControl;
