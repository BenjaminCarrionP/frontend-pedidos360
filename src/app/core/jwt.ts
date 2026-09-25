/**
 * Decodifica el payload de un JWT (solo lectura de claims para la interfaz).
 * La validación real de la firma la hacen el API Gateway y el BFF, nunca el navegador.
 */
export function decodeJwt<T>(token: string): T {
  const payload = token.split('.')[1];
  if (!payload) {
    throw new Error('El token no tiene formato JWT');
  }
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const json = decodeURIComponent(
    Array.from(atob(padded), (c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
  );
  return JSON.parse(json) as T;
}
