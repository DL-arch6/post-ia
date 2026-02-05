
import React from 'react';
import { InstagramPost, Language, PostFormat, BrandKit } from '../types';
import { FORMAT_DETAILS } from '../constants';

interface Props {
  post: InstagramPost;
  slideIndex: number;
  brand?: BrandKit;
}

const PreviewCanvas: React.FC<Props> = ({ post, slideIndex, brand }) => {
  const slide = post.slides[slideIndex];
  const isRtl = post.language === Language.HEBREW;
  const formatInfo = FORMAT_DETAILS[post.format];

  if (!slide) return null;

  const logoUrl = brand?.logoUrls && brand.logoUrls.length > 0 ? brand.logoUrls[0] : null;

  return (
    <div className="flex flex-col items-center w-full max-w-2xl">
      <div 
        className={`relative w-full overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.15)] rounded-3xl border border-neutral-100/50 bg-neutral-900 transition-all duration-700 ease-in-out ${formatInfo.classes}`}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        {slide.imageUrl ? (
          <img src={slide.imageUrl} alt="AI Generated Architecture" className="w-full h-full object-cover select-none" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white bg-black">
            <div className="flex flex-col items-center gap-6">
               <div className="w-16 h-16 border-[3px] border-white/5 border-t-white rounded-full animate-spin"></div>
               <p className="text-[9px] uppercase font-black tracking-[0.6em] text-neutral-500 animate-pulse">Rendering Atmosphere...</p>
            </div>
          </div>
        )}

        {/* Cinematic Gradient Overlay */}
        <div className={`absolute inset-0 p-12 lg:p-20 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/10 to-transparent pointer-events-none`}>
          <div className={`max-w-[95%] space-y-4 ${isRtl ? 'text-right' : 'text-left'}`}>
            <h1 className="text-white text-4xl lg:text-5xl font-heading leading-tight tracking-tighter drop-shadow-2xl opacity-95">
              {slide.imageText}
            </h1>
          </div>
        </div>

        {/* Minimalist Logo Overlay */}
        {post.includeLogo && (
          <div className={`absolute top-10 lg:top-14 ${isRtl ? 'left-10 lg:left-14' : 'right-10 lg:right-14'} z-10`}>
            {logoUrl ? (
              <img src={logoUrl} className="h-12 w-auto object-contain brightness-0 invert shadow-sm" alt="Brand Logo" />
            ) : (
              <div className="text-white font-heading tracking-widest text-[9px] border border-white/20 px-5 py-2 uppercase bg-black/40 backdrop-blur-md rounded-lg">
                Brand Identifier
              </div>
            )}
          </div>
        )}
        
        {/* Subtle Frame Effect */}
        <div className="absolute inset-0 border-[20px] border-white/5 pointer-events-none rounded-3xl"></div>
      </div>
      
      <div className="mt-12 text-neutral-300 text-[10px] font-black uppercase tracking-[0.5em] flex items-center gap-6">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-black"></span>
          {formatInfo.label}
        </span>
        <span className="opacity-20">|</span>
        <span>Slide {slideIndex + 1} // {post.slides.length}</span>
      </div>
    </div>
  );
};

export default PreviewCanvas;
