import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  isSoundMuted,
  subscribeSoundMute,
  toggleSoundMuted
} from '../utils/sound';

export const SoundToggle: React.FC = () => {
  const [muted, setMuted] = useState(isSoundMuted);

  useEffect(() => {
    return subscribeSoundMute(() => {
      setMuted(isSoundMuted());
    });
  }, []);

  return (
    <button
      type="button"
      onClick={() => toggleSoundMuted()}
      title={muted ? 'Nyalakan efek suara' : 'Matikan efek suara'}
      className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#16203A]"
    >
      {muted ? (
        <>
          <VolumeX className="h-4 w-4 text-rose-600" />
          <span className="hidden sm:inline">Suara mati</span>
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4 text-blue-600" />
          <span className="hidden sm:inline">Suara aktif</span>
        </>
      )}
    </button>
  );
};
