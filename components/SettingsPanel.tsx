
import React, { useMemo } from 'react';
import { CloseIcon } from './icons';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string | null;
  onSelectVoice: (uri: string) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose, voices, selectedVoiceURI, onSelectVoice }) => {
  const { maleVoices, femaleVoices } = useMemo(() => {
    const englishVoices = voices.filter(v => v.lang.startsWith('en-'));
    return {
      maleVoices: englishVoices.filter(v => v.name.toLowerCase().includes('male')),
      femaleVoices: englishVoices.filter(v => v.name.toLowerCase().includes('female') || !v.name.toLowerCase().includes('male')), // Fallback for voices without gender in name
    };
  }, [voices]);

  const VoiceSelection = ({ title, voiceList }: { title: string; voiceList: SpeechSynthesisVoice[] }) => (
    <div>
      <h4 className="text-lg font-semibold text-slate-300 mb-2">{title}</h4>
      <div className="space-y-2">
        {voiceList.map(voice => (
          <button
            key={voice.voiceURI}
            onClick={() => onSelectVoice(voice.voiceURI)}
            className={`w-full text-left p-3 rounded-lg transition-colors duration-200 ${
              selectedVoiceURI === voice.voiceURI
                ? 'bg-sky-600 text-white shadow-md'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
            }`}
          >
            <span className="font-medium">{voice.name}</span>
            <span className="text-xs text-slate-400 block">{`(${voice.lang})`}</span>
          </button>
        ))}
      </div>
    </div>
  );
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity" onClick={onClose}>
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-slate-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 flex justify-between items-center border-b border-slate-700">
          <h3 className="text-2xl font-bold text-white">Voice Settings</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-700 transition-colors">
            <CloseIcon className="w-6 h-6 text-slate-400" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto h-[calc(100%-73px)] space-y-6">
          <VoiceSelection title="Female Voices" voiceList={femaleVoices} />
          <VoiceSelection title="Male Voices" voiceList={maleVoices} />
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
