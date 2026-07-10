import { inject, Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Ahorro } from '../models/ahorro.models';

@Injectable({
  providedIn: 'root',
})
export class AhorrosService {
  private readonly supabaseService = inject(SupabaseService);

  async obtenerAhorros(): Promise<Ahorro[]> {
    // 1. Obtener el usuario que tiene la sesión activa
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) return [];

    // 2. Pedir los ahorros filtrando por el user_id
    const { data, error } = await this.supabaseService.client
      .from('ahorros')
      .select('*')
      .eq('user_id', user.id) // Filtro multiusuario
      .order('fecha', { ascending: false })
      .limit(10000);

    if (error) {
      console.error('Error al obtener los ahorros:', error.message);
      throw error;
    }
    return data ?? [];
  }

  async agregarAhorro(ahorro: Omit<Ahorro, 'id' | 'created_at' | 'user_id'>): Promise<Ahorro> {
    // 1. Obtener el usuario autenticado
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('No se encontró un usuario autenticado para registrar el ahorro.');

    // 2. Inyectar el id del usuario
    const ahorroConUsuario = {
      ...ahorro,
      user_id: user.id
    };

    const { data, error } = await this.supabaseService.client
      .from('ahorros')
      .insert(ahorroConUsuario)
      .select('*')
      .single();

    if (error) throw error;

    // 3. Validar si el ahorro pertenece a una meta para revisar si ya se cumplió
    if (data.meta_id) {
      await this.verificarMetaCumplida(data.meta_id, user.id);
    }

    return data;
  }

  async eliminarAhorro(id: string): Promise<void> {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('No hay sesión activa.');

    const { error } = await this.supabaseService.client
      .from('ahorros')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id); // Doble candado

    if (error) {
      console.error('Error al eliminar el ahorro:', error.message);
      throw error;
    }
  }

  async obtenerAhorroPorId(id: string): Promise<Ahorro> {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('No hay sesión activa.');

    const { data, error } = await this.supabaseService.client
      .from('ahorros')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id) // Doble candado
      .single();

    if (error) throw error;
    return data;
  }

  async actualizarAhorro(id: string, ahorro: Partial<Ahorro>): Promise<void> {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) throw new Error('No hay sesión activa.');

    const { error } = await this.supabaseService.client
        .from('ahorros')
        .update(ahorro)
        .eq('id', id)
        .eq('user_id', user.id); // Doble candado

    if (error) {
        console.error('Error al actualizar el ahorro:', error.message);
        throw error;
    }
  }

  // Función privada para evaluar la meta y enviar el mensaje
  private async verificarMetaCumplida(metaId: number, userId: string) {
    // 1. Obtener la información de la meta
    const { data: meta, error: errorMeta } = await this.supabaseService.client
      .from('metas')
      .select('nombre, monto_objetivo')
      .eq('id', metaId)
      .single();

    if (errorMeta || !meta) return;

    // 2. Obtener todos los ahorros de esa meta para sumarlos
    const { data: ahorrosMeta, error: errorAhorros } = await this.supabaseService.client
      .from('ahorros')
      .select('monto')
      .eq('meta_id', metaId)
      .eq('user_id', userId);

    if (errorAhorros || !ahorrosMeta) return;

    // 3. Sumar los montos
    const totalAhorrado = ahorrosMeta.reduce((sum, a) => sum + Number(a.monto), 0);

    // 4. Evaluar si se alcanzó o superó el objetivo
    if (totalAhorrado >= Number(meta.monto_objetivo)) {
      const { data: { user } } = await this.supabaseService.client.auth.getUser();
      const numeroDestino = user?.user_metadata?.['telefono'];

      if (numeroDestino) {
        const mensaje = `¡Felicidades! 🎉 Acabas de alcanzar el 100% de tu meta "${meta.nombre}". Ya tienes ahorrado $${totalAhorrado}, superando tu objetivo de $${meta.monto_objetivo}.`;
        
        await this.supabaseService.notificarPorWhatsApp(numeroDestino, mensaje);
      } else {
        console.warn('Meta cumplida, pero el usuario no tiene un número de teléfono registrado.');
      }
    }
  }
}