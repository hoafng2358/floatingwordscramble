import React, { useState, useRef } from 'react';
import {
  Type,
  Upload,
  Check,
  Trash2,
  RotateCcw,
  Edit3,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  validateAndStoreFontFile,
  saveCustomFont,
  deleteCustomFont,
} from '../storage/fontStorage';

export default function AppearanceSettingsModal({
  isOpen,
  onClose,
  fonts,
  activeFontId,
  onSelectFont,
  onFontsUpdated,
}) {
  const [customLabel, setCustomLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewFontId, setPreviewFontId] = useState(activeFontId || 'default');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const previewFontObj = fonts.find((f) => f.id === previewFontId);
  const previewFontFamily =
    previewFontId === 'default' || !previewFontObj
      ? "'Gratelos Display', 'DFVN Boris', 'Fredoka', sans-serif"
      : `'FWS_Custom_${previewFontObj.id}', sans-serif`;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const { record } = await validateAndStoreFontFile(file, customLabel);
      setCustomLabel('');
      await onFontsUpdated();
      setPreviewFontId(record.id);
      onSelectFont(record.id);
    } catch (err) {
      setErrorMsg(err.message || 'Could not load font file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRename = async (font) => {
    const trimmed = editingName.trim();
    if (!trimmed) return;
    await saveCustomFont({ ...font, name: trimmed });
    setEditingId(null);
    await onFontsUpdated();
  };

  const handleDelete = async (id) => {
    await deleteCustomFont(id);
    if (activeFontId === id) {
      onSelectFont('default');
    }
    if (previewFontId === id) {
      setPreviewFontId('default');
    }
    await onFontsUpdated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border-4 border-white bg-[#F0F9FF] shadow-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between pb-3 border-b-2 border-sky-200">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-purple-500 text-white">
              <Type className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-title-custom text-2xl text-slate-800">
                Appearance & Custom Font Library
              </h2>
              <p className="text-xs text-slate-500 font-semibold">
                Upload .woff2, .woff, .ttf, or .otf fonts — saved offline in your browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Section */}
        <div className="mt-4 rounded-2xl bg-white border-2 border-purple-200 p-4">
          <h3 className="font-bold text-sm uppercase tracking-wider text-purple-700 mb-2.5">
            1. Upload New Font
          </h3>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="Optional display name (e.g., Classroom Comic)"
              className="flex-1 rounded-xl border-2 border-slate-200 px-3 py-2 text-sm font-semibold focus:border-purple-400 focus:outline-none"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".woff2,.woff,.ttf,.otf"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'Loading Font...' : 'Choose Font File'}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mt-2.5 flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-xs font-bold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Preview Font Box */}
        <div className="mt-4 rounded-2xl bg-gradient-to-br from-amber-50 to-sky-50 border-2 border-amber-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-xs uppercase tracking-wider text-amber-700">
              2. Live Font Preview ({previewFontId === 'default' ? 'Default: Gratelos + Boris' : previewFontObj?.name})
            </span>
            {previewFontId !== activeFontId && (
              <button
                type="button"
                onClick={() => onSelectFont(previewFontId)}
                className="px-3 py-1 rounded-lg bg-emerald-500 text-white font-bold text-xs hover:bg-emerald-600"
              >
                Apply This Font
              </button>
            )}
          </div>
          <div
            style={{ fontFamily: previewFontFamily }}
            className="rounded-xl bg-white/90 border border-amber-200/80 p-3.5 space-y-1.5 text-slate-800"
          >
            <div className="text-2xl font-bold text-sky-600">Floating Word Scramble</div>
            <div className="text-lg font-semibold">She is reading a book.</div>
            <div className="text-sm text-slate-600">
              The quick brown fox jumps over the lazy dog.
            </div>
          </div>
        </div>

        {/* Font Library List */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-700">
              3. Saved Fonts ({fonts.length + 1})
            </h3>
            <button
              type="button"
              onClick={() => {
                setPreviewFontId('default');
                onSelectFont('default');
              }}
              className="text-xs font-bold text-sky-600 hover:text-sky-800 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default Font</span>
            </button>
          </div>

          <div className="space-y-2">
            {/* Built-in Default Font */}
            <div
              onClick={() => setPreviewFontId('default')}
              className={`flex items-center justify-between p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                activeFontId === 'default'
                  ? 'border-emerald-400 bg-emerald-50/80'
                  : 'border-slate-200 bg-white hover:border-sky-300'
              }`}
            >
              <div>
                <div className="font-bold text-slate-800 flex items-center gap-2">
                  <span>Default Theme Font (Gratelos Display & DFVN Boris)</span>
                  {activeFontId === 'default' && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-500 text-white">
                      Active
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500">Built-in EdTech playful pairing</div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPreviewFontId('default');
                  onSelectFont('default');
                }}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 ${
                  activeFontId === 'default'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-sky-100 text-sky-700 hover:bg-sky-200'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{activeFontId === 'default' ? 'Selected' : 'Use'}</span>
              </button>
            </div>

            {/* Uploaded Custom Fonts */}
            {fonts.map((font) => {
              const isActive = activeFontId === font.id;
              return (
                <div
                  key={font.id}
                  onClick={() => setPreviewFontId(font.id)}
                  className={`flex items-center justify-between p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                    isActive
                      ? 'border-emerald-400 bg-emerald-50/80'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-2">
                    {editingId === font.id ? (
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="border-2 border-sky-400 rounded-lg px-2 py-1 text-sm font-bold"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleRename(font)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white text-xs font-bold"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="font-bold text-slate-800 flex items-center gap-2 truncate">
                        <span className="truncate">{font.name}</span>
                        <span className="text-[11px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                          .{font.ext}
                        </span>
                        {isActive && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-500 text-white">
                            Active
                          </span>
                        )}
                      </div>
                    )}
                    <div className="text-xs text-slate-400 truncate">{font.fileName}</div>
                  </div>

                  <div
                    className="flex items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewFontId(font.id);
                        onSelectFont(font.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 ${
                        isActive
                          ? 'bg-emerald-500 text-white'
                          : 'bg-sky-100 text-sky-700 hover:bg-sky-200'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isActive ? 'Selected' : 'Use'}</span>
                    </button>

                    <button
                      type="button"
                      title="Rename font"
                      onClick={() => {
                        setEditingId(font.id);
                        setEditingName(font.name);
                      }}
                      className="p-1.5 rounded-xl bg-amber-100 text-amber-700 hover:bg-amber-200"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      title="Delete font"
                      onClick={() => handleDelete(font.id)}
                      className="p-1.5 rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
