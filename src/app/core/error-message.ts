import { HttpErrorResponse } from '@angular/common/http';

/**
 * Convierte un error HTTP en un mensaje para mostrar al usuario.
 * La API responde con ProblemDetail, que trae la explicación en "detail".
 */
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No hay conexión con el servidor. Verifica que la API esté encendida.';
    }
    const detail = error.error?.detail;
    if (typeof detail === 'string' && detail.length > 0) {
      return detail;
    }
    return `Error ${error.status}: no se pudo completar la operación.`;
  }
  return 'Ocurrió un error inesperado.';
}
