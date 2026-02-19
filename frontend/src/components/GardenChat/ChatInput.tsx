import { useRef, useState, useCallback } from 'react';
import type { PendingImage } from '../../types';

interface ChatInputProps {
  onSend: (text: string) => void;
  onAddImage: (image: PendingImage) => void;
  onRemoveImage: (index: number) => void;
  pendingImages: PendingImage[];
  isStreaming: boolean;
}

export default function ChatInput({
  onSend,
  onAddImage,
  onRemoveImage,
  pendingImages,
  isStreaming,
}: ChatInputProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if ((!trimmed && pendingImages.length === 0) || isStreaming) return;
    onSend(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }, [text, pendingImages, isStreaming, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    // Auto-grow
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        const base64 = dataUrl.split(',')[1];
        onAddImage({ dataUrl, base64, mimeType: file.type, name: file.name });
      };
      reader.readAsDataURL(file);
    });
    // Reset input
    e.target.value = '';
  };

  const canSend = (text.trim().length > 0 || pendingImages.length > 0) && !isStreaming;

  return (
    <div className="border-t border-gray-100 bg-white px-3 pt-2 pb-3">
      {/* Pending image thumbnails */}
      {pendingImages.length > 0 && (
        <div className="flex gap-2 mb-2 flex-wrap">
          {pendingImages.map((img, i) => (
            <div key={i} className="relative">
              <img
                src={img.dataUrl}
                alt={img.name}
                className="w-14 h-14 object-cover rounded-lg shadow"
              />
              <button
                onClick={() => onRemoveImage(i)}
                className="absolute -top-1 -right-1 bg-gray-800 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs leading-none hover:bg-gray-900"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* Image attach button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isStreaming}
          className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 flex items-center justify-center transition-colors text-xl"
          title="Attach photo"
        >
          📷
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Text input */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={isStreaming ? 'Sprout is thinking...' : 'Ask about your garden...'}
          disabled={isStreaming}
          rows={1}
          className="flex-1 resize-none rounded-2xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-garden-400 disabled:bg-gray-50 max-h-[120px] leading-relaxed"
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          className={`
            flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-colors
            ${canSend
              ? 'bg-garden-600 hover:bg-garden-700 text-white shadow-md'
              : 'bg-gray-100 text-gray-300 cursor-not-allowed'
            }
          `}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
      <p className="text-xs text-gray-400 text-center mt-1.5">
        Shift+Enter for new line · Enter to send
      </p>
    </div>
  );
}
