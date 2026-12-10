import React, { useState, useEffect, useCallback } from 'react';
import NatureBackground from './components/NatureBackground';
import GamePage from './pages/GamePage';
import LibraryPage from './pages/LibraryPage';
import AppearanceSettingsModal from './components/AppearanceSettingsModal';
import {
  loadSentenceSets,
  saveSentenceSets,
  loadGameSettings,
  saveGameSettings,
  getActiveFontId,
  setActiveFontId,
} from './storage/localStorage';
import {
  getAllCustomFonts,
  registerFontFaceFromRecord,
  applyGlobalFont,
} from './storage/fontStorage';
import { Gamepad2, BookOpen, Type } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('game'); // 'game' | 'library'
  const [sentenceSets, setSentenceSets] = useState(() => loadSentenceSets());
  const [settings, setSettings] = useState(() => loadGameSettings());

  // Custom Font Library state
  const [customFonts, setCustomFonts] = useState([]);
  const [activeFont, setActiveFont] = useState(() => getActiveFontId());
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  const syncFontsFromIndexedDB = useCallback(async () => {
    const stored = await getAllCustomFonts();
    for (const rec of stored) {
      try {
        await registerFontFaceFromRecord(rec);
      } catch (_) {}
    }
    setCustomFonts(stored);

    const savedId = getActiveFontId();
    if (savedId && savedId !== 'default') {
      const exists = stored.some((f) => f.id === savedId);
      if (exists) {
        applyGlobalFont(`FWS_Custom_${savedId}`);
        setActiveFont(savedId);
      } else {
        applyGlobalFont('default');
        setActiveFont('default');
        setActiveFontId('default');
      }
    } else {
      applyGlobalFont('default');
    }
  }, []);

  useEffect(() => {
    syncFontsFromIndexedDB();
  }, [syncFontsFromIndexedDB]);

  const handleSelectFont = (fontId) => {
    setActiveFont(fontId);
    setActiveFontId(fontId);
    if (!fontId || fontId === 'default') {
      applyGlobalFont('default');
    } else {
      applyGlobalFont(`FWS_Custom_${fontId}`);
    }
  };

  const handleUpdateSets = (nextSets) => {
    setSentenceSets(nextSets);
    saveSentenceSets(nextSets);
    if (!nextSets.some((s) => s.id === settings.selectedSetId) && nextSets[0]) {
      const updatedSettings = { ...settings, selectedSetId: nextSets[0].id };
      setSettings(updatedSettings);
      saveGameSettings(updatedSettings);
    }
  };

  const handleUpdateSettings = (partial) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveGameSettings(next);
      return next;
    });
  };

  return (
    <NatureBackground>
      {/* Top Navigation Bar */}
      <header className="w-full px-3 sm:px-6 pt-3 pb-1">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 bg-white/90 backdrop-blur-md rounded-3xl border-4 border-white px-4 sm:px-6 py-2.5 shadow-toy">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 border-b-4 border-orange-500 flex items-center justify-center text-white font-title-custom text-2xl shadow-sm">
              W
            </div>
            <h1 className="font-title-custom text-2xl sm:text-3xl md:text-4xl text-sky-600 tracking-wide drop-shadow-xs">
              Floating Word Scramble
            </h1>
          </div>

          {/* Strictly Separated Two Main Tabs + Appearance Button */}
          <nav className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('game')}
              className={`px-4 sm:px-5 py-2 rounded-2xl border-b-4 font-bold text-sm sm:text-base flex items-center gap-2 transition-all ${
                activeTab === 'game'
                  ? 'bg-[#4ADE80] border-[#16A34A] text-slate-900 shadow-toy-sm scale-105'
                  : 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100'
              }`}
            >
              <Gamepad2 className="w-5 h-5" />
              <span>Game</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`px-4 sm:px-5 py-2 rounded-2xl border-b-4 font-bold text-sm sm:text-base flex items-center gap-2 transition-all ${
                activeTab === 'library'
                  ? 'bg-[#FFD166] border-[#D97706] text-slate-900 shadow-toy-sm scale-105'
                  : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              <span>Sentence Library</span>
            </button>

            <button
              type="button"
              onClick={() => setAppearanceOpen(true)}
              title="Custom Font Library"
              className="p-2.5 rounded-2xl bg-purple-100 hover:bg-purple-200 border-b-4 border-purple-300 text-purple-800 transition-all"
            >
              <Type className="w-5 h-5" />
            </button>
          </nav>
        </div>
      </header>

      {/* Active Tab Content */}
      <main className="flex-1 flex flex-col">
        {activeTab === 'game' ? (
          <GamePage
            sentenceSets={sentenceSets}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onOpenAppearance={() => setAppearanceOpen(true)}
          />
        ) : (
          <LibraryPage
            sentenceSets={sentenceSets}
            onUpdateSets={handleUpdateSets}
          />
        )}
      </main>

      {/* Custom Font Library Modal */}
      <AppearanceSettingsModal
        isOpen={appearanceOpen}
        onClose={() => setAppearanceOpen(false)}
        fonts={customFonts}
        activeFontId={activeFont}
        onSelectFont={handleSelectFont}
        onFontsUpdated={syncFontsFromIndexedDB}
      />
    </NatureBackground>
  );
}
