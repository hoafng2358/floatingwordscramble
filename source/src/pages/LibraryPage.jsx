import React, { useState, useRef } from 'react';
import {
  FolderPlus,
  Edit3,
  Trash2,
  PlusCircle,
  FileText,
  Download,
  Upload,
  Check,
  X,
  Eye,
  BookOpen,
} from 'lucide-react';
import { parseSentenceToWords } from '../utils/sentenceParser';

export default function LibraryPage({ sentenceSets, onUpdateSets }) {
  const [selectedSetId, setSelectedSetId] = useState(sentenceSets[0]?.id || '');
  const [newSetName, setNewSetName] = useState('');
  const [editingSetId, setEditingSetId] = useState(null);
  const [editingSetName, setEditingSetName] = useState('');

  // Single sentence add/edit
  const [newSentence, setNewSentence] = useState('');
  const [editingSentenceIdx, setEditingSentenceIdx] = useState(null);
  const [editingSentenceText, setEditingSentenceText] = useState('');

  // Bulk import state
  const [bulkRawText, setBulkRawText] = useState('');
  const [bulkPreviewList, setBulkPreviewList] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const importFileRef = useRef(null);

  const activeSet =
    sentenceSets.find((s) => s.id === selectedSetId) || sentenceSets[0] || null;

  // Create new set
  const handleCreateSet = (e) => {
    e.preventDefault();
    const trimmed = newSetName.trim();
    if (!trimmed) return;
    const created = {
      id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      sentences: [],
    };
    const next = [...sentenceSets, created];
    onUpdateSets(next);
    setSelectedSetId(created.id);
    setNewSetName('');
  };

  // Rename set
  const handleSaveSetName = (id) => {
    const trimmed = editingSetName.trim();
    if (!trimmed) return;
    const next = sentenceSets.map((s) =>
      s.id === id ? { ...s, name: trimmed } : s
    );
    onUpdateSets(next);
    setEditingSetId(null);
  };

  // Delete set
  const handleDeleteSet = (id) => {
    if (sentenceSets.length <= 1) {
      alert('You must keep at least one Sentence Set in the library.');
      return;
    }
    if (!window.confirm('Delete this Sentence Set and all its sentences?')) return;
    const next = sentenceSets.filter((s) => s.id !== id);
    onUpdateSets(next);
    if (selectedSetId === id) {
      setSelectedSetId(next[0]?.id || '');
    }
  };

  // Add single sentence
  const handleAddSentence = (e) => {
    e.preventDefault();
    if (!activeSet) return;
    const cleaned = newSentence.trim().replace(/\s+/g, ' ');
    if (!cleaned) return;
    const next = sentenceSets.map((s) =>
      s.id === activeSet.id
        ? { ...s, sentences: [...s.sentences, cleaned] }
        : s
    );
    onUpdateSets(next);
    setNewSentence('');
  };

  // Edit single sentence
  const handleSaveSentence = (idx) => {
    if (!activeSet) return;
    const cleaned = editingSentenceText.trim().replace(/\s+/g, ' ');
    if (!cleaned) return;
    const next = sentenceSets.map((s) => {
      if (s.id !== activeSet.id) return s;
      const updated = [...s.sentences];
      updated[idx] = cleaned;
      return { ...s, sentences: updated };
    });
    onUpdateSets(next);
    setEditingSentenceIdx(null);
  };

  // Delete single sentence
  const handleDeleteSentence = (idx) => {
    if (!activeSet) return;
    const next = sentenceSets.map((s) => {
      if (s.id !== activeSet.id) return s;
      return { ...s, sentences: s.sentences.filter((_, i) => i !== idx) };
    });
    onUpdateSets(next);
  };

  // Bulk Import Parse
  const handleParseBulk = () => {
    const lines = bulkRawText
      .split(/\r?\n/)
      .map((line) => line.trim().replace(/\s+/g, ' '))
      .filter(Boolean);
    setBulkPreviewList(lines);
  };

  const handleConfirmBulkSave = () => {
    if (!activeSet || bulkPreviewList.length === 0) return;
    const cleaned = bulkPreviewList
      .map((l) => l.trim().replace(/\s+/g, ' '))
      .filter(Boolean);
    const next = sentenceSets.map((s) =>
      s.id === activeSet.id
        ? { ...s, sentences: [...s.sentences, ...cleaned] }
        : s
    );
    onUpdateSets(next);
    setBulkRawText('');
    setBulkPreviewList([]);
    setShowBulkModal(false);
  };

  // Export JSON
  const handleExportJSON = () => {
    const payload = {
      app: 'Floating Word Scramble',
      version: 1,
      exportedAt: new Date().toISOString(),
      sentenceSets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `floating-word-scramble-library-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON
  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        const importedSets = Array.isArray(data) ? data : data.sentenceSets;
        if (!Array.isArray(importedSets) || importedSets.length === 0) {
          alert('Invalid JSON format: no sentence sets found.');
          return;
        }
        const sanitized = importedSets.map((set, idx) => ({
          id: set.id || `imported-${Date.now()}-${idx}`,
          name: String(set.name || `Imported Set ${idx + 1}`),
          sentences: Array.isArray(set.sentences)
            ? set.sentences.map((s) => String(s).trim()).filter(Boolean)
            : [],
        }));
        onUpdateSets(sanitized);
        setSelectedSetId(sanitized[0].id);
        alert(`Successfully imported ${sanitized.length} Sentence Sets!`);
      } catch (err) {
        alert('Failed to read JSON file. Please verify the file is valid JSON.');
      } finally {
        if (importFileRef.current) importFileRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 py-4 sm:py-6">
      {/* Top Teacher Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/95 backdrop-blur-md rounded-3xl border-4 border-white p-4 sm:p-5 shadow-toy mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-400 text-slate-900">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-title-custom text-2xl sm:text-3xl text-slate-800">
              Teacher Sentence Library
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">
              Manage lesson sets, bulk import sentences, and backup/restore via JSON.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJSON}
            className="px-4 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>

          <input
            ref={importFileRef}
            type="file"
            accept=".json"
            onChange={handleImportJSON}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importFileRef.current?.click()}
            className="px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center gap-1.5 shadow-sm"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Management Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Sentence Sets CRUD */}
        <div className="lg:col-span-4 bg-white/95 rounded-3xl border-4 border-white shadow-toy p-4 sm:p-5 flex flex-col gap-4">
          <h3 className="font-title-custom text-xl text-sky-700">
            Sentence Sets ({sentenceSets.length})
          </h3>

          <form onSubmit={handleCreateSet} className="flex gap-2">
            <input
              type="text"
              value={newSetName}
              onChange={(e) => setNewSetName(e.target.value)}
              placeholder="New Unit / Topic name..."
              className="flex-1 rounded-2xl border-2 border-sky-200 px-3 py-2 text-sm font-bold focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold flex items-center gap-1 shrink-0"
              title="Create Sentence Set"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {sentenceSets.map((set) => {
              const isSelected = activeSet?.id === set.id;
              return (
                <div
                  key={set.id}
                  onClick={() => {
                    setSelectedSetId(set.id);
                    setEditingSentenceIdx(null);
                  }}
                  className={`p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-sky-300'
                  }`}
                >
                  {editingSetId === set.id ? (
                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={editingSetName}
                        onChange={(e) => setEditingSetName(e.target.value)}
                        className="flex-1 rounded-xl border-2 border-sky-400 px-2 py-1 text-sm font-bold"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveSetName(set.id)}
                        className="p-1.5 rounded-xl bg-emerald-500 text-white"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSetId(null)}
                        className="p-1.5 rounded-xl bg-slate-200 text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-800 text-sm leading-snug">
                          {set.name}
                        </div>
                        <div className="text-xs text-slate-500 font-semibold mt-0.5">
                          {set.sentences.length} sentences
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSetId(set.id);
                            setEditingSetName(set.name);
                          }}
                          className="p-1.5 rounded-xl bg-amber-100 text-amber-700 hover:bg-amber-200"
                          title="Rename set"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSet(set.id)}
                          className="p-1.5 rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200"
                          title="Delete set"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Sentences inside Active Set + Bulk Import */}
        <div className="lg:col-span-8 bg-white/95 rounded-3xl border-4 border-white shadow-toy p-4 sm:p-5 flex flex-col gap-4">
          {activeSet ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-slate-100">
                <div>
                  <h3 className="font-title-custom text-2xl text-slate-800">
                    {activeSet.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold">
                    Punctuation stays attached to words automatically.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBulkRawText('');
                    setBulkPreviewList([]);
                    setShowBulkModal(true);
                  }}
                  className="px-4 py-2 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm flex items-center gap-1.5 shadow-sm"
                >
                  <FileText className="w-4 h-4" />
                  <span>Bulk Import Sentences</span>
                </button>
              </div>

              {/* Add Single Sentence Form */}
              <form onSubmit={handleAddSentence} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newSentence}
                  onChange={(e) => setNewSentence(e.target.value)}
                  placeholder="Type a new English sentence (e.g. She is reading a book.)"
                  className="flex-1 rounded-2xl border-2 border-emerald-300 px-3.5 py-2.5 text-sm sm:text-base font-bold focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-[#4ADE80] border-b-4 border-[#16A34A] text-slate-900 font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 hover:brightness-105 shrink-0"
                >
                  <PlusCircle className="w-5 h-5" />
                  <span>Add Sentence</span>
                </button>
              </form>

              {/* Live Card Preview of Typed Sentence */}
              {newSentence.trim() && (
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3">
                  <div className="text-xs font-bold text-sky-700 mb-1.5 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Word Cards Preview:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {parseSentenceToWords(newSentence).map((w) => (
                      <span
                        key={w.id}
                        style={{
                          backgroundColor: w.color.bg,
                          borderColor: w.color.border,
                          color: w.color.text,
                        }}
                        className="px-2.5 py-1 rounded-xl border-b-2 text-xs font-bold"
                      >
                        {w.text}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Sentence List */}
              <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
                {activeSet.sentences.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 font-bold">
                    No sentences in this set yet. Add one above or use Bulk Import!
                  </div>
                ) : (
                  activeSet.sentences.map((sentence, idx) => (
                    <div
                      key={`${activeSet.id}-${idx}`}
                      className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-3 flex flex-col gap-2"
                    >
                      {editingSentenceIdx === idx ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingSentenceText}
                            onChange={(e) => setEditingSentenceText(e.target.value)}
                            className="flex-1 rounded-xl border-2 border-sky-400 bg-white px-3 py-1.5 text-sm font-bold"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveSentence(idx)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white font-bold text-xs"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSentenceIdx(null)}
                            className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-700 font-bold text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-sky-200 text-sky-800 font-bold text-xs flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="font-bold text-slate-800 text-sm sm:text-base">
                              {sentence}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSentenceIdx(idx);
                                setEditingSentenceText(sentence);
                              }}
                              className="p-1.5 rounded-xl bg-amber-100 text-amber-700 hover:bg-amber-200"
                              title="Edit sentence"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSentence(idx)}
                              className="p-1.5 rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200"
                              title="Delete sentence"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Token Pills Preview */}
                      <div className="flex flex-wrap gap-1.5 pl-8">
                        {parseSentenceToWords(sentence).map((tok) => (
                          <span
                            key={tok.id}
                            style={{
                              backgroundColor: tok.color.bg,
                              color: tok.color.text,
                            }}
                            className="px-2 py-0.5 rounded-lg text-xs font-bold shadow-xs"
                          >
                            {tok.text}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-slate-500 font-bold">
              Select or create a Sentence Set on the left.
            </div>
          )}
        </div>
      </div>

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border-4 border-white bg-white shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-title-custom text-2xl text-purple-700">
                Bulk Import Sentences into "{activeSet?.name}"
              </h3>
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Paste sentences (one sentence per line — blank lines & extra spaces are auto-cleaned)
              </label>
              <textarea
                rows={6}
                value={bulkRawText}
                onChange={(e) => setBulkRawText(e.target.value)}
                placeholder={`She is reading a book.
They are playing football in the yard.
What time do you get up?`}
                className="w-full rounded-2xl border-2 border-purple-200 p-3 text-sm font-semibold focus:border-purple-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleParseBulk}
                className="mt-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm"
              >
                Preview Sentences ({bulkRawText.split(/\r?\n/).filter((l) => l.trim()).length} lines)
              </button>
            </div>

            {bulkPreviewList.length > 0 && (
              <div className="space-y-2 border-t pt-3">
                <div className="text-xs font-bold uppercase text-emerald-700">
                  Preview & Edit Before Saving ({bulkPreviewList.length} sentences):
                </div>
                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                  {bulkPreviewList.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400 w-6">{idx + 1}.</span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const copy = [...bulkPreviewList];
                          copy[idx] = e.target.value;
                          setBulkPreviewList(copy);
                        }}
                        className="flex-1 rounded-xl border border-slate-300 px-2.5 py-1 text-sm font-bold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setBulkPreviewList(bulkPreviewList.filter((_, i) => i !== idx))
                        }
                        className="p-1.5 rounded-lg bg-rose-100 text-rose-600 hover:bg-rose-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowBulkModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 font-bold text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmBulkSave}
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm"
                  >
                    Save All {bulkPreviewList.length} Sentences
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
