import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ItemCarrito, PedidoConfirmado, Producto } from '../models/bar.models';

@Injectable({ providedIn: 'root' })
export class BarService {
  private http = inject(HttpClient);

  // Detecta automáticamente si corre en GitHub Codespaces o en local
  private apiUrl = window.location.hostname.includes('github.dev')
    ? window.location.origin.replace('-4200.', '-8080.') + '/api'
    : 'http://localhost:8080/api';

  private carritoSubject = new BehaviorSubject<ItemCarrito[]>([]);
  carrito$ = this.carritoSubject.asObservable();

  getProductos(categoria?: string): Observable<Producto[]> {
    const url = categoria && categoria !== 'Todos'
      ? `${this.apiUrl}/productos?categoria=${encodeURIComponent(categoria)}`
      : `${this.apiUrl}/productos`;
    return this.http.get<Producto[]>(url);
  }

  getCarritoActual(): ItemCarrito[] {
    return this.carritoSubject.value;
  }

  agregarProducto(producto: Producto, cantidad: number = 1): void {
    const actual = [...this.carritoSubject.value];
    const index = actual.findIndex(i => i.producto.id === producto.id);
    if (index > -1) {
      actual[index] = { ...actual[index], cantidad: actual[index].cantidad + cantidad };
    } else {
      actual.push({ producto, cantidad });
    }
    this.carritoSubject.next(actual);
  }

  actualizarCantidad(productoId: number, delta: number): void {
    const actual = [...this.carritoSubject.value];
    const index = actual.findIndex(i => i.producto.id === productoId);
    if (index > -1) {
      const nuevaCantidad = actual[index].cantidad + delta;
      if (nuevaCantidad <= 0) {
        actual.splice(index, 1);
      } else {
        actual[index] = { ...actual[index], cantidad: nuevaCantidad };
      }
      this.carritoSubject.next(actual);
    }
  }

  eliminarProducto(productoId: number): void {
    const filtrado = this.carritoSubject.value.filter(i => i.producto.id !== productoId);
    this.carritoSubject.next(filtrado);
  }

  getTotal(): number {
    return this.carritoSubject.value.reduce(
      (acc, item) => acc + item.producto.precio * item.cantidad,
      0
    );
  }

  getCantidadTotalItems(): number {
    return this.carritoSubject.value.reduce((acc, item) => acc + item.cantidad, 0);
  }

  confirmarPedido(): Observable<PedidoConfirmado> {
    const items = this.carritoSubject.value.map(i => ({
      productoId: i.producto.id,
      cantidad: i.cantidad
    }));

    return this.http.post<PedidoConfirmado>(`${this.apiUrl}/pedidos`, { items }).pipe(
      tap(() => {
        localStorage.setItem('ultimo_pedido_uisek', JSON.stringify(this.carritoSubject.value));
        this.carritoSubject.next([]);
      })
    );
  }

  tieneUltimoPedido(): boolean {
    return !!localStorage.getItem('ultimo_pedido_uisek');
  }

  pedirDeNuevo(): boolean {
    const guardado = localStorage.getItem('ultimo_pedido_uisek');
    if (!guardado) return false;
    const items: ItemCarrito[] = JSON.parse(guardado);
    if (items.length > 0) {
      this.carritoSubject.next(items);
      return true;
    }
    return false;
  }
}