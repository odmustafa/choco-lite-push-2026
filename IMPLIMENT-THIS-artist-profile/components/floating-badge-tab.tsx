"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { BadgePin } from "@/components/badge-pin"

interface Badge {
  id: string
  type: "Artist" | "Vendor" | "Crew" | "Attendee"
  city: string
  year: number
  dates: {
    night1: string
    night2: string
  }
}

interface FloatingBadgeTabProps {
  badges: Badge[]
  artistName: string
}

const BadgeIcon = () => (
  <svg className="w-6 h-6 text-white" viewBox="0 0 103.98 157.39" fill="currentColor">
    <path d="M98.34,59.04c-9.69,0-19.17,0-28.65,0-14.63,0-29.27,0-43.9,0-.41,0-.82,0-1.23,0-2.05-.04-3.26-1.12-3.23-2.87.03-1.68,1.22-2.74,3.18-2.75,4.74-.02,9.48-.01,14.22-.01,19.37,0,38.75,0,58.12,0,.41,0,.81,0,1.35,0,.05-.49.12-.93.13-1.37,0-4.04.02-8.08,0-12.12,0-2.32-1.02-3.36-3.29-3.36-28.68,0-57.36,0-86.04,0-2.33,0-3.36.99-3.37,3.27-.02,4.44,0,8.89,0,13.58,2.25,0,4.45-.01,6.64,0,2.13.01,3.5,1.17,3.44,2.88-.06,1.67-1.37,2.73-3.41,2.75-2.16.01-4.31,0-6.67,0,0,2.58,0,5.07,0,7.57,0,27.16,0,54.32,0,81.47,0,2.68.94,3.65,3.52,3.65,28.45,0,56.89,0,85.34,0,3.02,0,3.85-.84,3.85-3.85,0-1.7-.02-3.4,0-5.09.03-1.8,1.13-2.99,2.72-3.03,1.69-.03,2.85,1.16,2.89,3.05.04,1.87.02,3.75,0,5.62-.04,5.39-3.53,8.92-8.89,8.94-11,.02-22.01.02-33.01.02-17.5,0-35,0-52.5,0-6.22,0-9.56-3.32-9.56-9.51,0-35.82,0-71.64,0-107.46,0-6.11,3.34-9.47,9.41-9.47,8.83,0,17.66,0,26.77,0-1.32-2.01-2.52-3.83-3.73-5.65-4.5-6.76-8.99-13.52-13.51-20.25-.77-1.15-1.4-2.45-.43-3.52.71-.79,2.03-1.39,3.1-1.42C26.59-.06,31.57.06,36.54,0c1.6-.02,2.62.64,3.46,1.92,3.64,5.52,7.32,11,10.98,16.5.29.43.58.85,1.01,1.48,1.25-1.87,2.41-3.59,3.56-5.32,2.82-4.23,5.66-8.45,8.44-12.71.85-1.3,1.91-1.89,3.49-1.87,4.92.06,9.83.03,14.75,0,1.36,0,2.6.18,3.31,1.5.71,1.31.21,2.44-.56,3.58-5.69,8.5-17.23,25.85-17.23,25.85,0,0,18.74-.01,27.11,0,5.61,0,9.1,3.48,9.1,9.08.01,30.2,0,60.4,0,90.6,0,2.17-1.06,3.51-2.79,3.53-1.77.02-2.84-1.33-2.84-3.64,0-22.89,0-45.77,0-68.66v-2.81ZM77.83,5.65c-2.9,0-5.5.05-8.1-.03-1.06-.03-1.68.3-2.26,1.19-4.33,6.59-8.71,13.14-13.08,19.71-.93,1.39-2.94,4.41-2.94,4.41,0,0,5.49-.06,8.09.03,1.06.03,1.68-.31,2.26-1.2,3.98-6.05,8.01-12.07,12.03-18.09,1.28-1.92,2.57-3.85,4.01-6.01ZM26.14,5.65c5.6,8.4,10.99,16.5,16.4,24.59.67,1,1.85,1.01,2.53.03,1.04-1.48,2.06-2.97,2.99-4.53.22-.38.22-1.13-.01-1.49-3.91-5.95-7.86-11.87-11.84-17.77-.27-.4-.89-.78-1.35-.8-2.79-.07-5.58-.04-8.72-.04Z" />
    <path d="M80.53,126.46l4.36-26.66s-6.99,2.05-10.1,3.37c-2.9,1.22-4.8.55-6.91-1.68-5.09-5.41-16.21-16.35-16.21-16.35,0,0-11.87,12.5-16.76,17.46-1.27,1.29-2.54,1.63-4.25,1.02-3.79-1.34-11.64-3.92-11.64-3.92l4.41,26.76s3.63-.07,3.8-.07c1.65,0,2.8,1.33,2.83,2.84.03,1.53-1.09,2.77-2.74,2.83-2.1.07-4.22.08-6.32,0-1.64-.06-2.49-1.08-2.75-2.67-.55-3.35-4.91-28.44-5.55-33.47-.27-2.11,1.58-3.69,3.59-3.04,5.07,1.65,15.16,5.13,15.16,5.13,0,0,17.16-17.22,18.67-18.56,1.38-1.22,2.76-1.02,4.31.52,4.56,4.54,15.03,14.82,15.5,15.53,1.58,2.38,3.47,2.39,5.95,1.39,3.68-1.48,7.49-2.61,11.25-3.88,2.57-.87,4.56.72,4.12,3.38-1.81,10.9-3.64,21.8-5.48,32.7-.38,2.28-1.23,3-3.53,3-14.4,0-28.8,0-43.2,0-2.06,0-3.31-1.07-3.32-2.78-.02-1.73,1.2-2.83,3.27-2.84,10.48-.01,41.56,0,41.56,0Z" />
    <path d="M52.14,98.69l11.88,13.47-11.88,12.02-12.11-12.02,12.11-13.47ZM52.14,116.08l3.87-3.92-3.87-4.08-4.12,4.08,4.12,3.92Z" />
    <path d="M52.07,42.17c5.38,0,10.76,0,16.14,0,2.16,0,3.46,1.1,3.44,2.86-.03,1.7-1.29,2.76-3.35,2.76-10.88,0-21.75,0-32.63,0-2.06,0-3.32-1.08-3.35-2.77-.03-1.76,1.27-2.85,3.44-2.85,5.44,0,10.88,0,16.32,0Z" />
  </svg>
)

