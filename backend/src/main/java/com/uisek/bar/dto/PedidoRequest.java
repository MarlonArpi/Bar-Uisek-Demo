package com.uisek.bar.dto;

import lombok.Data;
import java.util.List;

@Data
public class PedidoRequest {
    private List<ItemRequest> items;

    @Data
    public static class ItemRequest {
        private Long productoId;
        private Integer cantidad;
    }
}