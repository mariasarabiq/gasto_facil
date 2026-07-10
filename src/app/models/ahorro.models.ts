export interface Ahorro {
  id: number;
  user_id: string;
  concepto: string;
  monto: number;
  fecha: string;
  meta_id?: number;
  notes?: string;
}
