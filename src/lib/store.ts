import { create } from 'zustand';

interface ProtokolState {
  isAudioEnabled: boolean;
  toggleAudio: () => void;
}

export const useProtokolStore = create<ProtokolState>((set) => ({
  isAudioEnabled: true,
  toggleAudio: () => set((state) => ({ isAudioEnabled: !state.isAudioEnabled })),
}));
