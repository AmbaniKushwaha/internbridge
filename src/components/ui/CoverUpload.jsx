import React, { useState, useRef, useEffect } from 'react';
import { Image as ImageIcon, Upload, Trash2, Loader2, AlertCircle, Camera } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CoverUpload = ({
  currentCover = '',
  onCoverChange,
  label = 'Cover / Banner Photo',
  helperText = 'Recommended wide banner (e.g. 1200x360). JPG, PNG, WEBP, or GIF up to 5MB.',
}) => {
  const { uploadCoverImage, removeCoverImage, addToast } = useApp();
  const [localPreview, setLocalPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (currentCover && currentCover !== localPreview) {
      setLocalPreview('');
    }
  }, [currentCover]);

  const activeCover = localPreview || currentCover;

  const handleFileProcess = async (file) => {
    if (!file) return;
    setUploadError('');

    if (!file.type.startsWith('image/')) {
      const msg = 'Please select an image file (PNG, JPG, WEBP, GIF).';
      setUploadError(msg);
      addToast('Invalid file format', msg, 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      const msg = 'Cover photo must be under 5MB.';
      setUploadError(msg);
      addToast('File too large', msg, 'error');
      return;
    }

    const previewBlob = URL.createObjectURL(file);
    setLocalPreview(previewBlob);

    try {
      setIsUploading(true);
      const serverUrl = await uploadCoverImage(file);
      if (serverUrl && onCoverChange) {
        onCoverChange(serverUrl);
      }
      setLocalPreview('');
    } catch (err) {
      const msg = err?.message || 'Failed to upload cover photo to ImageKit.';
      setUploadError(msg);
      setLocalPreview('');
    } finally {
      URL.revokeObjectURL(previewBlob);
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = async () => {
    setUploadError('');
    setLocalPreview('');
    try {
      setIsUploading(true);
      await removeCoverImage();
      if (onCoverChange) {
        onCoverChange('');
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setUploadError(err?.message || 'Unable to remove cover photo.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
          {label}
        </label>
        <p className="text-[11px] text-slate-500 mt-0.5">{helperText}</p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFileProcess(file);
        }}
        className={`rounded-2xl border-2 overflow-hidden transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/40'
            : 'border-slate-200/90 bg-slate-50/40 hover:bg-slate-50/70'
        }`}
      >
        {/* Banner Preview */}
        <div className="relative h-28 sm:h-36 w-full bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] overflow-hidden group">
          {activeCover ? (
            <img
              src={activeCover}
              alt="Profile cover preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/85 gap-1">
              <ImageIcon className="w-6 h-6 opacity-80" />
              <span className="text-[11px] font-semibold">Default Gradient Banner</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            aria-label="Change cover photo"
            className="absolute inset-0 bg-slate-950/40 text-white flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-[1px] text-xs font-bold"
          >
            <Camera className="w-4 h-4" />
            <span>{activeCover ? 'Replace Cover Photo' : 'Upload Cover Photo'}</span>
          </button>

          {isUploading && (
            <div className="absolute inset-0 bg-indigo-950/60 text-white flex items-center justify-center gap-2 backdrop-blur-xs text-xs font-semibold">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Uploading to ImageKit...</span>
            </div>
          )}
        </div>

        {/* Action Strip */}
        <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            Drag and drop a banner image above or click to upload/replace.
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileProcess(file);
              }}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>{activeCover ? 'Replace Cover' : 'Upload Cover'}</span>
                </>
              )}
            </button>

            {activeCover && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={isUploading}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 text-xs font-semibold rounded-xl border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        {uploadError && (
          <div className="mx-4 mb-4 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>
    </div>
  );
};
