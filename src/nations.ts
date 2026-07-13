import type { Nation } from './types';

// 32 fictional nations. Names/codes are invented to avoid real federation IP
// (see README §IP). Ratings span ~70-90 so pot-based seeding produces varied
// but plausible groups. Swap this array for a procedural generator or a
// licensed dataset later without touching the engine.
export const NATIONS: Nation[] = [
  { code: 'AZU', name: 'Azuria', rating: 90 },
  { code: 'VAL', name: 'Valoria', rating: 88 },
  { code: 'NRV', name: 'Norvana', rating: 87 },
  { code: 'CAL', name: 'Caldora', rating: 86 },
  { code: 'VRD', name: 'Verdania', rating: 85 },
  { code: 'OST', name: 'Ostreich', rating: 85 },
  { code: 'MAR', name: 'Marisol', rating: 84 },
  { code: 'SOL', name: 'Solenne', rating: 83 },
  { code: 'KAL', name: 'Kaltania', rating: 82 },
  { code: 'BRV', name: 'Brevia', rating: 82 },
  { code: 'MON', name: 'Montara', rating: 81 },
  { code: 'ZEP', name: 'Zephyria', rating: 80 },
  { code: 'AUR', name: 'Aurland', rating: 80 },
  { code: 'TAV', name: 'Tavora', rating: 79 },
  { code: 'RHD', name: 'Rhodenia', rating: 79 },
  { code: 'COR', name: 'Corvana', rating: 78 },
  { code: 'PAL', name: 'Palmira', rating: 78 },
  { code: 'ELD', name: 'Eldoria', rating: 77 },
  { code: 'SRN', name: 'Sarnovia', rating: 77 },
  { code: 'DRK', name: 'Drakmoor', rating: 76 },
  { code: 'FER', name: 'Ferralta', rating: 76 },
  { code: 'HAL', name: 'Halvard', rating: 75 },
  { code: 'ISO', name: 'Isolde', rating: 75 },
  { code: 'JAN', name: 'Jandara', rating: 74 },
  { code: 'LYS', name: 'Lysander', rating: 74 },
  { code: 'MRD', name: 'Meridia', rating: 73 },
  { code: 'NVA', name: 'Novaria', rating: 73 },
  { code: 'PYR', name: 'Pyrrhus', rating: 72 },
  { code: 'QUO', name: 'Quorland', rating: 72 },
  { code: 'SER', name: 'Seravia', rating: 71 },
  { code: 'TOR', name: 'Torvald', rating: 71 },
  { code: 'ULT', name: 'Ultmark', rating: 70 },
];
