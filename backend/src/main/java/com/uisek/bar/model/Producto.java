package com.uisek.bar.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "productos")
@Data
public class Producto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;
    private String descripcion;
    private BigDecimal precio;
    private String categoria; // Bebidas, Comidas, Snacks, Postres

    @Column(name = "imagen_url")
    private String imagenUrl;
}