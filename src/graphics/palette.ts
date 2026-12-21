import { useGameStore } from '../stores/useGameStore'
export const palettes = {
  CYBERPUNK_PRISM: {
    base: '#060913',
    main: '#00F5D4',
    second: '#9D4EDD',
    signal: '#FF2E93',
    gold: '#FFB703',
  },
  DEUS_GOLD: { base: '#0A0A0C', main: '#F5A623', second: '#10B981', signal: '#FF7143', gold: '#F8CC69' },
  CRIMSON_OVERDRIVE: {
    base: '#0D090B',
    main: '#FF2A4B',
    second: '#E2E8F0',
    signal: '#FF8799',
    gold: '#FFBA5E',
  },
}
export const palette = () => palettes[useGameStore.getState().theme]
