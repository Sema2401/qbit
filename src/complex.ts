export class Complex {
    real: number = 0;
    imag: number = 0; 
    
    constructor(real: number, imag: number = 0) {
        this.real = real;
        this.imag = imag;
    }

    add(other: Complex): Complex {
        return new Complex(this.real + other.real, this.imag + other.imag);
    }

    multiply(other: Complex): Complex {
        const realPart = this.real*other.real - this.imag*other.imag;
        const imagPart = this.real*other.imag + other.real*this.imag;
        return new Complex(realPart, imagPart);
    }

    square() : number {
        return this.real*this.real + this.imag*this.imag;
    }

    toString() : string {
        const r = this.real.toFixed(3);
        const i =  Math.abs(this.imag).toFixed(3);
        let sign = "+";
        if (this.imag < 0) {
            sign = "-";
        }
        return r + " " + sign + " " + i + "i";
    }
}