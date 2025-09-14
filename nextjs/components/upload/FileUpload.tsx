'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';

interface FileUploadProps {
  onUploadComplete?: (fileUrl: string, fileId: string) => void;
  onUploadError?: (error: string) => void;
  maxFiles?: number;
  maxFileSize?: number; // in MB
  acceptedTypes?: string[];
  uploadType: 'artwork' | 'application' | 'profile' | 'gallery';
  className?: string;
  disabled?: boolean;
}

interface UploadedFile {
  file: File;
  preview: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  fileId?: string;
  fileUrl?: string;
}

export default function FileUpload({
  onUploadComplete,
  onUploadError,
  maxFiles = 5,
  maxFileSize = 10, // 10MB default
  acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  uploadType, // eslint-disable-line @typescript-eslint/no-unused-vars
  className = '',
  disabled = false,
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convex file upload mutation
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    if (!acceptedTypes.includes(file.type)) {
      return `Invalid file type. Accepted types: ${acceptedTypes.join(', ')}`;
    }

    // Check file size
    const maxSizeBytes = maxFileSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `File size too large. Maximum size: ${maxFileSize}MB`;
    }

    return null;
  }, [acceptedTypes, maxFileSize]);

  const uploadFile = useCallback(async (file: File, index: number) => {
    try {
      // Update status to uploading
      setUploadedFiles(prev => prev.map((f, i) =>
        i === index ? { ...f, status: 'uploading' as const, progress: 0 } : f
      ));

      // Generate upload URL
      const uploadUrl = await generateUploadUrl();

      // Upload file to Convex
      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      });

      if (!result.ok) {
        throw new Error(`Upload failed: ${result.statusText}`);
      }

      const { storageId } = await result.json();

      // Update status to success
      setUploadedFiles(prev => prev.map((f, i) =>
        i === index ? {
          ...f,
          status: 'success' as const,
          progress: 100,
          fileId: storageId,
          fileUrl: `${process.env.NEXT_PUBLIC_CONVEX_URL}/api/storage/${storageId}`
        } : f
      ));

      // Call success callback
      if (onUploadComplete) {
        onUploadComplete(`${process.env.NEXT_PUBLIC_CONVEX_URL}/api/storage/${storageId}`, storageId);
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';

      // Update status to error
      setUploadedFiles(prev => prev.map((f, i) =>
        i === index ? { ...f, status: 'error' as const, error: errorMessage } : f
      ));

      if (onUploadError) {
        onUploadError(errorMessage);
      }
    }
  }, [generateUploadUrl, onUploadComplete, onUploadError]);

  const handleFiles = useCallback((files: FileList) => {
    const fileArray = Array.from(files);

    // Check if adding these files would exceed maxFiles
    if (uploadedFiles.length + fileArray.length > maxFiles) {
      if (onUploadError) {
        onUploadError(`Maximum ${maxFiles} files allowed`);
      }
      return;
    }

    const newFiles: UploadedFile[] = [];

    fileArray.forEach((file) => {
      const validationError = validateFile(file);
      if (validationError) {
        if (onUploadError) {
          onUploadError(validationError);
        }
        return;
      }

      const preview = URL.createObjectURL(file);
      newFiles.push({
        file,
        preview,
        status: 'pending',
        progress: 0,
      });
    });

    if (newFiles.length > 0) {
      setUploadedFiles(prev => [...prev, ...newFiles]);

      // Start uploading files
      newFiles.forEach((_, index) => {
        const fileIndex = uploadedFiles.length + index;
        uploadFile(newFiles[index].file, fileIndex);
      });
    }
  }, [uploadedFiles.length, maxFiles, validateFile, onUploadError, uploadFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFiles(files);
    }
  }, [disabled, handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  }, [handleFiles]);

  const removeFile = useCallback((index: number) => {
    setUploadedFiles(prev => {
      const newFiles = [...prev];
      // Revoke object URL to prevent memory leaks
      URL.revokeObjectURL(newFiles[index].preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
  }, []);

  const openFileDialog = useCallback(() => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, [disabled]);

  return (
    <div className={`file-upload-container ${className}`}>
      {/* Upload Area */}
      <div
        className={`
          file-upload-area
          ${isDragOver ? 'drag-over' : ''}
          ${disabled ? 'disabled' : ''}
          ${uploadedFiles.length >= maxFiles ? 'max-files' : ''}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={maxFiles > 1}
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="file-input-hidden"
          disabled={disabled}
        />

        <div className="upload-icon">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>

        <div className="upload-text">
          <p className="text-lg font-medium text-white">
            {uploadedFiles.length >= maxFiles
              ? `Maximum ${maxFiles} files reached`
              : 'Drop files here or click to upload'
            }
          </p>
          <p className="text-sm text-gray-400">
            {acceptedTypes.join(', ')} up to {maxFileSize}MB each
          </p>
        </div>
      </div>

      {/* File List */}
      {uploadedFiles.length > 0 && (
        <div className="uploaded-files-list">
          {uploadedFiles.map((uploadedFile, index) => (
            <div key={index} className="uploaded-file-item">
              <div className="file-preview relative">
                <Image
                  src={uploadedFile.preview}
                  alt={`Preview ${index + 1}`}
                  fill
                  className="preview-image object-cover"
                  sizes="150px"
                  unoptimized
                />
              </div>

              <div className="file-info">
                <p className="file-name">{uploadedFile.file.name}</p>
                <p className="file-size">
                  {(uploadedFile.file.size / 1024 / 1024).toFixed(2)} MB
                </p>

                {/* Progress Bar */}
                {uploadedFile.status === 'uploading' && (
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${uploadedFile.progress}%` }}
                    />
                  </div>
                )}

                {/* Status */}
                <div className={`file-status status-${uploadedFile.status}`}>
                  {uploadedFile.status === 'pending' && 'Pending...'}
                  {uploadedFile.status === 'uploading' && `Uploading... ${uploadedFile.progress}%`}
                  {uploadedFile.status === 'success' && '✓ Uploaded'}
                  {uploadedFile.status === 'error' && `✗ ${uploadedFile.error}`}
                </div>
              </div>

              <button
                onClick={() => removeFile(index)}
                className="remove-file-btn"
                aria-label="Remove file"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
