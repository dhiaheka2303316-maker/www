export enum BondType {
  IONIC = 'Ionic',
  COVALENT_POLAR = 'Polar Covalent',
  COVALENT_NONPOLAR = 'Nonpolar Covalent',
  METALLIC = 'Metallic',
  NONE = 'None'
}

export interface ElementData {
  symbol: string;
  name: string;
  atomicNumber: number;
  valenceElectrons: number;
  electronegativity: number;
  color: string;
  textColor: string;
  radius: number; // visual radius
  type: 'metal' | 'nonmetal' | 'metalloid';
}

export interface AtomInstance {
  id: string;
  elementSymbol: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  bondedTo: string[]; // IDs of connected atoms
}

export interface Bond {
  id: string;
  atom1Id: string;
  atom2Id: string;
  type: BondType;
}

export interface SimulationState {
  atoms: AtomInstance[];
  bonds: Bond[];
  selectedAtomId: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}