export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  imagenUrl: string;
}

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export interface PedidoConfirmado {
  id: number;
  codigoOrden: string;
  total: number;
  horaRetiro: string;
  items: {
    id: number;
    producto: Producto;
    cantidad: number;
    precioUnitario: number;
  }[];
}