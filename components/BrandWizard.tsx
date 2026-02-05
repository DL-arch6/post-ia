
import React, { useState } from 'react';
import { BrandKit } from '../types';

interface Props {
  onComplete: (brand: BrandKit) => void;
}

const BrandWizard: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [logoFiles, setLogoFiles] = useState<string[]>([]);
  const [formData, setFormData] = useState<Partial<BrandKit>>({
    name: '',
    sector: '',
    description: '',
    mood: 'architectural premium warm',
    primaryColor: '#0a0a0a',
    secondaryColor: '#f5f5f5',
    keywords: [],
    elementsToAvoid: ['people', 'neon', 'clutter'],
    logoUrls: []
  });

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => s - 1);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoFiles(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeLogo = (index: number) => {
    setLogoFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    onComplete({
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
      logoUrls: logoFiles
    } as BrandKit);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-16 rounded-[4rem] shadow-[0_40px_120px_rgba(0,0,0,0.06)] border border-neutral-50 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neutral-50 via-black to-neutral-50"></div>
      
      <div className="mb-16 space-y-2">
        <span className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.6em]">Protocol Initialization</span>
        <h2 className="text-5xl font-heading text-black tracking-tighter">Brand Onboarding</h2>
        <div className="flex gap-2 pt-4">
          {[1, 2, 3].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all duration-700 ${step >= s ? 'bg-black' : 'bg-neutral-100'}`}></div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-8">
          <div className="space-y-6">
            <div className="group">
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-3 pl-1">Studio / Brand Name</label>
              <input 
                type="text" 
                className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-3xl focus:bg-white focus:border-black/10 outline-none transition-all duration-500 font-heading text-xl tracking-tight"
                placeholder="e.g. Materia Noir"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="group">
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-3 pl-1">Operational Sector</label>
              <input 
                type="text" 
                className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-3xl focus:bg-white focus:border-black/10 outline-none transition-all duration-500 font-medium"
                placeholder="e.g. Luxury Residential Design"
                value={formData.sector}
                onChange={e => setFormData({...formData, sector: e.target.value})}
              />
            </div>
            <div className="group">
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-3 pl-1">Vision Statement</label>
              <textarea 
                rows={4}
                className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-3xl focus:bg-white focus:border-black/10 outline-none transition-all duration-500 font-serif italic text-lg leading-relaxed text-neutral-600"
                placeholder="Describe your architectural ethos..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </div>
          <button onClick={next} className="w-full bg-black text-white py-6 rounded-3xl font-black uppercase tracking-[0.3em] text-[10px] hover:bg-neutral-800 transition-all shadow-2xl hover:-translate-y-1 active:scale-95">Proceed</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8">
          <div className="space-y-8">
            <div>
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-4 pl-1">Identity Marks (Logos)</label>
              <div className="flex flex-wrap gap-4">
                {logoFiles.map((url, i) => (
                  <div key={i} className="relative w-24 h-24 bg-neutral-50 border border-neutral-100 rounded-2xl p-4 group overflow-hidden">
                    <img src={url} className="w-full h-full object-contain brightness-0" />
                    <button 
                      onClick={() => removeLogo(i)}
                      className="absolute inset-0 bg-black/80 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300"
                    >Remove</button>
                  </div>
                ))}
                <label className="w-24 h-24 border-2 border-dashed border-neutral-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-neutral-50 hover:border-black transition-all duration-500 group">
                  <span className="text-neutral-300 text-3xl group-hover:scale-110 transition-transform">+</span>
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handleLogoUpload} />
                </label>
              </div>
            </div>
            
            <div className="group">
              <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-3 pl-1">Atmospheric Mood</label>
              <select 
                className="w-full p-6 bg-neutral-50 border border-neutral-50 rounded-3xl outline-none focus:bg-white focus:border-black/10 transition-all duration-500 font-bold text-neutral-800"
                value={formData.mood}
                onChange={e => setFormData({...formData, mood: e.target.value})}
              >
                <option value="architectural premium warm">Architectural Premium Warm</option>
                <option value="minimalist industrial cold">Minimalist Industrial Cold</option>
                <option value="mediterranean rustic">Mediterranean Organic</option>
                <option value="brutalist concrete noir">Brutalist Concrete Noir</option>
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-3 pl-1">Primary Tone</label>
                <div className="flex items-center gap-4 bg-neutral-50 p-4 rounded-3xl border border-neutral-50">
                  <input 
                    type="color" 
                    className="w-12 h-12 rounded-xl cursor-pointer bg-transparent border-none"
                    value={formData.primaryColor}
                    onChange={e => setFormData({...formData, primaryColor: e.target.value})}
                  />
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">{formData.primaryColor}</span>
                </div>
              </div>
              <div>
                <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-3 pl-1">Secondary Tone</label>
                <div className="flex items-center gap-4 bg-neutral-50 p-4 rounded-3xl border border-neutral-50">
                  <input 
                    type="color" 
                    className="w-12 h-12 rounded-xl cursor-pointer bg-transparent border-none"
                    value={formData.secondaryColor}
                    onChange={e => setFormData({...formData, secondaryColor: e.target.value})}
                  />
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">{formData.secondaryColor}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={back} className="flex-1 bg-neutral-50 text-neutral-400 py-6 rounded-3xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-neutral-100 transition-all">Back</button>
            <button onClick={next} className="flex-2 bg-black text-white py-6 rounded-3xl font-black uppercase tracking-[0.3em] text-[10px] hover:bg-neutral-800 transition-all shadow-2xl px-12">Continue</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-12">
          <div className="p-10 bg-neutral-950 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-neutral-900 via-black to-neutral-800 opacity-50 group-hover:scale-110 transition-transform duration-[2s]"></div>
            <div className="relative z-10 space-y-6">
              <span className="text-[9px] font-black text-neutral-500 uppercase tracking-[0.4em]">Brand Dossier</span>
              <h4 className="text-4xl font-heading text-white tracking-tighter leading-none">{formData.name}</h4>
              <p className="text-neutral-400 font-serif italic text-lg opacity-80 leading-relaxed">{formData.description?.substring(0, 160)}...</p>
              <div className="pt-6 flex gap-3">
                 {logoFiles.map((l, i) => <img key={i} src={l} className="h-10 w-10 object-contain brightness-0 invert opacity-60" />)}
                 <div className="flex items-center gap-2 ml-auto">
                    <div className="w-4 h-4 rounded-full border border-white/20" style={{backgroundColor: formData.primaryColor}}></div>
                    <div className="w-4 h-4 rounded-full border border-white/20" style={{backgroundColor: formData.secondaryColor}}></div>
                 </div>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={back} className="flex-1 bg-neutral-50 text-neutral-400 py-6 rounded-3xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-neutral-100 transition-all">Back</button>
            <button onClick={handleSubmit} className="flex-2 bg-black text-white py-6 rounded-3xl font-black uppercase tracking-[0.3em] text-[10px] hover:bg-neutral-800 transition-all shadow-2xl px-12">Bake Brand Kit</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandWizard;
