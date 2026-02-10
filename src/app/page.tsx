'use client';

import { useState, useRef, useCallback } from 'react';
import { STYLES, Style } from '@/lib/types';

type View = 'form' | 'result';

export default function Home() {
  const [view, setView] = useState<View>('form');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [style, setStyle] = useState<Style>('corporate');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string>('');
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    const valid = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!valid.includes(f.type)) {
      setError('Please upload a PNG, JPG, or WebP image.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.');
      return;
    }
    setError('');
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }, [preview]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const removeFile = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setStatus('Uploading image...');

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('style', style);

      setStatus('Generating your portrait...');

      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Generation failed');
      }

      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);
      setGeneratedImage(imageUrl);
      setView('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `ai-photo-${style}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleNewPhoto = () => {
    if (generatedImage) URL.revokeObjectURL(generatedImage);
    setGeneratedImage('');
    setView('form');
    setError('');
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-12">
      {/* Animated gradient blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-600/20 blur-[120px] animate-float" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-blue-600/20 blur-[120px] animate-float-reverse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-purple-600/15 blur-[100px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] rounded-full bg-teal-500/15 blur-[110px] animate-float" />
      </div>

      <div className="w-full max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent">
            AI Photo Booth
          </h1>
          <p className="text-sm uppercase tracking-widest text-white/50 mt-2">
            Generate Professional AI Portraits
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-[#0f0f0f] border border-neutral-800 rounded-2xl p-6 md:p-8 shadow-2xl">
          {view === 'form' ? (
            <div className="space-y-6">
              {/* Step 1: Upload */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-semibold mb-3">
                  1. Upload Your Photo
                </label>

                {!preview ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setDragOver(false); }}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`
                      relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer
                      transition-all duration-200
                      ${dragOver
                        ? 'border-indigo-400 bg-indigo-400/10'
                        : 'border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800/30'
                      }
                    `}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFile(f);
                      }}
                      className="hidden"
                    />
                    <svg className="w-10 h-10 text-neutral-500 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                    </svg>
                    <p className="text-sm text-neutral-400">
                      <span className="text-indigo-400 font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-neutral-600 mt-1">PNG, JPG, or WebP (max 10MB)</p>
                  </div>
                ) : (
                  <div className="relative group flex justify-center">
                    <div className="relative aspect-square w-[200px] rounded-xl overflow-hidden border border-neutral-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        onClick={removeFile}
                        className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-black/70 text-neutral-300 hover:text-white hover:bg-red-600/80 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Style */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-neutral-400 font-semibold mb-3">
                  2. Select Style
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {STYLES.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setStyle(s.id)}
                      className={`
                        rounded-xl px-4 py-3 text-center transition-all duration-200
                        ${style === s.id
                          ? 'border-2 border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/20'
                          : 'border-2 border-neutral-800 hover:border-neutral-700 bg-neutral-900/50'
                        }
                      `}
                    >
                      <span className={`block text-sm font-semibold ${style === s.id ? 'text-indigo-300' : 'text-neutral-300'}`}>
                        {s.label}
                      </span>
                      <span className="block text-xs text-neutral-500 mt-0.5">
                        {s.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="px-4 py-3 bg-red-900/30 border border-red-800/50 rounded-xl">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={!file || loading}
                className={`
                  w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-300
                  shadow-[0_0_20px_rgba(255,255,255,0.05)]
                  ${file && !loading
                    ? 'bg-white text-black hover:bg-neutral-200 hover:scale-[1.01] active:scale-[0.99]'
                    : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                  }
                `}
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2 justify-center">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    {status || 'Processing...'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 justify-center">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
                    </svg>
                    Generate Photo
                  </span>
                )}
              </button>

              {loading && (
                <p className="text-xs text-neutral-500 text-center">
                  This may take up to 30 seconds
                </p>
              )}
            </div>
          ) : (
            /* Result View */
            <div className="space-y-6">
              <div className="aspect-square max-w-md mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-neutral-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={generatedImage}
                  alt="Generated portrait"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleNewPhoto}
                  className="flex-1 py-3 rounded-xl font-semibold text-sm bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition-all duration-200"
                >
                  <span className="inline-flex items-center gap-2 justify-center w-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                    </svg>
                    New Photo
                  </span>
                </button>
                <button
                  onClick={handleDownload}
                  className="flex-1 py-3 rounded-xl font-bold text-sm bg-white text-black hover:bg-neutral-200 transition-all duration-200 shadow-lg"
                >
                  <span className="inline-flex items-center gap-2 justify-center w-full">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-neutral-600 mt-6">
          Powered by HuggingFace FLUX.1-Kontext
        </p>
      </div>
    </div>
  );
}
