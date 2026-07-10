import { inject, Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Gasto } from '../models/gastos.models';

@Injectable({
  providedIn: 'root',
})
export class GastosService {
  private readonly supabaseService = inject(SupabaseService);

async obtenerGastos(): Promise<Gasto[]> {
    // 1. Obtener el usuario que tiene la sesión activa en este momento
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    
    // Si por alguna razón no hay usuario, devolvemos una lista vacía de inmediato
    if (!user) return [];

    // 2. Pedir los gastos pero filtrando estrictamente por el user_id del usuario conectado
    const { data, error } = await this.supabaseService.client
      .from('gastos')
      .select('*')
      .eq('user_id', user.id) // <--- Este es el filtro multiusuario clave
      .order('fecha', { ascending: false })
      .limit(10000);
    
    if (error) {
      console.error('Error al obtener los gastos:', error.message);
      throw error;
    }
    return data ?? [];
  }

  async agregarGasto(gasto: Omit<Gasto, 'id' | 'created_at'>): Promise<Gasto> {
    // 1. Obtener el usuario actual para saber a quién asignarle el nuevo gasto
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('No se encontró un usuario autenticado para registrar el gasto.');

    // 2. Inyectar el id del usuario dentro del objeto del gasto antes de mandarlo a la base de datos
    const gastoConUsuario = {
      ...gasto,
      user_id: user.id
    };

    const { data, error } = await this.supabaseService.client
      .from('gastos')
      .insert(gastoConUsuario)
      .select('*')
      .single();

    if (error) {
      throw error;
    }
    return data;
  }

  async eliminarGasto(id: number): Promise<void> {
    const { error } = await this.supabaseService.client
      .from('gastos')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error al eliminar el gasto:', error.message);
      throw error;
    }
  }

  async obtenerGastoPorId(id: number): Promise<Gasto> {
    const { data, error } = await this.supabaseService.client
      .from('gastos')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }
  
  async actualizarGasto(id: number, gasto: Partial<Gasto>): Promise<void> {
    const { error } = await this.supabaseService.client
      .from('gastos')
      .update(gasto)
      .eq('id', id);

    if (error) throw error;
  }
  
}