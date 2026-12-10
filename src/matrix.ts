import { Complex } from './complex';

export function multiplyMatrixVector(matrix: Complex[][], vector: Complex[]) : Complex[] {
    const result: Complex[] = [];

    for (let i = 0; i < matrix.length; i++) {
        let sum = new Complex(0, 0);
        for (let j = 0; j < vector.length; j++) {
            const product = matrix[i][j].multiply(vector[j]);
            sum = sum.add(product);
        }
        result.push(sum);
    }
    return result;
}