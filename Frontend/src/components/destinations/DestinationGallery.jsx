import React from 'react';
import { Camera, Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { getHimalayanFallbackImage, handleEntityImageError } from '../../utils/imageHelpers';

export function DestinationGallerySection({
  destination,
  allGalleryPhotos,
  heroPhotoIndex,
  setHeroPhotoIndex,
  isAutoPlaying,
  setIsAutoPlaying,
  setActivePhotoIdx,
  setShowAllPhotosModal,
}) {
  return (
    <section id="gallery" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-[#0f3d2e] border border-emerald-300">
              <Camera size={11} className="text-emerald-700" />
              <span>Ultra-HD Himalayan Visuals</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {allGalleryPhotos.length} Curated Photos
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Photographic Showcase of {destination.name}
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 font-medium">
            100% authentic mountain photography, reflections &amp; alpine vistas from Uttarakhand Tourism Archives.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAllPhotosModal(true)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-emerald-50 hover:text-[#0f3d2e] hover:border-emerald-300 text-stone-700 text-xs font-black transition cursor-pointer shadow-xs"
        >
          <Maximize2 size={13} />
          <span>View All ({allGalleryPhotos.length}) HD Photos</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        <div
          onClick={() => setActivePhotoIdx(heroPhotoIndex)}
          className="md:col-span-2 h-[320px] sm:h-[420px] lg:h-[460px] rounded-3xl overflow-hidden bg-stone-950 shadow-md group cursor-pointer relative"
        >
          <img
            key={allGalleryPhotos[heroPhotoIndex]?.url || heroPhotoIndex}
            src={allGalleryPhotos[heroPhotoIndex]?.url || getHimalayanFallbackImage(destination)}
            alt={allGalleryPhotos[heroPhotoIndex]?.alt || destination.name}
            loading="eager"
            fetchPriority="high"
            onError={e => handleEntityImageError(e, destination, allGalleryPhotos.map(p => p.url))}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-out animate-in fade-in duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/15 to-transparent pointer-events-none" />

          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/20">
              Photo {heroPhotoIndex + 1} of {allGalleryPhotos.length}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsAutoPlaying(prev => !prev);
              }}
              className="bg-black/60 backdrop-blur-md text-white hover:text-emerald-300 text-[10px] font-bold px-2 py-1 rounded-full border border-white/20 transition cursor-pointer"
              title={isAutoPlaying ? 'Pause Auto-Rotation' : 'Resume Auto-Rotation'}
            >
              {isAutoPlaying ? '⏸ Auto-Playing' : '▶ Resume Auto'}
            </button>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white z-10">
            <div className="min-w-0 pr-2">
              <p className="text-sm sm:text-base font-black drop-shadow-md truncate">
                {allGalleryPhotos[heroPhotoIndex]?.alt || `${destination.name} Panoramic Vista`}
              </p>
              <p className="text-[11px] text-emerald-300 font-semibold drop-shadow-md flex items-center gap-1.5 mt-0.5">
                <Camera size={11} />
                <span>{allGalleryPhotos[heroPhotoIndex]?.photographer || 'Uttarakhand Tourism Archive'}</span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-1.5 mr-1" onClick={e => e.stopPropagation()}>
                {allGalleryPhotos.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => {
                      setHeroPhotoIndex(dotIdx);
                      setIsAutoPlaying(false);
                    }}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      heroPhotoIndex === dotIdx
                        ? 'w-6 bg-[#00FF88] shadow-xs'
                        : 'w-2 bg-white/50 hover:bg-white'
                    }`}
                    aria-label={`Jump to photo ${dotIdx + 1}`}
                  />
                ))}
              </div>

              <span className="bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/20 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition">
                <Maximize2 size={12} />
                <span className="hidden sm:inline">Fullscreen</span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 h-[320px] sm:h-[420px] lg:h-[460px]">
          {allGalleryPhotos.slice(1, 5).map((photo, idx) => {
            const actualIdx = idx + 1;
            const isSelected = heroPhotoIndex === actualIdx;

            return (
              <div
                key={actualIdx}
                onClick={() => {
                  setHeroPhotoIndex(actualIdx);
                  setIsAutoPlaying(false);
                }}
                className={`h-[152px] sm:h-[202px] lg:h-[222px] rounded-2xl overflow-hidden bg-stone-900 shadow-sm group cursor-pointer relative transition-all duration-300 ${
                  isSelected
                    ? 'ring-3 ring-[#00FF88] shadow-lg scale-[1.02]'
                    : 'hover:border-emerald-400 border border-stone-200/50'
                }`}
              >
                <img
                  src={photo.url || getHimalayanFallbackImage(destination)}
                  alt={photo.alt || destination.name}
                  loading="lazy"
                  onError={e => handleEntityImageError(e, destination, allGalleryPhotos.map(p => p.url))}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className={`absolute inset-0 transition-colors ${
                  isSelected ? 'bg-emerald-950/20' : 'bg-stone-950/20 group-hover:bg-stone-950/40'
                }`} />

                {isSelected && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#00FF88] text-stone-950 font-black text-[9px] uppercase tracking-wider shadow-xs">
                    Active
                  </span>
                )}

                <span className="absolute bottom-2 left-2 right-2 text-[10px] text-white font-bold truncate drop-shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  {photo.photographer}
                </span>

                {idx === 3 && allGalleryPhotos.length > 5 && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAllPhotosModal(true);
                    }}
                    className="absolute inset-0 bg-stone-950/75 backdrop-blur-xs flex flex-col items-center justify-center text-white p-2 text-center transition-all group-hover:bg-stone-950/85"
                  >
                    <span className="text-xl font-black">+{allGalleryPhotos.length - 4}</span>
                    <span className="text-[11px] font-bold text-emerald-300">More HD Photos</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function DestinationLightboxModal({ allGalleryPhotos, activePhotoIdx, setActivePhotoIdx }) {
  return (
    <div
      className="fixed inset-0 bg-stone-950/95 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => setActivePhotoIdx(null)}
    >
      <button
        onClick={() => setActivePhotoIdx(null)}
        className="absolute top-6 right-6 text-white hover:text-emerald-400 p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer z-50"
        title="Close Lightbox"
      >
        <X size={24} />
      </button>

      <div
        className="relative max-h-[85vh] max-w-[90vw] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={allGalleryPhotos[activePhotoIdx]?.url}
          alt={allGalleryPhotos[activePhotoIdx]?.alt}
          className="max-h-[78vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl"
        />

        <div className="mt-3 text-center">
          <p className="text-white font-black text-sm drop-shadow">{allGalleryPhotos[activePhotoIdx]?.alt}</p>
          <p className="text-emerald-300 text-xs font-semibold drop-shadow">{allGalleryPhotos[activePhotoIdx]?.photographer}</p>
        </div>
      </div>

      <div
        className="flex items-center gap-6 mt-4 text-white z-50"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : allGalleryPhotos.length - 1))}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
          title="Previous Photo"
        >
          <ChevronLeft size={22} />
        </button>
        <span className="text-xs font-mono font-bold">
          {activePhotoIdx + 1} / {allGalleryPhotos.length}
        </span>
        <button
          onClick={() => setActivePhotoIdx((prev) => (prev < allGalleryPhotos.length - 1 ? prev + 1 : 0))}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
          title="Next Photo"
        >
          <ChevronRight size={22} />
        </button>
      </div>
    </div>
  );
}

export function AllPhotosModal({ destination, allGalleryPhotos, setActivePhotoIdx, onClose }) {
  return (
    <div className="fixed inset-0 bg-stone-950/80 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-stone-200">
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div>
            <h3 className="text-lg font-black text-stone-900">
              {destination.name} — Curated Photo Gallery ({allGalleryPhotos.length})
            </h3>
            <p className="text-xs text-stone-500 font-medium">
              Verified high-definition mountain photography from Uttarakhand Tourism Archive
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-200 text-stone-600 transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {allGalleryPhotos.map((photo, i) => (
            <div
              key={i}
              onClick={() => {
                setActivePhotoIdx(i);
                onClose();
              }}
              className="group relative h-40 rounded-2xl overflow-hidden bg-stone-100 cursor-pointer shadow-2xs border border-stone-200"
            >
              <img
                src={photo.url}
                alt={photo.alt}
                onError={e => handleEntityImageError(e, destination)}
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-stone-950/20 group-hover:bg-stone-950/50 transition-colors" />
              <div className="absolute bottom-1.5 left-1.5 right-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-[10px] font-bold truncate drop-shadow">{photo.photographer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
