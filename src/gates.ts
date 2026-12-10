import { Complex } from './complex';

export function applyCNOT(
    state: Complex[],
    numQubits: number,
    control: number,
    target: number
): Complex[] {
    const newState = [...state];
    const size = 1 << numQubits;

    for (let i=0; i<size; i++) {
        const controlBit = (i >> control) & 1;
        if (controlBit === 1) {
            const targetBit = (i >> target) & 1;
            if (targetBit === 0) {
                const flippedIndex = i^(1 << target);
                const temp = newState[i];
                newState[i] = newState[flippedIndex];
                newState[flippedIndex] = temp;
            }
        }
    }
    return newState;
}

export function applySingleQubitGate(
    state: Complex[],
    numQubits: number,
    qubitIndex: number,
    gateMatrix: Complex[][] 
): Complex[] {
    const newState = [...state];
    const size = 1 << numQubits;

    for (let i = 0; i<size; i++) {
        if (((i >> qubitIndex)&1)===0) {
            const j = i | (1<<qubitIndex);
            const a = state[i];
            const b = state[j];
            const newA  = gateMatrix[0][0].multiply(a).add(gateMatrix[0][1].multiply(b));
            const newB  = gateMatrix[1][0].multiply(a).add(gateMatrix[1][1].multiply(b));
            newState[i] = newA;
            newState[j] = newB;
        }
    }
    return newState;
}

export function initializeState(numQubits: number): Complex[] {
    const size = 1 << numQubits;
    const state = Array(size).fill(null).map(() => new Complex(0, 0));
    state[0] = new Complex(1, 0);
    return state;
}