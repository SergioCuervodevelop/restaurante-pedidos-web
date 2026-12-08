import { CopPipe } from './cop-pipe';

// Intl separa el símbolo con un espacio especial (no-break space); se normaliza para comparar
const normalize = (text: string) => text.replace(/\s/g, ' ');

describe('CopPipe', () => {
  const pipe = new CopPipe();

  it('formatea pesos colombianos con separador de miles', () => {
    expect(normalize(pipe.transform(32000))).toBe('$ 32.000');
  });

  it('muestra los centavos solo cuando existen', () => {
    expect(normalize(pipe.transform(33333.34))).toBe('$ 33.333,34');
  });

  it('devuelve texto vacío para null o undefined', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
