import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router, RouterModule } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline,
  searchOutline,
  ellipsisVertical,
} from 'ionicons/icons';

addIcons({
  personCircleOutline,
  searchOutline,
  ellipsisVertical,
});

@Component({
  selector: 'app-ahorro-resumen',
  templateUrl: './ahorro-resumen.page.html',
  styleUrls: ['./ahorro-resumen.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule]
})
export class AhorroResumenPage {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  public listaMetas: any[] = [];
  public totalAhorrado: number = 0;
  public totalObjetivo: number = 0;
  public porcentajeTotal: number = 0;
  public correoUsuario: string = 'Cargando...';
  public colores: string[] = ['#4CAF50', '#FF9800', '#2196F3', '#9C27B0', '#F44336'];


  async ionViewWillEnter() {
    await this.obtenerUsuario();
    await this.cargarResumen();
  }

  async obtenerUsuario() {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (user?.email) {
      this.correoUsuario = user.email.split('@')[0];
    }
  }

  async cerrarSesion() {
    await this.supabaseService.client.auth.signOut();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  async handleRefresh(event: any) {
    await this.cargarResumen();
    event.target.complete();
  }


  async cargarResumen() {
    try {
      // 🔹 Obtener todas las metas
      const { data: metas, error: errorMetas } = await this.supabaseService.client
        .from('metas')
        .select('*')
        .order('fecha_limite', { ascending: true });

      if (errorMetas) throw errorMetas;

      // 🔹 Calcular el total ahorrado por cada meta
      for (const meta of metas) {
        const { data: ahorros, error: errorAhorros } = await this.supabaseService.client
          .from('ahorros')
          .select('monto')
          .eq('meta_id', meta.id);

        if (errorAhorros) throw errorAhorros;

        const totalMeta = ahorros?.reduce((sum, a) => sum + Number(a.monto), 0) || 0;
        meta.ahorrado = totalMeta;
      }

      // 🔹 Calcular totales generales
      this.listaMetas = metas;
      this.totalAhorrado = metas.reduce((sum, m) => sum + m.ahorrado, 0);
      this.totalObjetivo = metas.reduce((sum, m) => sum + Number(m.monto_objetivo), 0);
      this.porcentajeTotal = this.totalObjetivo
        ? (this.totalAhorrado / this.totalObjetivo) * 100
        : 0;

    } catch (error: any) {
      console.error('Error al cargar resumen:', error.message);
    }
  }

}



