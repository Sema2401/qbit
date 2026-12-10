export interface Molecule {
    id: string;
    name: string;
    formula: string;
    qubits: number;
    gates: string[];
    energy: string;
}

export const MOLECULES: Molecule[] = [
    {
        id: 'h2',
        name: 'Водород',
        formula: 'H₂',
        qubits: 2,
        gates: ['h', 'cx', 'h'],
        energy: '-1.857 a.u.'
    },
    {
        id: 'lih',
        name: 'Гидрид лития',
        formula: 'LiH',
        qubits: 4,
        gates: ['h', 'cx', 'x', 'z'],
        energy: '-7.882 a.u.'
    },
    {
        id: 'beh2',
        name: 'Гидрид бериллия',
        formula: 'BeH₂',
        qubits: 6,
        gates: ['h', 'cx', 'h', 'cx', 'x'],
        energy: '-15.594 a.u.'
  }
]