'use client'

import { useState, useMemo } from 'react'
import { useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'

type BadgeUser = { user?: { displayName?: string; name?: string; username?: string; location?: string } }
type Entry = { type: 'artist' | 'vendor' } & BadgeUser

export default function ExhibitorsPage() {
  const [filter, setFilter] = useState<'all' | 'artists' | 'vendors'>('all')

  const artists = useQuery(api.badgeSystem.getUsersWithBadge, { badgeType: 'artist' }) as BadgeUser[] | undefined
  const vendors = useQuery(api.badgeSystem.getUsersWithBadge, { badgeType: 'vendor' }) as BadgeUser[] | undefined

  const entries: Entry[] | undefined = useMemo(() => {
    const a: Entry[] = (artists || []).map((x) => ({ type: 'artist', ...x }))
    const v: Entry[] = (vendors || []).map((x) => ({ type: 'vendor', ...x }))
    const all: Entry[] = [...a, ...v]
    return filter === 'artists' ? a : filter === 'vendors' ? v : all
  }, [artists, vendors, filter])

  return (
    <main id="main-content" className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold">Meet our Exhibitors</h1>
          <p className="text-gray-300">Artists and vendors who have participated in past shows.</p>
        </header>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded border ${filter==='all'?'border-pink-500 text-white':'border-gray-600 text-gray-300'}`}>All</button>
          <button onClick={() => setFilter('artists')} className={`px-4 py-2 rounded border ${filter==='artists'?'border-pink-500 text-white':'border-gray-600 text-gray-300'}`}>Artists</button>
          <button onClick={() => setFilter('vendors')} className={`px-4 py-2 rounded border ${filter==='vendors'?'border-pink-500 text-white':'border-gray-600 text-gray-300'}`}>Vendors</button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {entries?.map((item, idx) => (
            <article key={idx} className="bg-gray-900 border-2 border-gray-700 rounded-lg p-4 hover:border-pink-500 transition-colors duration-300">
              <div className="text-xs uppercase tracking-wide text-gray-400 mb-2">{item.type}</div>
              <div className="font-semibold text-white mb-1">{item.user?.displayName || item.user?.name || item.user?.username || 'Exhibitor'}</div>
              {item.user?.location && (
                <div className="text-gray-400 text-sm">{item.user.location}</div>
              )}
            </article>
          ))}
          {entries && entries.length === 0 && (
            <div className="col-span-full text-gray-400">No exhibitors found yet.</div>
          )}
        </div>
      </div>
    </main>
  )
}
