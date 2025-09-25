'use client';

import { useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import FileUpload from './FileUpload';
import Image from 'next/image';

interface ApplicationPhotoUploadProps {
  artistApplicationId: Id<'artistApplications'>;
  uploadOrder: 1 | 2 | 3;
  onUploadComplete?: () => void;
  onUploadError?: (error: string) => void;
  disabled?: boolean;
}

export default function ApplicationPhotoUpload({
  artistApplicationId,
  uploadOrder,
  onUploadComplete,
  onUploadError,
  disabled = false,
}: ApplicationPhotoUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [caption, setCaption] = useState('');

  // Get existing photo for this upload order
  const existingPhoto = useQuery(api.applicationPhotos.getApplicationPhotos, {
    artistApplicationId,
  })?.find((photo: { uploadOrder?: number }) => photo.uploadOrder === uploadOrder);

  // Get the application to access userId
  const application = useQuery(api.artistApplications.getArtistApplicationById, {
    applicationId: artistApplicationId,
  });

  // Convex mutations
  const addApplicationPhoto = useMutation(api.applicationPhotos.addApplicationPhoto);
  const replaceApplicationPhoto = useMutation(api.applicationPhotos.replaceApplicationPhoto);
  const deleteApplicationPhoto = useMutation(api.applicationPhotos.deleteApplicationPhoto);

  const handleFileUpload = async (fileUrl: string, fileName: string) => {
    setIsUploading(true);

    try {
      // Get file size from the uploaded file (we'll need to estimate or get from FileUpload)
      const fileSize = 0; // This would need to be passed from FileUpload component
      const mimeType = 'image/jpeg'; // This would need to be passed from FileUpload component

      if (existingPhoto && application?.userId) {
        // Replace existing photo
        await replaceApplicationPhoto({
          artistApplicationId,
          uploadOrder,
          fileName,
          filePath: fileUrl,
          fileSize,
          mimeType,
          caption: caption.trim() || undefined,
          userId: application.userId, // Get userId from the application
        });
      } else {
        // Add new photo
        await addApplicationPhoto({
          artistApplicationId,
          fileName,
          filePath: fileUrl,
          fileSize,
          mimeType,
          caption: caption.trim() || undefined,
          uploadOrder,
        });
      }

      if (onUploadComplete) {
        onUploadComplete();
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save photo';
      if (onUploadError) {
        onUploadError(errorMessage);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (!existingPhoto || !application?.userId) return;

    if (confirm('Are you sure you want to delete this photo?')) {
      try {
        await deleteApplicationPhoto({
          photoId: existingPhoto._id,
          userId: application.userId,
        });

        if (onUploadComplete) {
          onUploadComplete();
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to delete photo';
        if (onUploadError) {
          onUploadError(errorMessage);
        }
      }
    }
  };

  return (
    <div className="application-photo-upload">
      <div className="mb-4">
        <h3 className="text-lg font-medium text-white mb-2">
          Artwork Photo {uploadOrder}
          {uploadOrder === 1 && <span className="text-pink-500 ml-1">*</span>}
        </h3>
        {uploadOrder === 1 && (
          <p className="text-sm text-gray-400 mb-3">
            Primary artwork photo (required)
          </p>
        )}
      </div>

      {existingPhoto ? (
        <div className="existing-photo-container">
          <div className="existing-photo-preview relative h-48">
            <Image
              src={existingPhoto.filePath}
              alt={`Artwork photo ${uploadOrder}`}
              fill
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover rounded-lg"
              unoptimized
            />
            <div className="photo-overlay">
              <button
                onClick={handleDeletePhoto}
                className="delete-photo-btn"
                disabled={disabled}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
              </button>
            </div>
          </div>

          {existingPhoto.caption && (
            <div className="existing-caption">
              <p className="text-sm text-gray-300 mt-2">
                <strong>Caption:</strong> {existingPhoto.caption}
              </p>
            </div>
          )}

          <div className="replace-photo-section mt-4">
            <p className="text-sm text-gray-400 mb-2">Replace this photo:</p>
            <FileUpload
              onUploadComplete={handleFileUpload}
              onUploadError={onUploadError}
              maxFiles={1}
              maxFileSize={10}
              acceptedTypes={['image/jpeg', 'image/jpg', 'image/png', 'image/webp']}
              uploadType="application"
              disabled={disabled || isUploading}
            />
          </div>
        </div>
      ) : (
        <div className="new-photo-upload">
          <FileUpload
            onUploadComplete={handleFileUpload}
            onUploadError={onUploadError}
            maxFiles={1}
            maxFileSize={10}
            acceptedTypes={['image/jpeg', 'image/jpg', 'image/png', 'image/webp']}
            uploadType="application"
            disabled={disabled || isUploading}
          />
        </div>
      )}

      {/* Caption Input */}
      <div className="caption-input mt-4">
        <label className="block text-gray-300 text-sm font-medium mb-2">
          Caption (optional)
        </label>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Describe this artwork..."
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-pink-500"
          disabled={disabled || isUploading}
        />
      </div>

      {/* Upload Status */}
      {isUploading && (
        <div className="upload-status mt-4">
          <div className="flex items-center text-blue-400">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400 mr-2"></div>
            Saving photo...
          </div>
        </div>
      )}
    </div>
  );
}
