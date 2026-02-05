
import React, { useState } from 'react';
import { Language, PostFormat, BrandKit, InstagramPost, FileData } from '../types';
import { generatePostContent, generatePostImage } from '../services/geminiService';

interface Props {
  brand: BrandKit;
  onComplete: (post: InstagramPost) => void;
}

const SUPPORTED_DOC_TYPES = ['application/pdf', 'text/plain', 'image/png', 'image/jpeg', 'image/webp'];
const SUPPORTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const PostWizard: React.FC<Props> = ({ brand, onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [sourceDocs, setSourceDocs] = useState<FileData[]>([]);
  const [refImages, setRefImages] = useState<FileData[]>([]);
  const [config, setConfig] = useState({
    language: Language.ITALIAN,
    format: PostFormat.SQUARE,
    purpose: 'awareness',
    message: '',
    numSlides: 1,
    includeLogo: true,
    customImagePrompt: ''
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'docs' | 'refs') => {
    const files = e.target.files;
    if (!files) return;
    const allowedTypes = type === 'docs' ? SUPPORTED_DOC_TYPES : SUPPORTED_IMAGE_TYPES;
    Array.from(files).forEach((file: File) => {
      if (!allowedTypes.includes(file.type)) {
        alert(`Unsupported file type: ${file.name}. Please use PDF, TXT or Images.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const fileData: FileData = {
          data: reader.result as string,
          mimeType: file.type,
          name: file.name
        };
        if (type === 'docs') setSourceDocs(prev => [...prev, fileData]);
        else setRefImages(prev => [...prev, fileData]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const content = await generatePostContent(brand, config.language, config.format, config.purpose, config.message, config.format === PostFormat.CAROUSEL ? config.numSlides : 1, sourceDocs);
      const firstImage = await generatePostImage(brand, content.slidesText[0], config.format, refImages, config.customImagePrompt);
      const post: InstagramPost = {
        id: Math.random().toString(36).substr(2, 9),
        brandId: brand.id,
        language: config.language,
        format: config.format,
        purpose: config.purpose,
        mainMessage: config.message,
        includeLogo: config.includeLogo,
        caption: content.caption,
        hashtags: content.hashtags,
        altText: content.altText,
        fileName: content.fileName,
        slides: content.slidesText.map((text: string, i: number) => ({
          id: i.toString(),
          imageText: text,
          imageUrl: i === 0 ? firstImage : undefined,
          layoutType: 'center'
        }))
      };
      onComplete(post);
    } catch (err: any) {
      console.error(err);
      alert(`Asset Generation Error: ${err?.message || "Error"}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-16 rounded-[4rem] shadow-[0_40px_120px_rgba(0,0,0,0.06)] border border-neutral-50 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-black"></div>
      
      <div className="mb-16 space-y-2">
        <span className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.6em]">New Project Session</span>
        <h2 className="text-5xl font-heading text-black tracking-tighter">Content Blueprint</h2>
        <div className="flex gap-2 pt-4">
          {[1, 2].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-700 ${step >= s ? 'bg-black' : 'bg-neutral-100'}`}></div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest pl-1">Storytelling Language</label>
              <select 
                className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-3xl focus:bg-white focus:border-black/10 outline-none transition-all duration-500 font-bold text-neutral-800"
                value={config.language}
                onChange={e => setConfig({...config, language: e.target.value as Language})}
              >
                <option value={Language.ITALIAN}>Italiano (LTR)</option>
                <option value={Language.ENGLISH}>English (LTR)</option>
                <option value={Language.HEBREW}>Hebrew (עברית - RTL)</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest pl-1">Aspect Ratio / Format</label>
              <select 
                className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-3xl focus:bg-white focus:border-black/10 outline-none transition-all duration-500 font-bold text-neutral-800"
                value={config.format}
                onChange={e => setConfig({...config, format: e.target.value as PostFormat})}
              >
                <option value={PostFormat.SQUARE}>Square (1:1)</option>
                <option value={PostFormat.STORY}>Story (9:16)</option>
                <option value={PostFormat.VERTICAL}>Vertical (4:5)</option>
                <option value={PostFormat.CAROUSEL}>Carousel Multi-Plate</option>
              </select>
            </div>
          </div>

          {config.format === PostFormat.CAROUSEL && (
             <div className="space-y-3">
               <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest pl-1">Plate Count</label>
               <input 
                 type="number" min="2" max="10"
                 className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-3xl focus:bg-white focus:border-black/10 outline-none transition-all duration-500 font-bold"
                 value={config.numSlides}
                 onChange={e => setConfig({...config, numSlides: parseInt(e.target.value)})}
               />
             </div>
          )}
          
          <div className="space-y-4">
            <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest pl-1">Architectural References & Specs (PDF/Images)</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {sourceDocs.map((d, i) => (
                <div key={i} className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 flex flex-col justify-between group overflow-hidden relative min-h-[100px]">
                  <span className="text-[10px] font-bold text-black break-words truncate pr-4">{d.name}</span>
                  <span className="text-[8px] uppercase tracking-widest text-neutral-400 font-black">Data Loaded</span>
                  <button onClick={() => setSourceDocs(sourceDocs.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 text-neutral-300 hover:text-black font-bold">✕</button>
                </div>
              ))}
              <label className="min-h-[100px] border-2 border-dashed border-neutral-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-neutral-50 hover:border-black transition-all duration-500 group">
                <span className="text-neutral-300 text-2xl group-hover:scale-110 transition-transform">+</span>
                <span className="text-[8px] font-black uppercase tracking-widest mt-2 text-neutral-400">Add Project File</span>
                <input type="file" multiple accept=".pdf,.txt,image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'docs')} />
              </label>
            </div>
          </div>

          <button onClick={() => setStep(2)} className="w-full bg-black text-white py-6 rounded-3xl font-black uppercase tracking-[0.3em] text-[10px] hover:bg-neutral-800 transition-all shadow-2xl hover:-translate-y-1 active:scale-95">Set Briefing</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-12">
          <div className="space-y-8">
            <div className="group">
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-4 pl-1">Narrative Briefing</label>
              <textarea 
                rows={4}
                className="w-full p-8 bg-neutral-50 border border-neutral-50 rounded-[2.5rem] focus:bg-white focus:border-black/10 outline-none transition-all duration-500 font-serif italic text-xl leading-relaxed text-neutral-700"
                placeholder="What is the story of this asset?"
                value={config.message}
                onChange={e => setConfig({...config, message: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest block pl-1">Visual Samples (Inspiration)</label>
                <div className="flex flex-wrap gap-4">
                  {refImages.map((img, i) => (
                    <img key={i} src={img.data} className="w-16 h-16 object-cover rounded-2xl shadow-sm border border-neutral-50" />
                  ))}
                  <label className="w-16 h-16 border-2 border-dashed border-neutral-200 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-neutral-50 transition-all group">
                    <span className="text-neutral-300 text-xl group-hover:scale-110 transition-transform">+</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'refs')} />
                  </label>
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest block pl-1">Manual Prompt Override</label>
                <input 
                  type="text"
                  placeholder="e.g. brutalist forms with organic shadows..."
                  className="w-full p-5 text-xs bg-neutral-50 border border-neutral-50 rounded-2xl outline-none focus:bg-white focus:border-black/10 transition-all font-medium"
                  value={config.customImagePrompt}
                  onChange={e => setConfig({...config, customImagePrompt: e.target.value})}
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4 bg-neutral-50 p-6 rounded-3xl">
              <input 
                type="checkbox" id="includeLogo" 
                className="w-5 h-5 accent-black rounded-lg cursor-pointer"
                checked={config.includeLogo}
                onChange={e => setConfig({...config, includeLogo: e.target.checked})}
              />
              <label htmlFor="includeLogo" className="text-xs font-black uppercase tracking-[0.2em] text-neutral-600 cursor-pointer">Imprint Brand Identifier</label>
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={() => setStep(1)} className="flex-1 bg-neutral-50 text-neutral-400 py-6 rounded-3xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-neutral-100 transition-all">Back</button>
            <button 
              onClick={handleGenerate} 
              disabled={loading}
              className={`flex-2 bg-black text-white py-6 rounded-3xl font-black uppercase tracking-[0.3em] text-[10px] px-12 transition-all shadow-2xl hover:-translate-y-1 active:scale-95 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-neutral-900'}`}
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  Architecting...
                </div>
              ) : 'Generate Plates'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostWizard;
