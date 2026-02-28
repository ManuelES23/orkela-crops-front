import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";

const ImageUpload = ({
  value,
  onChange,
  label = "Imagen",
  accept = "image/*",
  maxSize = 5, // MB
  preview = true,
}) => {
  const [previewUrl, setPreviewUrl] = useState(value || null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (file) => {
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith("image/")) {
      setError("Por favor selecciona una imagen válida");
      return;
    }

    // Validar tamaño
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSize) {
      setError(`El archivo debe ser menor a ${maxSize}MB`);
      return;
    }

    setError(null);

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);

    // Pasar el archivo al componente padre
    onChange(file);
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    handleFileChange(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileChange(file);
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onChange(null);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className='space-y-2'>
      <label className='block text-sm font-medium text-gray-700 dark:text-gray-300'>{label}</label>

      <div
        className={`relative border-2 border-dashed rounded-lg transition-all ${
          isDragging
            ? "border-blue-500 bg-blue-50"
            : previewUrl
            ? "border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50"
            : "border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-700"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type='file'
          accept={accept}
          onChange={handleInputChange}
          className='hidden'
        />

        {previewUrl && preview ? (
          <div className='relative p-4'>
            <img
              src={previewUrl}
              alt='Preview'
              className='w-full h-48 object-contain rounded-lg'
            />
            <button
              onClick={handleRemove}
              className='absolute top-6 right-6 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg'
              type='button'
            >
              <X className='w-4 h-4' />
            </button>
          </div>
        ) : (
          <div onClick={handleClick} className='p-8 text-center cursor-pointer'>
            <div className='flex flex-col items-center gap-3'>
              <div className='p-4 bg-blue-50 rounded-full'>
                {isDragging ? (
                  <Upload className='w-8 h-8 text-blue-600 animate-bounce' />
                ) : (
                  <ImageIcon className='w-8 h-8 text-blue-600' />
                )}
              </div>
              <div>
                <p className='text-sm font-medium text-gray-900 dark:text-white'>
                  {isDragging
                    ? "Suelta la imagen aquí"
                    : "Haz clic o arrastra una imagen"}
                </p>
                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                  PNG, JPG, GIF hasta {maxSize}MB
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className='text-sm text-red-600 flex items-center gap-1'>
          <X className='w-4 h-4' />
          {error}
        </p>
      )}
    </div>
  );
};

export default ImageUpload;
