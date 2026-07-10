export interface Gasto {
  id: number;
  establecimiento?: string;
  concepto: string;
  monto: number;
  fecha: string;
  categoria_id: number;
  metodo_pago?: string;
  metodo_captura?: string;
  notas?: string;
  imagen_url?: string;
  created_at?: string;
}