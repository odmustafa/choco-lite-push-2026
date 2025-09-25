'use client';

import { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useRoleAccess } from '@/hooks/useRoleAccess';
import { Id } from '@/convex/_generated/dataModel';
import ArtworkUpload from '@/components/upload/ArtworkUpload';

export default function ArtworkManager() {
  const { convexUser, isLoaded } = useRoleAccess();
  const [isAddingArtwork, setIsAddingArtwork] = useState(false);

  // Get user's artwork
  const userArtwork = useQuery(api.userArtwork.getUserArtwork,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  // Mutations
  const updateArtwork = useMutation(api.userArtwork.updateUserArtwork);
  const deleteArtwork = useMutation(api.userArtwork.deleteUserArtwork);

  const handleDelete = async (artworkId: Id<'userArtwork'>) => {
    if (confirm('Are you sure you want to delete this artwork?')) {
      try {
        await deleteArtwork({ artworkId });
      } catch (error) {
        console.error('Error deleting artwork:', error);
      }
    }
  };

  const toggleVisibility = async (artworkId: Id<'userArtwork'>, currentVisibility: boolean) => {
    try {
      await updateArtwork({
        artworkId,
        isPublic: !currentVisibility,
      });
    } catch (error) {
      console.error('Error updating artwork visibility:', error);
    }
  };

  if (!isLoaded || !convexUser) {
    return (
      <div className="bg-gray-900 rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-700 rounded"></div>
            <div className="h-4 bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">My Artwork</h2>
        <button
          onClick={() => setIsAddingArtwork(!isAddingArtwork)}
          className="btn btn-primary"
        >
          {isAddingArtwork ? 'Cancel' : 'Add Artwork'}
        </button>
      </div>

      {isAddingArtwork && (
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-medium text-white mb-4">Add New Artwork</h3>
          <ArtworkUpload
            userId={convexUser._id}
            onUploadComplete={() => {
              setIsAddingArtwork(false);
            }}
            onUploadError={(error) => {
              console.error('Artwork upload error:', error);
            }}
          />
          <div className="mt-4">
            <button
              onClick={() => setIsAddingArtwork(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Artwork List */}
      {userArtwork && userArtwork.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {userArtwork.map((artwork: { _id: string; title?: string; isPublic?: boolean; medium?: string; description?: string; dimensions?: string }) => (
            <div key={artwork._id} className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-white font-medium">{artwork.title}</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={() => toggleVisibility(artwork._id as Id<'userArtwork'>, artwork.isPublic ?? false)}
                    className={`text-xs px-2 py-1 rounded ${artwork.isPublic
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-600 text-gray-300'
                      }`}
                  >
                    {artwork.isPublic ? 'Public' : 'Private'}
                  </button>
                  <button
                    onClick={() => handleDelete(artwork._id as Id<'userArtwork'>)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>

              <p className="text-gray-300 text-sm mb-2">{artwork.medium}</p>

              {artwork.description && (
                <p className="text-gray-400 text-sm mb-2">{artwork.description}</p>
              )}

              <div className="flex justify-between items-center text-xs text-gray-500">
                {artwork.dimensions && <span>{artwork.dimensions}</span>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-400 mb-4">No artwork added yet</p>
          <button
            onClick={() => setIsAddingArtwork(true)}
            className="btn btn-primary"
          >
            Add Your First Artwork
          </button>
        </div>
      )}
    </div>
  );
}
