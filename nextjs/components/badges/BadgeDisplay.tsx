'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';

interface BadgeDisplayProps {
  userId: Id<'users'>;
  showId?: Id<'shows'>;
  size?: 'small' | 'medium' | 'large';
  showLabels?: boolean;
  visibleOnly?: boolean;
}

export default function BadgeDisplay({
  userId,
  showId,
  size = 'medium',
  showLabels = true,
  visibleOnly = true
}: BadgeDisplayProps) {
  const badges = useQuery(api.userBadges.getUserBadges, {
    userId,
    visibleOnly,
  });

  if (!badges) {
    return (
      <div className="flex space-x-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`animate-pulse bg-gray-700 rounded-full ${size === 'small' ? 'w-6 h-6' :
              size === 'medium' ? 'w-8 h-8' :
                'w-12 h-12'
              }`}
          />
        ))}
      </div>
    );
  }

  const filteredBadges = showId
    ? badges.filter((badge: { showId?: Id<'shows'> }) => badge.showId === showId)
    : badges;

  if (filteredBadges.length === 0) {
    return (
      <div className="text-gray-400 text-sm">
        No badges earned yet
      </div>
    );
  }

  const getBadgeColor = (badgeType: string) => {
    switch (badgeType) {
      case 'attendee':
        return 'bg-green-500';
      case 'artist':
        return 'bg-purple-500';
      case 'vendor':
        return 'bg-blue-500';
      case 'crew':
        return 'bg-orange-500';
      case 'staff':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getBadgeIcon = (badgeType: string) => {
    switch (badgeType) {
      case 'attendee':
        return '👤';
      case 'artist':
        return '🎨';
      case 'vendor':
        return '🛍️';
      case 'crew':
        return '⚙️';
      case 'staff':
        return '👑';
      default:
        return '🏆';
    }
  };

  const getBadgeLabel = (badgeType: string) => {
    switch (badgeType) {
      case 'attendee':
        return 'Attendee';
      case 'artist':
        return 'Artist';
      case 'vendor':
        return 'Vendor';
      case 'crew':
        return 'Crew';
      case 'staff':
        return 'Staff';
      default:
        return 'Badge';
    }
  };

  const sizeClasses = {
    small: 'w-6 h-6 text-xs',
    medium: 'w-8 h-8 text-sm',
    large: 'w-12 h-12 text-lg'
  };

  return (
    <div className="flex flex-wrap gap-2">
      {filteredBadges.map((badge: { _id: Id<'userBadges'>; _creationTime: number; userId: Id<'users'>; showId: Id<'shows'>; badgeType: 'attendee' | 'artist' | 'vendor' | 'crew' | 'staff'; earnedAt: number; isVisible: boolean }) => (
        <div key={badge._id} className="flex items-center">
          <div
            className={`
              ${sizeClasses[size]}
              ${getBadgeColor(badge.badgeType)}
              rounded-full flex items-center justify-center text-white font-bold
              shadow-lg border-2 border-white
              hover:scale-110 transition-transform duration-200
            `}
            title={`${getBadgeLabel(badge.badgeType)} - Earned ${new Date(badge.earnedAt).toLocaleDateString()}`}
          >
            {size === 'large' ? getBadgeIcon(badge.badgeType) : badge.badgeType.charAt(0).toUpperCase()}
          </div>
          {showLabels && (
            <span className="ml-2 text-sm text-gray-300">
              {getBadgeLabel(badge.badgeType)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Badge statistics component for admin dashboard
 */
interface BadgeStatsProps {
  showId?: Id<'shows'>;
}

export function BadgeStats({ showId }: BadgeStatsProps) {
  const stats = useQuery(api.badgeSystem.getBadgeStatistics, {
    showId,
  });

  if (!stats) {
    return (
      <div className="bg-gray-900 rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex justify-between">
                <div className="h-4 bg-gray-700 rounded w-20"></div>
                <div className="h-4 bg-gray-700 rounded w-8"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const badgeTypes = [
    { type: 'attendee', label: 'Attendees', color: 'text-green-400', icon: '👤' },
    { type: 'artist', label: 'Artists', color: 'text-purple-400', icon: '🎨' },
    { type: 'vendor', label: 'Vendors', color: 'text-blue-400', icon: '🛍️' },
    { type: 'crew', label: 'Crew', color: 'text-orange-400', icon: '⚙️' },
    { type: 'staff', label: 'Staff', color: 'text-red-400', icon: '👑' },
  ];

  return (
    <div className="bg-gray-900 rounded-lg p-6">
      <h3 className="text-lg font-bold text-white mb-4">Badge Statistics</h3>

      <div className="space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-gray-700">
          <span className="text-white font-medium">Total Badges</span>
          <span className="text-pink-400 font-bold text-lg">{stats.total}</span>
        </div>

        {badgeTypes.map((badge) => (
          <div key={badge.type} className="flex justify-between items-center">
            <div className="flex items-center">
              <span className="mr-2">{badge.icon}</span>
              <span className={`${badge.color} font-medium`}>{badge.label}</span>
            </div>
            <span className="text-white font-medium">
              {stats[badge.type as keyof typeof stats]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Badge leaderboard component
 */
interface BadgeLeaderboardProps {
  limit?: number;
}

export function BadgeLeaderboard({ limit = 10 }: BadgeLeaderboardProps) {
  const leaderboard = useQuery(api.badgeSystem.getBadgeLeaderboard, {
    limit,
  });

  if (!leaderboard) {
    return (
      <div className="bg-gray-900 rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded mb-4"></div>
          <div className="space-y-3">
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-700 rounded mb-1"></div>
                  <div className="h-3 bg-gray-700 rounded w-20"></div>
                </div>
                <div className="h-4 bg-gray-700 rounded w-8"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-lg p-6">
      <h3 className="text-lg font-bold text-white mb-4">Badge Leaderboard</h3>

      <div className="space-y-3">
        {leaderboard.map((entry: { userId: string; user?: { fullName?: string } | null; attendee: number; artist: number; vendor: number; crew: number; staff: number; totalBadges: number }, index: number) => (
          <div key={entry.userId} className="flex items-center space-x-3">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm
              ${index === 0 ? 'bg-yellow-500' :
                index === 1 ? 'bg-gray-400' :
                  index === 2 ? 'bg-orange-600' :
                    'bg-gray-600'}
            `}>
              {index + 1}
            </div>

            <div className="flex-1">
              <p className="text-white font-medium">
                {entry.user?.fullName || 'Unknown User'}
              </p>
              <div className="flex space-x-2 text-xs">
                {entry.attendee > 0 && <span className="text-green-400">👤{entry.attendee}</span>}
                {entry.artist > 0 && <span className="text-purple-400">🎨{entry.artist}</span>}
                {entry.vendor > 0 && <span className="text-blue-400">🛍️{entry.vendor}</span>}
                {entry.crew > 0 && <span className="text-orange-400">⚙️{entry.crew}</span>}
                {entry.staff > 0 && <span className="text-red-400">👑{entry.staff}</span>}
              </div>
            </div>

            <div className="text-pink-400 font-bold">
              {entry.totalBadges}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
