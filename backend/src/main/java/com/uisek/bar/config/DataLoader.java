package com.uisek.bar.config;

import com.uisek.bar.model.Producto;
import com.uisek.bar.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final ProductoRepository productoRepo;

    @Override
    public void run(String... args) {
        if (productoRepo.count() == 0) {
            Producto p1 = new Producto();
            p1.setNombre("Jugo natural");
            p1.setDescripcion("Jugo de naranja recién exprimido");
            p1.setPrecio(new BigDecimal("1.50"));
            p1.setCategoria("Bebidas");
            p1.setImagenUrl("https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400");

            Producto p2 = new Producto();
            p2.setNombre("Café");
            p2.setDescripcion("Café pasado tradicional ecuatoriano");
            p2.setPrecio(new BigDecimal("1.00"));
            p2.setCategoria("Bebidas");
            p2.setImagenUrl("https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400");

            Producto p3 = new Producto();
            p3.setNombre("Sándwich de pollo");
            p3.setDescripcion("Pollo, lechuga y tomate fresco en pan tostado.");
            p3.setPrecio(new BigDecimal("2.50"));
            p3.setCategoria("Comidas");
            p3.setImagenUrl("https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400");

            Producto p4 = new Producto();
            p4.setNombre("Empanada de queso");
            p4.setDescripcion("Empanada horneada rellena de queso fresco");
            p4.setPrecio(new BigDecimal("1.25"));
            p4.setCategoria("Snacks");
            p4.setImagenUrl("https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400");

            Producto p5 = new Producto();
            p5.setNombre("Brownie de chocolate");
            p5.setDescripcion("Brownie tibio con chispas de chocolate");
            p5.setPrecio(new BigDecimal("1.75"));
            p5.setCategoria("Postres");
            p5.setImagenUrl("https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400");

            productoRepo.saveAll(List.of(p1, p2, p3, p4, p5));
        }
    }
}