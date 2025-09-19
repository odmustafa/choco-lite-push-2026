"use client"

import { useState } from "react"
import type { Badge } from "@/types/artist"

interface BadgePinProps {
  badge: Badge
  artistName: string
}

export function BadgePin({ badge, artistName }: BadgePinProps) {
  const [showDetails, setShowDetails] = useState(false)

  const getBadgeColors = (type: Badge["type"]) => {
    switch (type) {
      case "Artist":
        return "from-purple-600 to-pink-600"
      case "Vendor":
        return "from-blue-600 to-cyan-600"
      case "Crew":
        return "from-orange-600 to-red-600"
      case "Attendee":
        return "from-green-600 to-emerald-600"
      default:
        return "from-gray-600 to-gray-700"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="relative">
      {/* Enamel Pin Badge */}
      <div
        className={`
          relative w-20 h-20 rounded-full cursor-pointer transform transition-all duration-200
          hover:scale-110 hover:shadow-lg active:scale-95
          bg-gradient-to-br ${getBadgeColors(badge.type)}
          border-4 border-gray-300 shadow-md
          flex flex-col items-center justify-center text-white text-xs font-bold
        `}
        onClick={() => setShowDetails(!showDetails)}
        onMouseEnter={() => setShowDetails(true)}
        onMouseLeave={() => setShowDetails(false)}
      >
        {/* Badge Type */}
        <div className="text-[10px] leading-tight text-center mb-1">{badge.type.toUpperCase()}</div>

        {/* City & Year */}
        <div className="text-[8px] leading-tight text-center">{badge.city.toUpperCase()}</div>
        <div className="text-[8px] leading-tight text-center">{badge.year}</div>

        {/* Brand */}
        <div className="text-[6px] leading-tight text-center mt-1 opacity-90">CHOCOLATE&ARTSHOW</div>

        {/* Metallic shine effect */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />

        {/* Pin backing effect */}
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-gray-400 rounded-full border border-gray-500 shadow-sm" />
      </div>

      {/* Details Card */}
      {showDetails && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50">
          <div className="bg-card border border-border rounded-lg p-4 shadow-lg min-w-[280px] text-sm">
            <div className="text-center">
              <div
                className={`inline-block px-3 py-1 rounded-full text-white text-xs font-bold mb-2 bg-gradient-to-r ${getBadgeColors(badge.type)}`}
              >
                {badge.type} Badge
              </div>

              <p className="text-foreground font-medium mb-2">
                {badge.type} badge awarded to <span className="font-bold">{artistName}</span>
              </p>

              <p className="text-muted-foreground mb-2">
                for{" "}
                {badge.type === "Artist"
                  ? "being featured in"
                  : badge.type === "Vendor"
                    ? "participating as a vendor in"
                    : badge.type === "Crew"
                      ? "being part of the crew for"
                      : "attending"}
              </p>

              <div className="text-foreground font-semibold mb-1">Chocolate and Art Show • {badge.city}</div>

              <div className="text-sm text-muted-foreground">
                {formatDate(badge.showDates.night1)} • {formatDate(badge.showDates.night2)}
              </div>
            </div>

            {/* Arrow pointing down */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-border" />
          </div>
        </div>
      )}
    </div>
  )
}
