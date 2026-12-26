import { useRef, useState, type ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await authFetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || 'Upload failed.');
        return;
      }
      if (typeof body.url === 'string') {
        onChange(body.url);
      }
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#1C1E21]">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/api/media/... or https://..."
          className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-md focus:outline-none focus:border-[#EA580C]"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#1C1E21] bg-[#F4F5F6] hover:bg-[#E5E7EB] border border-[#E5E7EB] rounded-md transition-colors whitespace-nowrap"
        >
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading...' : 'Upload Image'}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear image"
            className="p-2 text-[#5E6670] hover:text-red-700 border border-[#E5E7EB] rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-700">{error}</p>}
      {value && (
        <div className="mt-2 w-40 h-24 rounded-md overflow-hidden border border-[#E5E7EB] bg-[#F4F5F6]">
          <img
            src={value}
            alt="Selected preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