export function FloatingBadgeTab({ badges, artistName }: FloatingBadgeTabProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      {/* Floating Badge Tab */}
      <div
        className={`fixed top-1/2 -translate-y-1/2 z-40 transition-transform duration-300 ease-in-out ${
          isHovered ? "right-1" : "right-1 translate-x-16"
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setIsModalOpen(true)}
      >
        <div className="flex items-center bg-card border border-border rounded-l-lg shadow-lg cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
          {/* Badges Text - slides in on hover */}
          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isHovered ? "w-20 opacity-100" : "w-0 opacity-0"
            }`}
          >
            <span className="text-sm font-medium whitespace-nowrap pl-3">Badges</span>
          </div>

          {/* Badge Icon - always visible */}
          <div className="p-3">
            <BadgeIcon />
          </div>
        </div>
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          {/* Modal Content */}
          <div
            className="bg-card border border-border rounded-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-2xl font-bold text-foreground">{artistName}'s Chocolate & Art Show Badges</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-muted rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Badges Grid */}
            <div className="p-6">
              {badges && badges.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {badges.map((badge) => (
                    <div key={badge.id} className="flex justify-center">
                      <BadgePin badge={badge} artistName={artistName} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BadgeIcon />
                  <p className="text-muted-foreground mt-4">No badges earned yet.</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Badges are awarded for participating in Chocolate & Art Show events.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
