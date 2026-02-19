import { useRef, useState, useCallback } from 'react';

interface ImageUploaderProps {
  onImageSelected: (dataUrl: string, base64: string, mimeType: string) => void;
  imageDataUrl: string | null;
  onAnalyze: (additionalDetails?: string) => void;
  isLoading: boolean;
  onReset: () => void;
}

export default function ImageUploader({
  onImageSelected,
  imageDataUrl,
  onAnalyze,
  isLoading,
  onReset,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [additionalDetails, setAdditionalDetails] = useState('');

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const base64 = dataUrl.split(',')[1];
        onImageSelected(dataUrl, base64, file.type);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelected]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleAnalyzeClick = () => {
    onAnalyze(additionalDetails || undefined);
  };

  if (imageDataUrl) {
    return (
      <div className="p-4 space-y-4">
        {/* Image preview */}
        <div className="relative rounded-2xl overflow-hidden shadow-lg">
          <img
            src={imageDataUrl}
            alt="Garden preview"
            className="w-full object-cover max-h-72"
          />
          {!isLoading && (
            <button
              onClick={onReset}
              className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg leading-none hover:bg-black/70 transition-colors"
            >
              ×
            </button>
          )}
        </div>

        {/* Additional context field */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Add context (optional)
          </label>
          <textarea
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
            placeholder="e.g. Zone 7b, full sun gets about 6hrs/day, sandy soil, I want to grow tomatoes and herbs..."
            className="w-full rounded-xl border border-gray-200 p-3 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-garden-400"
            disabled={isLoading}
          />
        </div>

        <button
          onClick={() => handleAnalyzeClick()}
          disabled={isLoading}
          className="w-full bg-garden-600 hover:bg-garden-700 disabled:bg-garden-300 text-white font-semibold py-4 rounded-xl text-base transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyzing your garden...
            </>
          ) : (
            <>🔍 Analyze My Garden</>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div
        className={`
          border-2 border-dashed rounded-2xl p-8 text-center transition-colors
          ${isDragging ? 'border-garden-500 bg-garden-50' : 'border-gray-300 bg-white'}
        `}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="text-6xl mb-4">📸</div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Take or Upload a Photo
        </h3>
        <p className="text-gray-500 text-sm mb-6 leading-relaxed">
          Snap a photo of your garden bed, backyard, or any outdoor space you want to grow crops in. Our AI will analyze it and create a personalized planting plan.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.setAttribute('capture', 'environment'); fileInputRef.current?.click(); }}
            className="flex items-center justify-center gap-2 bg-garden-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-garden-700 transition-colors"
          >
            📷 Take Photo
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.removeAttribute('capture'); fileInputRef.current?.click(); }}
            className="flex items-center justify-center gap-2 bg-white border-2 border-garden-600 text-garden-700 px-6 py-3 rounded-xl font-medium hover:bg-garden-50 transition-colors"
          >
            🖼️ Upload Image
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Tips */}
      <div className="mt-4 bg-garden-50 rounded-xl p-4">
        <p className="text-sm font-medium text-garden-800 mb-2">📍 Tips for best results:</p>
        <ul className="text-sm text-garden-700 space-y-1">
          <li>• Include the full area you want to plant</li>
          <li>• Show nearby trees or structures that might cast shade</li>
          <li>• Take the photo during daylight for accurate analysis</li>
        </ul>
      </div>
    </div>
  );
}
