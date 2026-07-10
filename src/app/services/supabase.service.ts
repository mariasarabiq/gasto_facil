import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private readonly supabase: SupabaseClient;

  constructor() { 
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  async notificarPorWhatsApp(numeroDestino: string, texto: string) {
    const { data, error } = await this.supabase.functions.invoke('enviar-whatsapp', {
      body: { 
        numero: numeroDestino, 
        mensaje: texto 
      }
    });

    if (error) {
      console.error('Error al enviar WhatsApp:', error);
    } else {
      console.log('Mensaje enviado con éxito:', data);
    }
  }
}