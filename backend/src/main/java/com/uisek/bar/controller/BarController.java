package com.uisek.bar.controller;

import com.uisek.bar.dto.PedidoRequest;
import com.uisek.bar.model.DetallePedido;
import com.uisek.bar.model.Pedido;
import com.uisek.bar.model.Producto;
import com.uisek.bar.repository.PedidoRepository;
import com.uisek.bar.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class BarController {

    private final ProductoRepository productoRepo;
    private final PedidoRepository pedidoRepo;

    @GetMapping("/productos")
    public List<Producto> listarProductos(@RequestParam(required = false) String categoria) {
        if (categoria != null && !categoria.isBlank() && !categoria.equalsIgnoreCase("Todos")) {
            return productoRepo.findByCategoriaIgnoreCase(categoria);
        }
        return productoRepo.findAll();
    }

    @PostMapping("/pedidos")
    public Pedido crearPedido(@RequestBody PedidoRequest request) {
        Pedido pedido = new Pedido();
        int num = new Random().nextInt(90) + 10;
        pedido.setCodigoOrden("#A-" + num);

        // Hora de Ecuador (America/Guayaquil) + 15 minutos estimados de preparación
        LocalTime retiro = LocalTime.now(ZoneId.of("America/Guayaquil")).plusMinutes(15);
        pedido.setHoraRetiro(retiro.format(DateTimeFormatter.ofPattern("hh:mm a")));

        BigDecimal total = BigDecimal.ZERO;
        for (PedidoRequest.ItemRequest itemReq : request.getItems()) {
            Producto prod = productoRepo.findById(itemReq.getProductoId())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado"));

            DetallePedido detalle = new DetallePedido();
            detalle.setPedido(pedido);
            detalle.setProducto(prod);
            detalle.setCantidad(itemReq.getCantidad());
            detalle.setPrecioUnitario(prod.getPrecio());

            pedido.getItems().add(detalle);
            total = total.add(prod.getPrecio().multiply(BigDecimal.valueOf(itemReq.getCantidad())));
        }

        pedido.setTotal(total);
        return pedidoRepo.save(pedido);
    }
}