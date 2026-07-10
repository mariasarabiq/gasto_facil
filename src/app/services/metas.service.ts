import { inject, Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Meta } from '../models/metas.models';

@Injectable({
  providedIn: 'root',
})
export class MetasService {
  private readonly supabaseService = inject(SupabaseService);

  async obtenerMetas(): Promise<Meta[]> {
    // 1. Obtener el usuario activo
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) return [];

    // 2. Pedir las metas filtradas por user_id
    const { data, error } = await this.supabaseService.client
      .from('metas')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha_limite', { ascending: true })
      .limit(10000);

    if (error) {
      console.error('Error al obtener las metas:', error.message);
      throw error;
    }
    return data ?? [];
  }

  async agregarMeta(meta: Omit<Meta, 'id' | 'created_at'>): Promise<Meta> {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('No se encontró un usuario autenticado para registrar la meta.');

    const metaConUsuario = {
      ...meta,
      user_id: user.id
    };

    const { data, error } = await this.supabaseService.client
      .from('metas')
      .insert(metaConUsuario)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

  async eliminarMeta(id: number): Promise<void> {
    const { error } = await this.supabaseService.client
      .from('metas')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error al eliminar la meta:', error.message);
      throw error;
    }
  }

  async obtenerMetaPorId(id: number): Promise<Meta> {
    const { data, error } = await this.supabaseService.client
      .from('metas')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async actualizarMeta(id: number, meta: Partial<Meta>): Promise<void> {
    const { error } = await this.supabaseService.client
      .from('metas')
      .update(meta)
      .eq('id', id);

    if (error) throw error;
  }
}
