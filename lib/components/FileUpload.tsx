'use client';

import React, { useRef, useState } from 'react';
import { MdUpload, MdClose } from 'react-icons/md';

interface FileUploadProps {
  onFileSelected: (content: string, fileName: string) => Promise<void>;
  isProcessing?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelected,
  isProcessing = false
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>('');

  const handleFileRead = async (file: File) => {
    try {
      console.log('[HealthReason] Reading file:', file.name);
      setError('');

      // Validate file size (max 10MB for local processing)
      if (file.size > 10 * 1024 * 1024) {
        setError('File too large. Maximum 10MB allowed.');
        return;
      }

      // Read file as text
      const text = await file.text();

      setFileName(file.name);
      console.log('[HealthReason] File read successfully, size:', text.length, 'bytes');

      // Pass to parent handler
      await onFileSelected(text, file.name);

    } catch (error) {
      console.error('[HealthReason] File read error:', error);
      setError('Failed to read file. Supported: .txt, .pdf (as text), .doc, .docx');
      setFileName('');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleFileRead(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleFileRead(file);
    }
  };

  const clearFileName = () => {
    setFileName('');
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        borderWidth: '2px',
        borderStyle: 'dashed',
        borderRadius: '12px',
        padding: '24px',
        textAlign: 'center',
        transition: 'all 0.3s ease',
        borderColor: isDragging ? '#6B73FF' : '#9ca3af',
        backgroundColor: isDragging ? 'rgba(107, 115, 255, 0.05)' : 'transparent',
        opacity: isProcessing ? 0.5 : 1,
        cursor: isProcessing ? 'not-allowed' : 'pointer',
        marginBottom: '16px'
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        disabled={isProcessing}
        accept=".txt,.pdf,.doc,.docx"
        style={{ display: 'none' }}
      />

      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isProcessing}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          width: '100%',
          background: 'none',
          border: 'none',
          cursor: isProcessing ? 'not-allowed' : 'pointer',
          padding: 0
        }}
      >
        <div style={{ fontSize: '32px', color: '#6B73FF' }}>
          <MdUpload size={32} />
        </div>
        <span style={{ fontSize: '14px', fontWeight: 600 }}>
          {isProcessing ? '⏳ Processing file...' : '📎 Upload Medical Document'}
        </span>
        <span style={{ fontSize: '12px', color: '#9ca3af' }}>
          {fileName || 'Drag & drop or click to select (.txt, .pdf, .doc, .docx)'}
        </span>
      </button>

      {error && (
        <div style={{
          marginTop: '12px',
          padding: '8px 12px',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          borderRadius: '8px',
          fontSize: '12px',
          color: '#dc2626'
        }}>
          ❌ {error}
        </div>
      )}

      {fileName && !error && (
        <div style={{
          marginTop: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          fontSize: '12px',
          color: '#10b981'
        }}>
          <span>✓ File ready</span>
          {!isProcessing && (
            <button
              onClick={clearFileName}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                color: '#9ca3af'
              }}
            >
              <MdClose size={16} />
            </button>
          )}
        </div>
      )}

      <p style={{
        fontSize: '12px',
        color: '#6b7280',
        marginTop: '16px',
        lineHeight: '1.5'
      }}>
        📋 Supports: Discharge summaries, lab results, medical records
        <br />
        🔒 All files read locally - never sent to server
      </p>
    </div>
  );
};
