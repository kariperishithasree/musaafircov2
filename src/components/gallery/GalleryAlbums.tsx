'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import InstagramMark from '@/components/shared/InstagramMark'

export interface TripAlbum {
  id: string
  title: string
  region: string
  tripSlug: string
  instagramUrl?: string
  coverImage: string
  photos: {
    src: string
    alt: string
  }[]
}

interface GalleryAlbumsProps {
  albums: TripAlbum[]
}

export default function GalleryAlbums({ albums }: GalleryAlbumsProps) {
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const activeAlbum = albums.find((a) => a.id === selectedAlbumId) ?? null
  const activePhotos = activeAlbum?.photos ?? []

  const openAlbum = (id: string) => {
    setSelectedAlbumId(id)
    setLightboxIndex(null)
  }

  const closeLightbox = () => setLightboxIndex(null)
  const prevPhoto = () => {
    if (lightboxIndex === null || activePhotos.length === 0) return
    setLightboxIndex((lightboxIndex - 1 + activePhotos.length) % activePhotos.length)
  }
  const nextPhoto = () => {
    if (lightboxIndex === null || activePhotos.length === 0) return
    setLightboxIndex((lightboxIndex + 1) % activePhotos.length)
  }

  return (
    <div>
      {/* Album filter pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          type="button"
          onClick={() => openAlbum('')}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            !activeAlbum
              ? 'bg-forest text-sand'
              : 'bg-white text-forest/80 hover:bg-forest/10 border border-stone/15'
          }`}
        >
          All Albums ({albums.length})
        </button>
        {albums.map((album) => {
          const isSelected = album.id === selectedAlbumId
          return (
            <button
              key={album.id}
              type="button"
              onClick={() => openAlbum(album.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-sunset text-white'
                  : 'bg-white text-forest/80 hover:bg-forest/10 border border-stone/15'
              }`}
            >
              {album.title} ({album.photos.length})
            </button>
          )
        })}
      </div>

      {/* Album Grid or Selected Album Photos */}
      {!activeAlbum ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {albums.map((album) => (
            <button
              key={album.id}
              type="button"
              onClick={() => openAlbum(album.id)}
              className="group text-left relative block w-full rounded-2xl overflow-hidden bg-forest aspect-square shadow-sm hover:shadow-xl transition-shadow cursor-pointer"
            >
              <Image
                src={album.coverImage}
                alt={album.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-linear-to-t from-forest/90 via-forest/25 to-transparent" />

              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <Badge variant="forest">{album.region}</Badge>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-white">
                  <Images size={12} />
                  {album.photos.length} photos
                </span>
              </div>

              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-white font-bold text-lg sm:text-xl leading-tight truncate">
                    {album.title}
                  </p>
                  <p className="text-sunset text-xs font-semibold mt-1">
                    Open album &rarr;
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div>
          {/* Selected Album Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-stone/15">
            <div>
              <button
                type="button"
                onClick={() => openAlbum('')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sunset hover:underline mb-2 cursor-pointer"
              >
                <ArrowLeft size={14} /> Back to all albums
              </button>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-forest">
                {activeAlbum.title}
              </h3>
              <p className="text-sm text-stone mt-1">
                {activeAlbum.region} &middot; {activeAlbum.photos.length} photos
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {activeAlbum.instagramUrl && (
                <a
                  href={activeAlbum.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone/20 text-xs font-semibold text-forest hover:border-sunset transition-colors"
                >
                  <InstagramMark size={14} /> Instagram post
                </a>
              )}
            </div>
          </div>

          {/* Photos Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {activeAlbum.photos.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative block w-full rounded-2xl overflow-hidden bg-forest aspect-square cursor-pointer"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxIndex !== null && activePhotos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close"
            className="absolute top-3 right-3 sm:top-5 sm:right-5 z-10 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>

          {activePhotos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                prevPhoto()
              }}
              aria-label="Previous photo"
              className="absolute left-2 sm:left-6 z-10 p-2 sm:p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <div
            className="relative w-full max-w-4xl aspect-square sm:aspect-4/3 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activePhotos[lightboxIndex].src}
              alt={activePhotos[lightboxIndex].alt}
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>

          {activePhotos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                nextPhoto()
              }}
              aria-label="Next photo"
              className="absolute right-2 sm:right-6 z-10 p-2 sm:p-2.5 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
