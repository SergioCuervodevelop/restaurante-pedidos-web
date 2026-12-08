// La API se consume en la misma ruta /api:
// - en desarrollo, `ng serve` la redirige con proxy.conf.json
// - en Docker, Nginx la redirige al contenedor de la API
export const environment = {
  apiUrl: '/api',
};
