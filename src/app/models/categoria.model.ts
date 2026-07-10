export interface Categoria {
  id: number;
  nombre: string;
  icono?: string;
  created_at?: string;
  clase_color?: string; // <-- Agregamos esta línea para quitar el error
  user_id?: string;     // <-- Agregamos esta por si la necesitas después
}