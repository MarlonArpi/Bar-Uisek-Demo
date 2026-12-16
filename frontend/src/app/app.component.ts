import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BarService } from './services/bar.service';
import { ItemCarrito, PedidoConfirmado, Producto } from './models/bar.models';

type VistaApp = 'catalogo' | 'detalle' | 'carrito' | 'confirmacion';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  barService = inject(BarService);

  vistaActual: VistaApp = 'catalogo';
  categorias: string[] = ['Todos', 'Bebidas', 'Comidas', 'Snacks', 'Postres'];
  categoriaActiva: string = 'Todos';
  busqueda: string = '';

  productos: Producto[] = [];
  cargando: boolean = true;
  errorConexion: string = '';

  productoSeleccionado: Producto | null = null;
  cantidadDetalle: number = 1;

  carrito: ItemCarrito[] = [];
  enviandoPedido: boolean = false;
  pedidoConfirmado: PedidoConfirmado | null = null;
  toastMensaje: string = '';

  ngOnInit(): void {
    this.cargarProductos();
    this.barService.carrito$.subscribe(items => {
      this.carrito = items;
    });
  }

  cargarProductos(): void {
    this.cargando = true;
    this.errorConexion = '';
    this.barService.getProductos(this.categoriaActiva).subscribe({
      next: (data) => {
        this.productos = data;
        this.cargando = false;
      },
      error: () => {
        this.errorConexion = 'No se pudo conectar con el servidor (puerto 8080).';
        this.cargando = false;
      }
    });
  }

  get productosFiltrados(): Producto[] {
    const term = this.busqueda.trim().toLowerCase();
    if (!term) return this.productos;
    return this.productos.filter(p =>
      p.nombre.toLowerCase().includes(term) ||
      p.descripcion.toLowerCase().includes(term)
    );
  }

  seleccionarCategoria(cat: string): void {
    this.categoriaActiva = cat;
    this.cargarProductos();
  }

  abrirDetalle(prod: Producto): void {
    this.productoSeleccionado = prod;
    this.cantidadDetalle = 1;
    this.vistaActual = 'detalle';
  }

  agregarRapido(event: Event, prod: Producto): void {
    event.stopPropagation();
    this.barService.agregarProducto(prod, 1);
    this.mostrarToast(`+1 ${prod.nombre} agregado`);
  }

  agregarDesdeDetalle(): void {
    if (!this.productoSeleccionado) return;
    this.barService.agregarProducto(this.productoSeleccionado, this.cantidadDetalle);
    this.mostrarToast(`${this.cantidadDetalle}x ${this.productoSeleccionado.nombre} al carrito`);
    this.vistaActual = 'catalogo';
  }

  irACarrito(): void {
    this.vistaActual = 'carrito';
  }

  volverCatalogo(): void {
    this.vistaActual = 'catalogo';
  }

  confirmarOrden(): void {
    if (this.carrito.length === 0 || this.enviandoPedido) return;
    this.enviandoPedido = true;
    this.barService.confirmarPedido().subscribe({
      next: (res) => {
        this.pedidoConfirmado = res;
        this.enviandoPedido = false;
        this.vistaActual = 'confirmacion';
      },
      error: () => {
        this.enviandoPedido = false;
        this.mostrarToast('Error al procesar el pedido');
      }
    });
  }

  repetirUltimoPedido(): void {
    if (this.barService.pedirDeNuevo()) {
      this.vistaActual = 'carrito';
      this.mostrarToast('Último pedido cargado en tu carrito');
    }
  }

  private mostrarToast(msg: string): void {
    this.toastMensaje = msg;
    setTimeout(() => {
      this.toastMensaje = '';
    }, 2200);
  }
}