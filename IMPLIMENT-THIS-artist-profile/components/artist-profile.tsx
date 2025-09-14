"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, MapPin, ExternalLink, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BadgePin } from "@/components/badge-pin"

interface SocialLink {
  url: string
  platform: string
}

interface ArtistData {
  name: string
  alias?: string
  affiliations?: string[]
  location: string
  artworkImages: string[]
  bio?: string
  socialLinks?: SocialLink[]
  preferredSizes?: string
  priceRange?: string
  tagline?: string
  shippingOptions: {
    pickup: boolean
    shipping?: {
      shipsFrom: string
      packingMethod: string
    }
  }
  whatPeopleFeelVibe?: string
  badges?: any[] // Assuming badges is an array of badge objects
}

interface ArtistProfileProps {
  artist: ArtistData
}

const getSocialIcon = (platform: string) => {
  const platformLower = platform.toLowerCase()
  if (platformLower.includes("facebook")) return <FacebookIcon />
  if (platformLower.includes("instagram")) return <InstagramIcon />
  if (platformLower.includes("twitter") || platformLower.includes("x.com")) return <TwitterIcon />
  if (platformLower.includes("linkedin")) return <LinkedInIcon />
  if (platformLower.includes("tiktok")) return <TikTokIcon />
  return <ExternalLink className="w-5 h-5" />
}

const detectSocialPlatform = (url: string): string => {
  if (url.includes("facebook.com")) return "facebook"
  if (url.includes("instagram.com")) return "instagram"
  if (url.includes("twitter.com") || url.includes("x.com")) return "twitter"
  if (url.includes("linkedin.com")) return "linkedin"
  if (url.includes("tiktok.com")) return "tiktok"
  return "external"
}

const FacebookIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
)

const InstagramIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-4.358-.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.205.013 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0-2.163c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
)

const TwitterIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
  </svg>
)

const LinkedInIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
)

const TikTokIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
)

export function ArtistProfile({ artist }: ArtistProfileProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [badgesExpanded, setBadgesExpanded] = useState(false)

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % artist.artworkImages.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + artist.artworkImages.length) % artist.artworkImages.length)
  }

  const getShippingDisplay = () => {
    if (artist.shippingOptions.pickup && !artist.shippingOptions.shipping) {
      return "Pick-up only"
    }
    if (artist.shippingOptions.pickup && artist.shippingOptions.shipping) {
      return `Pick-up available • Ships from ${artist.shippingOptions.shipping.shipsFrom}`
    }
    if (artist.shippingOptions.shipping) {
      return `Ships from ${artist.shippingOptions.shipping.shipsFrom}`
    }
    return "Contact for shipping details"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Artwork Carousel */}
      <div className="relative w-full h-[60vh] md:h-[70vh] overflow-hidden">
        {/* Fade gradient overlays */}
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-background to-transparent z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent z-10" />

        {/* Image container */}
        <div className="relative w-full h-full">
          <Image
            src={artist.artworkImages[currentImageIndex] || "/placeholder.svg"}
            alt={`Artwork by ${artist.name}`}
            fill
            className="object-cover"
            priority
            unoptimized
          />

          {/* Navigation arrows */}
          {artist.artworkImages.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-background/20 hover:bg-primary hover:text-primary-foreground backdrop-blur-sm"
                onClick={prevImage}
              >
                <ChevronLeft className="w-6 h-6" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-background/20 hover:bg-primary hover:text-primary-foreground backdrop-blur-sm"
                onClick={nextImage}
              >
                <ChevronRight className="w-6 h-6" />
              </Button>
            </>
          )}

          {/* Image indicators */}
          {artist.artworkImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {artist.artworkImages.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentImageIndex ? "bg-primary" : "bg-white/50"
                  }`}
                  onClick={() => setCurrentImageIndex(index)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Artist Information */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Artist Name and Location */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
            {artist.name}
            {artist.alias && artist.alias !== artist.name && (
              <span className="text-muted-foreground"> • {artist.alias}</span>
            )}
          </h1>

          {artist.affiliations && artist.affiliations.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mb-4">
              {artist.affiliations.map((affiliation, index) => (
                <Badge key={index} variant="secondary" className="text-sm">
                  {affiliation}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-6">
            <MapPin className="w-4 h-4" />
            <span>{artist.location}</span>
          </div>

          {/* Tagline/Vibe */}
          {artist.whatPeopleFeelVibe && (
            <p className="text-xl md:text-2xl text-primary font-medium italic text-balance">
              "{artist.whatPeopleFeelVibe}"
            </p>
          )}
        </div>

        {/* Bio */}
        {artist.bio && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4">About the Artist</h2>
            <p className="text-muted-foreground leading-relaxed text-lg">{artist.bio}</p>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Artwork Details */}
          <div className="space-y-6">
            {artist.preferredSizes && (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Preferred Artwork Sizes</h3>
                <p className="text-muted-foreground">{artist.preferredSizes}</p>
              </div>
            )}

            {artist.priceRange && (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Price Range</h3>
                <p className="text-muted-foreground">{artist.priceRange}</p>
              </div>
            )}

            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Shipping & Pickup</h3>
              <p className="text-muted-foreground">{getShippingDisplay()}</p>
              {artist.shippingOptions.shipping?.packingMethod && (
                <p className="text-sm text-muted-foreground mt-1">
                  Packing: {artist.shippingOptions.shipping.packingMethod}
                </p>
              )}
            </div>
          </div>

          {/* Social Links and Badges */}
          <div className="space-y-6">
            {/* Social Links */}
            {artist.socialLinks && artist.socialLinks.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-foreground mb-4">Connect</h3>
                <div className="flex flex-wrap gap-3">
                  {artist.socialLinks.map((link, index) => (
                    <a
                      key={index}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-12 h-12 bg-card hover:bg-primary text-card-foreground hover:text-primary-foreground rounded-lg transition-colors"
                    >
                      {getSocialIcon(detectSocialPlatform(link.url))}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Badges */}
            {artist.badges && artist.badges.length > 0 && (
              <div>
                <button
                  onClick={() => setBadgesExpanded(!badgesExpanded)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <h3 className="text-lg font-semibold text-foreground">Badges</h3>
                  {badgesExpanded ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </button>

                {badgesExpanded && (
                  <div className="mt-4 max-h-48 overflow-y-auto border border-border rounded-lg p-4 bg-card/50">
                    <div className="grid grid-cols-2 gap-3">
                      {artist.badges.map((badge, index) => (
                        <BadgePin key={index} badge={badge} artistName={artist.name} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tagline */}
        {artist.tagline && (
          <div className="text-center">
            <blockquote className="text-xl md:text-2xl font-medium text-foreground italic">
              "{artist.tagline}"
            </blockquote>
          </div>
        )}
      </div>
    </div>
  )
}
