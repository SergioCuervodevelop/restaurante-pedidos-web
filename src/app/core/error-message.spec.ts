import { HttpErrorResponse } from '@angular/common/http';

import { errorMessage } from './error-message';

describe('errorMessage', () => {
  it('usa el detalle del ProblemDetail que envía la API', () => {
    const error = new HttpErrorResponse({
      status: 409,
      error: { title: 'Regla de negocio', detail: 'La mesa 2 ya está ocupada' },
    });

    expect(errorMessage(error)).toBe('La mesa 2 ya está ocupada');
  });

  it('explica cuando no hay conexión con la API', () => {
    const error = new HttpErrorResponse({ status: 0 });

    expect(errorMessage(error)).toContain('No hay conexión');
  });

  it('muestra el código cuando la respuesta no trae detalle', () => {
    const error = new HttpErrorResponse({ status: 500, error: 'Internal Server Error' });

    expect(errorMessage(error)).toContain('500');
  });

  it('devuelve un mensaje genérico para errores que no son HTTP', () => {
    expect(errorMessage(new Error('boom'))).toBe('Ocurrió un error inesperado.');
  });
});
