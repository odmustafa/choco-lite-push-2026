'use client';

import { useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import FileUpload from './FileUpload';

interface ArtworkUploadProps {
  userId: Id<'users'>;
  onUploadComplete?: () => void;
  onUploadError?: (error: string) => void;
}

interface ArtworkFormData {
  title: string;
  description: string;
  medium: string;
  dimensions: string;
  yearCreated: string;
  isPublic: boolean;
}

export default function ArtworkUpload({ 
  userId, 
  onUploadComplete, 
  onUploadError 
}: ArtworkUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [formData, setFormData] = useState<ArtworkFormData>({
    title: '',
    description: '',
    medium: '',
    dimensions: '',
    yearCreated: '',
    isPublic: true,
  });

  // Convex mutations
  const uploadUserArtwork = useMutation(api.userArtwork.uploadUserArtwork);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setFormData(prev => ({
      ...prev,
      [e.target.name]: value
    }));
  };

  const handleFileUpload = (fileUrl: string, fileName: string) => {
    setUploadedFileUrl(fileUrl);
    setUploadedFileName(fileName);
  };

  const handleFileUploadError = (error: string) => {
    if (onUploadError) {
      onUploadError(error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!uploadedFileUrl) {
      if (onUploadError) {
        onUploadError('Please upload an artwork image');
      }
      return;
    }

    if (!formData.title.trim()) {
      if (onUploadError) {
        onUploadError('Please provide a title for your artwork');
      }
      return;
    }

    setIsUploading(true);

    try {
      await uploadUserArtwork({
        userId,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        medium: formData.medium.trim() || undefined,
        dimensions: formData.dimensions.trim() || undefined,
        yearCreated: formData.yearCreated ? parseInt(formData.yearCreated) : undefined,
        fileName: uploadedFileName,
        filePath: uploadedFileUrl,
        isPublic: formData.isPublic,
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        medium: '',
        dimensions: '',
        yearCreated: '',
        isPublic: true,
      });
      setUploadedFileUrl('');
      setUploadedFileName('');

      if (onUploadComplete) {
        onUploadComplete();
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save artwork';
      if (onUploadError) {
        onUploadError(errorMessage);
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="artwork-upload-container">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File Upload */}
        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Artwork Image *
          </label>
          <FileUpload
            onUploadComplete={handleFileUpload}
            onUploadError={handleFileUploadError}
            maxFiles={1}
            maxFileSize={10}
            acceptedTypes={['image/jpeg', 'image/jpg', 'image/png', 'image/webp']}
            uploadType="artwork"
            disabled={isUploading}
          />
        </div>

        {/* Artwork Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
              required
              disabled={isUploading}
            />
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Medium
            </label>
            <input
              type="text"
              name="medium"
              value={formData.medium}
              onChange={handleInputChange}
              placeholder="e.g., Oil on canvas, Digital art"
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
              disabled={isUploading}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Dimensions
            </label>
            <input
              type="text"
              name="dimensions"
              value={formData.dimensions}
              onChange={handleInputChange}
              placeholder="e.g., 24x36 inches"
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
              disabled={isUploading}
            />
          </div>

          <div>
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Year Created
            </label>
            <input
              type="number"
              name="yearCreated"
              value={formData.yearCreated}
              onChange={handleInputChange}
              min="1900"
              max={new Date().getFullYear()}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
              disabled={isUploading}
            />
          </div>
        </div>

        <div>
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={4}
            placeholder="Describe your artwork..."
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
            disabled={isUploading}
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="isPublic"
            checked={formData.isPublic}
            onChange={handleInputChange}
            className="mr-2"
            disabled={isUploading}
          />
          <label className="text-gray-300 text-sm">
            Make this artwork public in my portfolio
          </label>
        </div>

        {/* Submit Button */}
        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={isUploading || !uploadedFileUrl || !formData.title.trim()}
            className={`
              px-6 py-3 rounded-lg font-medium transition-all duration-300
              ${isUploading || !uploadedFileUrl || !formData.title.trim()
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-pink-500 text-white hover:bg-pink-600 hover:shadow-lg'
              }
            `}
          >
            {isUploading ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving Artwork...
              </div>
            ) : (
              'Save Artwork'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
