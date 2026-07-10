import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const supabaseService = inject(SupabaseService);
  const router = inject(Router);

  // Verificamos si existe una sesión activa en Supabase
  const { data } = await supabaseService.client.auth.getSession();

  if (data.session) {
    // Si hay sesión, lo dejamos pasar a la pantalla que pidió
    return true;
  } else {
    // Si no hay sesión, lo regresamos a la fuerza al login
    router.navigate(['/login'], { replaceUrl: true });
    return false;
  }
};