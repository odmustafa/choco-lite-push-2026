'use client';

import { useUser } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useEffect } from 'react';

/**
 * Hook to ensure user data is synced between Clerk and Convex
 * This provides a fallback in case webhooks fail or for immediate sync needs
 */
export function useUserSync() {
    const { user, isLoaded } = useUser();
    const createOrUpdateUser = useMutation(api.users.createOrUpdateUser);

    // Check if user exists in Convex
    const convexUser = useQuery(
        api.users.getUserByClerkId,
        user?.id ? { clerkId: user.id } : "skip"
    );

    useEffect(() => {
        // Only sync if Clerk user is loaded and we have user data
        if (!isLoaded || !user) return;

        // If user doesn't exist in Convex, create them
        if (convexUser === null) {
            const syncUser = async () => {
                try {
                    await createOrUpdateUser({
                        clerkId: user.id,
                        email: user.emailAddresses[0]?.emailAddress || '',
                        firstName: user.firstName || '',
                        lastName: user.lastName || '',
                        phone: user.phoneNumbers?.[0]?.phoneNumber,
                        profileImage: user.imageUrl,
                    });
                    console.log('User synced to Convex successfully');
                } catch (error) {
                    console.error('Failed to sync user to Convex:', error);
                }
            };

            syncUser();
        }
    }, [user, isLoaded, convexUser, createOrUpdateUser]);

    return {
        user,
        convexUser,
        isLoaded,
        isSynced: convexUser !== null,
    };
}