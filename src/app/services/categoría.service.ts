import { inject, Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Categoria } from '../models/categoria.model';

@Injectable({
  providedIn: 'root',
})
export class CategoriasService {
  private readonly supabaseService = inject(SupabaseService);
  
  // Semáforo para evitar la creación duplicada
  private promesaCreacion: Promise<Categoria[]> | null = null;

  async obtenerCategorias(): Promise<Categoria[]> {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    
    if (!user) return [];

    const { data, error } = await this.supabaseService.client
      .from('categorias')
      .select('*')
      .eq('user_id', user.id) 
      .order('nombre', { ascending: true });
    
    if (error) {
      console.error('Error al obtener las categorías:', error.message);
      throw error;
    }

    // Si la base de datos está vacía para este usuario
    if (!data || data.length === 0) {
      
      // Si el semáforo está en rojo (ya se están creando), esperamos
      if (this.promesaCreacion) {
        return await this.promesaCreacion;
      }
      
      // Si el semáforo está en verde, bloqueamos e iniciamos la creación
      this.promesaCreacion = this.crearCategoriasPorDefecto(user.id);
      const nuevasCategorias = await this.promesaCreacion;
      
      // Levantamos el semáforo cuando termine
      this.promesaCreacion = null;
      
      return nuevasCategorias;
    }

    return data ?? [];
  }

  // Función que genera las 3 categorías solicitadas
  private async crearCategoriasPorDefecto(userId: string): Promise<Categoria[]> {
    const categoriasBase = [
      { nombre: 'Servicios', icono: 'flash-outline', clase_color: 'icon-servicios', user_id: userId },
      { nombre: 'Transporte', icono: 'bus-outline', clase_color: 'icon-transporte', user_id: userId },
      { nombre: 'Comida', icono: 'cafe-outline', clase_color: 'icon-comida', user_id: userId }
    ];

    const { data, error } = await this.supabaseService.client
      .from('categorias')
      .insert(categoriasBase)
      .select('*');

    if (error) {
      console.error('Error al inyectar categorías por defecto:', error.message);
      return [];
    }

    return data ?? [];
  }

  async obtenerCategoriaPorId(id: number): Promise<Categoria> {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('Usuario no autenticado');

    const { data, error } = await this.supabaseService.client
      .from('categorias')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id) 
      .single();

    if (error) throw error;
    return data;
  }

  async agregarCategoria(categoria: Partial<Categoria>): Promise<Categoria> {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('Usuario no autenticado');

    const nuevaCategoria = {
      ...categoria,
      user_id: user.id
    };

    const { data, error } = await this.supabaseService.client
      .from('categorias')
      .insert(nuevaCategoria)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }
}