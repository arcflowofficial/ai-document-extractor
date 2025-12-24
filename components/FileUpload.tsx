
import React, { useState, useCallback } from 'react';
import { UploadIcon, FileIcon, CloseIcon } from './icons';

interface FileUploadProps {
  onFileChange: (file: File | null) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileChange }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleFileSelect = useCallback((file: File | null) => {
    if (file && (file.type === "application/pdf" || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document")) {
      setFileName(file.name);
      onFileChange(file);
    } else {
      setFileName(null);
      onFileChange(null);
      if (file) {
        alert("Unsupported file type. Please upload a PDF or DOCX file.");
      }
    }
  }, [onFileChange]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setFileName(null);
    onFileChange(null);
  };

  return (
    <div>
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative flex justify-center items-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-200 ${isDragging ? 'border-brand-primary bg-brand-light dark:bg-slate-700' : 'border-gray-300 dark:border-slate-600 hover:border-brand-secondary dark:hover:border-brand-primary'}`}
      >
        <input
          id="file-upload"
          type="file"
          className="sr-only"
          accept=".pdf,.docx"
          onChange={handleInputChange}
        />
        <label htmlFor="file-upload" className="w-full text-center cursor-pointer">
          <div className="flex flex-col items-center">
            <UploadIcon />
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold text-brand-primary">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">PDF or DOCX</p>
          </div>
        </label>
      </div>

      {fileName && (
        <div className="mt-4 flex items-center justify-between p-3 bg-gray-100 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600">
          <div className="flex items-center space-x-2 overflow-hidden">
            <FileIcon />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">{fileName}</span>
          </div>
          <button onClick={handleRemoveFile} className="text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 focus:outline-none flex-shrink-0">
            <CloseIcon />
          </button>
        </div>
      )}
    </div>
  );
};
