
import React, { useState, useEffect, useRef } from 'react';
import { BrandKit, InstagramPost, Language, PostFormat, User } from './types';
import Auth from './components/Auth';
import BrandWizard from './components/BrandWizard';
import PostWizard from './components/PostWizard';
import PreviewCanvas from './components/PreviewCanvas';
import { generatePostImage, editImageService } from './services/geminiService';
import { FORMAT_DETAILS } from './constants';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [brands, setBrands] = useState<BrandKit[]>([]);
  const [currentBrand, setCurrentBrand] = useState<BrandKit | null>(null);
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [currentPost, setCurrentPost] = useState<InstagramPost | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [view, setView] = useState<'auth' | 'onboarding' | 'dashboard' | 'wizard' | 'editor' | 'final'>('auth');
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [rendering, setRendering] = useState(false);
  const [finalImages, setFinalImages] = useState<string[]>([]);

  const handleAuthComplete = (newUser: User) => {
    setUser(newUser);
    setView(brands.length === 0 ? 'onboarding' : 'dashboard');
  };

  const handleBrandCreated = (brand: BrandKit) => {
    setBrands([...brands, brand]);
    setCurrentBrand(brand);
    setView('dashboard');
  };

  const handlePostCreated = (post: InstagramPost) => {
    setPosts([...posts, post]);
    setCurrentPost(post);
    setActiveSlide(0);
    setView('editor');
  };

  const handleEditImage = async () => {
    if (!currentPost || !currentBrand) return;
    setIsEditing(true);
    try {
      const currentSlide = currentPost.slides[activeSlide];
      if (!currentSlide.imageUrl) return;
      const newUrl = await editImageService(currentSlide.imageUrl, editPrompt, currentBrand);
      const updatedSlides = [...currentPost.slides];
      updatedSlides[activeSlide] = { ...currentSlide, imageUrl: newUrl };
      setCurrentPost({ ...currentPost, slides: updatedSlides });
      setEditPrompt('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsEditing(false);
    }
  };

  const handleUpdateSlideText = (newText: string) => {
    if (!currentPost) return;
    const updatedSlides = [...currentPost.slides];
    updatedSlides[activeSlide] = { ...updatedSlides[activeSlide], imageText: newText };
    setCurrentPost({ ...currentPost, slides: updatedSlides });
  };

  const generateMissingImages = async () => {
    if (!currentPost || !currentBrand) return;
    const slidesWithMissingImages = currentPost.slides.filter(s => !s.imageUrl);
    if (slidesWithMissingImages.length === 0) return;
    const updatedSlides = [...currentPost.slides];
    for (let i = 0; i < updatedSlides.length; i++) {
       if (!updatedSlides[i].imageUrl) {
         const url = await generatePostImage(currentBrand, updatedSlides[i].imageText, currentPost.format, [], "");
         updatedSlides[i] = { ...updatedSlides[i], imageUrl: url };
       }
    }
    setCurrentPost({ ...currentPost, slides: updatedSlides });
  };

  const renderFinalImages = async () => {
    if (!currentPost || !currentBrand) return;
    setRendering(true);
    const images: string[] = [];
    
    const composite = (slideIdx: number): Promise<string> => {
      return new Promise((resolve) => {
        const slide = currentPost.slides[slideIdx];
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');

        const width = 1080;
        let height = 1080;
        if (currentPost.format === PostFormat.STORY) height = 1920;
        if (currentPost.format === PostFormat.VERTICAL) height = 1350;

        canvas.width = width;
        canvas.height = height;

        const bgImg = new Image();
        bgImg.crossOrigin = "anonymous";
        bgImg.src = slide.imageUrl || '';
        bgImg.onload = () => {
          ctx.drawImage(bgImg, 0, 0, width, height);
          const gradient = ctx.createLinearGradient(0, height * 0.5, 0, height);
          gradient.addColorStop(0, 'rgba(0,0,0,0)');
          gradient.addColorStop(1, 'rgba(0,0,0,0.8)');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, width, height);

          if (currentPost.includeLogo && currentBrand.logoUrls.length > 0) {
            const logo = new Image();
            logo.crossOrigin = "anonymous";
            logo.src = currentBrand.logoUrls[0];
            logo.onload = () => {
              const logoSize = width * 0.12;
              ctx.globalCompositeOperation = 'destination-out';
              ctx.drawImage(logo, width - logoSize - 60, 60, logoSize, logoSize);
              ctx.globalCompositeOperation = 'source-over';
              ctx.drawImage(logo, width - logoSize - 60, 60, logoSize, logoSize);
              drawText();
            };
          } else {
            drawText();
          }

          function drawText() {
            ctx.fillStyle = 'white';
            ctx.font = 'bold 72px "Inter", sans-serif'; // Modernized for final output
            ctx.textAlign = currentPost.language === Language.HEBREW ? 'right' : 'left';
            const margin = 100;
            const textWidth = width - (margin * 2);
            const x = currentPost.language === Language.HEBREW ? width - margin : margin;
            const words = slide.imageText.split(' ');
            let line = '';
            let y = height - 180;
            const lineHeight = 90;
            const lines = [];
            for (let n = 0; n < words.length; n++) {
              let testLine = line + words[n] + ' ';
              let metrics = ctx.measureText(testLine);
              if (metrics.width > textWidth && n > 0) {
                lines.push(line);
                line = words[n] + ' ';
              } else {
                line = testLine;
              }
            }
            lines.push(line);
            for (let i = lines.length - 1; i >= 0; i--) {
              ctx.fillText(lines[i], x, y);
              y -= lineHeight;
            }
            resolve(canvas.toDataURL('image/jpeg', 0.95));
          }
        };
      });
    };

    for (let i = 0; i < currentPost.slides.length; i++) {
      const imgData = await composite(i);
      images.push(imgData);
    }
    setFinalImages(images);
    setRendering(false);
    setView('final');
  };

  const downloadImage = (dataUrl: string, name: string) => {
    const link = document.createElement('a');
    link.download = name;
    link.href = dataUrl;
    link.click();
  };

  useEffect(() => {
    if (view === 'editor' && currentPost) {
      generateMissingImages();
    }
  }, [view, currentPost]);

  const isRtl = currentPost?.language === Language.HEBREW;

  return (
    <div className="min-h-screen flex flex-col bg-mesh">
      {user && (
        <nav className="h-20 border-b border-neutral-100 bg-white/80 backdrop-blur-xl flex items-center justify-between px-10 sticky top-0 z-50">
          <div className="flex items-center gap-5 cursor-pointer group" onClick={() => setView('dashboard')}>
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 group-hover:rotate-3 shadow-lg shadow-black/10">
              <span className="text-white font-heading text-xl">P</span>
            </div>
            <h1 className="text-black font-heading tracking-tighter text-2xl">POST IA</h1>
          </div>
          <div className="flex gap-8 items-center">
            {currentBrand && (
              <div className="hidden lg:flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-neutral-900 animate-pulse"></div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                  Studio: {currentBrand.name}
                </span>
              </div>
            )}
            <div className="flex items-center gap-4 pl-8 border-l border-neutral-100">
               <div className="text-right hidden sm:block">
                  <p className="text-[11px] font-bold text-black uppercase tracking-tight">{user.name}</p>
                  <button onClick={() => { setUser(null); setView('auth'); }} className="text-[9px] text-neutral-400 hover:text-black font-bold uppercase tracking-widest transition-colors">Logout</button>
               </div>
               <div className="w-10 h-10 rounded-2xl overflow-hidden bg-neutral-50 border border-neutral-100 shadow-sm">
                  <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.name}&backgroundColor=0a0a0a&fontFamily=Inter&fontWeight=700`} alt="avatar" />
               </div>
            </div>
          </div>
        </nav>
      )}

      <main className="flex-1 px-6 py-10 md:px-12 md:py-16 overflow-auto">
        {view === 'auth' && <Auth onAuthComplete={handleAuthComplete} />}

        {view === 'onboarding' && <div className="max-w-4xl mx-auto"><BrandWizard onComplete={handleBrandCreated} /></div>}

        {view === 'dashboard' && (
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
               <div className="space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-[0.4em]">Design Hub</span>
                  <h2 className="text-6xl font-heading text-black tracking-tighter">Portfolio</h2>
               </div>
               <button 
                  onClick={() => setView('wizard')}
                  className="bg-black text-white px-8 py-4 rounded-2xl text-xs font-bold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-all shadow-2xl hover:-translate-y-1 active:scale-95"
                >
                  Create New Asset
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
              {posts.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => { setCurrentPost(p); setView('editor'); }}
                  className="group bg-white rounded-[2rem] overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_80px_rgba(0,0,0,0.08)] transition-all duration-500 cursor-pointer border border-neutral-50"
                >
                  <div className="aspect-square bg-neutral-50 overflow-hidden relative">
                    {p.slides[0]?.imageUrl ? (
                       <img src={p.slides[0].imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition duration-[1.5s] ease-out" />
                    ) : (
                       <div className="w-full h-full flex items-center justify-center bg-neutral-50 text-neutral-200">
                          <span className="text-[10px] uppercase font-bold tracking-widest">No Preview</span>
                       </div>
                    )}
                    <div className="absolute top-5 right-5 glass px-4 py-2 rounded-2xl text-[9px] uppercase font-black tracking-[0.2em] text-black shadow-sm">
                      {p.format}
                    </div>
                  </div>
                  <div className="p-8 space-y-4">
                    <h3 className="font-serif italic text-xl text-black line-clamp-1">{p.mainMessage}</h3>
                    <div className="flex items-center justify-between pt-4 border-t border-neutral-50">
                      <p className="text-[9px] text-neutral-400 uppercase tracking-widest font-black">{p.language}</p>
                      <div className="flex -space-x-3">
                        {p.slides.slice(0, 3).map((_, i) => (
                          <div key={i} className="w-6 h-6 rounded-full bg-neutral-900 border-2 border-white ring-1 ring-black/5 shadow-sm"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {posts.length === 0 && (
                <div 
                  onClick={() => setView('wizard')}
                  className="col-span-full h-80 border-2 border-dashed border-neutral-200 rounded-[3rem] flex flex-col items-center justify-center p-12 hover:bg-white hover:border-black transition-all duration-500 cursor-pointer group bg-neutral-50/50"
                >
                  <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                    <span className="text-black text-4xl font-heading">+</span>
                  </div>
                  <h4 className="text-xl font-serif italic text-neutral-400 mb-1">Empty Atelier</h4>
                  <p className="text-[10px] text-neutral-300 font-black uppercase tracking-[0.4em]">Start your design narrative</p>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'wizard' && currentBrand && (
          <div className="max-w-4xl mx-auto">
            <PostWizard brand={currentBrand} onComplete={handlePostCreated} />
          </div>
        )}

        {view === 'editor' && currentPost && (
          <div className="max-w-screen-2xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-8 space-y-10">
               <div className="bg-white p-12 lg:p-20 rounded-[3.5rem] shadow-[0_40px_120px_rgba(0,0,0,0.06)] border border-neutral-50 flex items-center justify-center min-h-[700px]">
                  <PreviewCanvas post={currentPost} slideIndex={activeSlide} brand={currentBrand || undefined} />
               </div>
               
               <div className="flex gap-6 overflow-x-auto pb-6 px-4 no-scrollbar">
                  {currentPost.slides.map((s, idx) => (
                    <button 
                      key={s.id}
                      onClick={() => setActiveSlide(idx)}
                      className={`flex-shrink-0 w-28 h-28 rounded-3xl overflow-hidden border-[3px] transition-all duration-500 ${activeSlide === idx ? 'border-black scale-110 shadow-2xl' : 'border-transparent opacity-40 hover:opacity-100 hover:scale-105'}`}
                    >
                      <img src={s.imageUrl || 'https://picsum.photos/400/400?grayscale'} className="w-full h-full object-cover" />
                    </button>
                  ))}
               </div>
            </div>

            <div className="lg:col-span-4 space-y-8">
               <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-neutral-50 space-y-10">
                 <div>
                   <span className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.4em] block mb-6">Asset controls</span>
                   <h3 className="text-3xl font-heading text-black tracking-tighter mb-8">Narrative</h3>
                 </div>
                 
                 <div className="space-y-8">
                    <div className="group">
                      <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest block mb-3 pl-1">Overlay Text (Slide {activeSlide + 1})</label>
                      <textarea 
                        className="w-full p-6 text-sm bg-neutral-50 border border-neutral-50 rounded-2xl focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 outline-none transition-all duration-500 font-serif italic text-neutral-700"
                        rows={3}
                        dir={isRtl ? 'rtl' : 'ltr'}
                        value={currentPost.slides[activeSlide]?.imageText || ''}
                        onChange={e => handleUpdateSlideText(e.target.value)}
                        placeholder="..."
                      />
                    </div>

                    <div className="group">
                      <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest block mb-3 pl-1">Caption Strategy</label>
                      <textarea 
                        className="w-full p-6 text-sm bg-neutral-50 border border-neutral-50 rounded-2xl focus:bg-white focus:border-black/10 focus:ring-4 focus:ring-black/5 outline-none transition-all duration-500 text-neutral-600 leading-relaxed"
                        rows={6}
                        dir={isRtl ? 'rtl' : 'ltr'}
                        value={currentPost.caption}
                        onChange={e => setCurrentPost({...currentPost, caption: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest block mb-4 pl-1">Index Tags</label>
                      <div className="flex flex-wrap gap-2">
                        {currentPost.hashtags[0]?.map(h => (
                          <span key={h} className="text-[9px] font-bold bg-neutral-900 text-white px-3 py-1.5 rounded-full tracking-wider">#{h}</span>
                        ))}
                      </div>
                    </div>
                 </div>
               </div>

               <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-neutral-50">
                 <h3 className="text-lg font-heading text-black tracking-tighter mb-6">Atmosphere</h3>
                 <div className="space-y-5">
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="e.g. Grainy film, sunset shadows..."
                        className="w-full p-5 pr-20 text-xs bg-neutral-50 border border-neutral-50 rounded-2xl outline-none focus:bg-white focus:border-black/10 transition-all font-medium"
                        value={editPrompt}
                        onChange={e => setEditPrompt(e.target.value)}
                      />
                      <button 
                        onClick={handleEditImage}
                        disabled={isEditing || !editPrompt}
                        className="absolute right-2 top-2 bottom-2 bg-black text-white px-5 rounded-xl text-[9px] font-black uppercase tracking-widest disabled:opacity-20 hover:bg-neutral-800 transition-colors"
                      >
                        {isEditing ? '...' : 'Apply'}
                      </button>
                    </div>
                 </div>
               </div>

               <button 
                 onClick={renderFinalImages}
                 disabled={rendering}
                 className="w-full py-6 bg-black text-white rounded-[2.5rem] font-black uppercase tracking-[0.3em] text-[10px] hover:bg-neutral-900 transition-all shadow-2xl hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-4"
               >
                 {rendering ? (
                   <>
                     <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                     Finalizing Assets...
                   </>
                 ) : 'Approve & Bake Post'}
               </button>
            </div>
          </div>
        )}

        {view === 'final' && currentPost && (
          <div className="max-w-6xl mx-auto space-y-20 pb-32">
             <div className="text-center space-y-4">
                <span className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.5em]">Exporting Portfolio</span>
                <h2 className="text-7xl font-heading text-black tracking-tighter">Master Copies</h2>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                {finalImages.map((img, idx) => (
                  <div key={idx} className="bg-white p-8 rounded-[3rem] shadow-[0_30px_90px_rgba(0,0,0,0.08)] border border-neutral-50 group relative hover:rotate-1 transition-transform duration-700">
                    <img src={img} className="w-full h-auto rounded-3xl shadow-inner border border-neutral-100" alt={`Final Slide ${idx + 1}`} />
                    <div className="mt-10 flex justify-between items-center px-2">
                       <span className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-300">Plate {idx + 1} // {finalImages.length}</span>
                       <button 
                         onClick={() => downloadImage(img, `POSTIA_${currentPost.fileName}_${idx+1}.jpg`)}
                         className="bg-black text-white px-6 py-3 rounded-full font-black text-[9px] uppercase tracking-[0.2em] hover:bg-neutral-800 transition-all flex items-center gap-3 shadow-xl hover:-translate-y-1"
                       >
                         Download JPG
                         <span className="text-xs">↓</span>
                       </button>
                    </div>
                  </div>
                ))}
             </div>

             <div className="bg-black p-24 rounded-[4rem] shadow-3xl flex flex-col items-center gap-10 text-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-tr from-black via-neutral-900 to-neutral-800 opacity-50"></div>
                <div className="max-w-2xl relative z-10 space-y-6">
                   <h3 className="text-5xl font-heading text-white tracking-tighter">Asset Generation Complete</h3>
                   <p className="text-neutral-400 text-lg font-serif italic leading-relaxed opacity-80">Your architectural storytelling has been rendered with brand-coherent lighting, high-contrast typography, and premium aesthetics.</p>
                </div>
                <div className="flex gap-6 relative z-10">
                  <button 
                    onClick={() => setView('editor')}
                    className="px-10 py-4 border border-neutral-800 rounded-2xl text-neutral-500 font-black uppercase tracking-[0.2em] text-[9px] hover:bg-white/5 hover:text-white transition-all"
                  >
                    Adjust Plates
                  </button>
                  <button 
                    onClick={() => setView('dashboard')}
                    className="px-12 py-4 bg-white text-black rounded-2xl font-black uppercase tracking-[0.2em] text-[9px] hover:bg-neutral-200 transition-all shadow-2xl hover:-translate-y-1 active:scale-95"
                  >
                    Atelier Dashboard
                  </button>
                </div>
             </div>
          </div>
        )}
      </main>

      <footer className="h-16 border-t border-neutral-50 bg-white flex items-center justify-between px-10 text-[9px] text-neutral-300 uppercase tracking-[0.4em] font-black">
        <span>POST IA &bull; 2025 Edition</span>
        <span className="hidden md:block">Premium Content Architecture for Elite Brands</span>
      </footer>
    </div>
  );
};

export default App;
