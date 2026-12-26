// The gallery cards for the 14 WareVerse objects, in the same order as
// wareverseObjects.json. That file is larger (joint limits, loop tables)
// and loads only when a visitor opens the 3D viewer.
export interface WareverseCard {
  id: string;
  name: string;
  massKg: number;
  joints: number;
  wheels: number;
  closedLoop: boolean;
}

export function massText(kg: number) {
  return `${kg.toFixed(kg >= 10 ? 0 : 1)} kg`;
}

export const WAREVERSE_CARDS: WareverseCard[] = [
  { id: 'step_ladder', name: 'Step ladder', massKg: 8.608, joints: 5, wheels: 0, closedLoop: true },
  { id: 'tilt_truck', name: 'Tilt truck', massKg: 242.7, joints: 8, wheels: 4, closedLoop: false },
  { id: 'utility_cart', name: 'Utility cart', massKg: 219.03, joints: 6, wheels: 4, closedLoop: false },
  { id: 'pallet_jack', name: 'Pallet jack', massKg: 116.464, joints: 11, wheels: 4, closedLoop: false },
  { id: 'hand_cart', name: 'Hand cart', massKg: 16.561, joints: 8, wheels: 4, closedLoop: false },
  { id: 'flatbed_cart', name: 'Flatbed cart', massKg: 67.039, joints: 6, wheels: 4, closedLoop: false },
  { id: 'drafting_chair', name: 'Drafting chair', massKg: 11.186, joints: 12, wheels: 5, closedLoop: false },
  { id: 'wooden_crate', name: 'Wooden crate', massKg: 220.437, joints: 1, wheels: 0, closedLoop: false },
  { id: 'bucket', name: 'Bucket', massKg: 19.727, joints: 1, wheels: 0, closedLoop: false },
  { id: 'shipping_box', name: 'Shipping box', massKg: 1.008, joints: 4, wheels: 0, closedLoop: false },
  { id: 'cardboard_box', name: 'Cardboard box', massKg: 2.258, joints: 4, wheels: 0, closedLoop: false },
  { id: 'wire_cage', name: 'Wire cage', massKg: 112.794, joints: 0, wheels: 0, closedLoop: false },
  { id: 'pallet', name: 'Pallet', massKg: 88.138, joints: 0, wheels: 0, closedLoop: false },
  { id: 'barrel', name: 'Barrel', massKg: 198.675, joints: 0, wheels: 0, closedLoop: false },
];
