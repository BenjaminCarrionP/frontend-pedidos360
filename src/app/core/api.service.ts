import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Dashboard, NewOrder, Order, OrderStatus, Product, ProductInput } from './models';

/**
 * Cliente de la API de Pedidos360. Todas las llamadas van a {environment.api.baseUrl}/api/...,
 * por lo que authTokenInterceptor les agrega el access token automáticamente.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.api.baseUrl}/api`;

  me(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.base}/me`);
  }

  dashboard(): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${this.base}/dashboard`);
  }

  // ---- Catálogo ----
  products(onlyActive = false): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.base}/catalog/products`, {
      params: new HttpParams().set('onlyActive', onlyActive),
    });
  }

  createProduct(input: ProductInput): Observable<Product> {
    return this.http.post<Product>(`${this.base}/catalog/products`, input);
  }

  updateProduct(id: number, input: ProductInput): Observable<Product> {
    return this.http.put<Product>(`${this.base}/catalog/products/${id}`, input);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/catalog/products/${id}`);
  }

  adjustStock(id: number, delta: number): Observable<Product> {
    return this.http.patch<Product>(`${this.base}/catalog/products/${id}/stock`, { delta });
  }

  // ---- Pedidos ----
  orders(status?: OrderStatus | ''): Observable<Order[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<Order[]>(`${this.base}/orders`, { params });
  }

  createOrder(order: NewOrder): Observable<Order> {
    return this.http.post<Order>(`${this.base}/orders`, order);
  }

  changeStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.base}/orders/${id}/status`, { status });
  }

  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/orders/${id}`);
  }
}

/** Mensaje legible a partir de un error HTTP (BFF, microservicios o API Gateway). */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const backend = (err.error && typeof err.error === 'object' && 'message' in err.error)
      ? String(err.error.message)
      : null;
    switch (err.status) {
      case 0:
        return 'No se pudo contactar a la API (revisa la URL, CORS o si el backend está arriba)';
      case 401:
        return `401 No autenticado: ${backend ?? 'token ausente, inválido o expirado'}`;
      case 403:
        return `403 Sin permiso: ${backend ?? 'tu rol no permite esta operación'}`;
      default:
        return `${err.status}: ${backend ?? err.statusText}`;
    }
  }
  return err instanceof Error ? err.message : 'Error inesperado';
}
