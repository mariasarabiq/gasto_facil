import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController, NavController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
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
  selector: 'app-metas',
  templateUrl: './metas.page.html',
  styleUrls: ['./metas.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule]
})
export class MetasPage {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private navCtrl = inject(NavController);

  public correoUsuario: string = 'Cargando...';
  public textoBusqueda: string = '';
  public mesSeleccionado: string = '';
  public listaMetas: any[] = [];
  public metasOriginales: any[] = [];

  async ionViewWillEnter() {
    await this.obtenerUsuario();
    await this.cargarMetas();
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

  async cargarMetas() {
  const { data: metas, error } = await this.supabaseService.client
    .from('metas')
    .select('*')
    .order('fecha_limite', { ascending: true });

  if (error) {
    console.error('Error al cargar metas:', error.message);
    return;
  }

  // 🔹 Para cada meta, calcular cuánto se ha ahorrado
  for (const meta of metas) {
    const { data: ahorros, error: errorAhorros } = await this.supabaseService.client
      .from('ahorros')
      .select('monto')
      .eq('meta_id', meta.id);

    if (!errorAhorros && ahorros.length > 0) {
      meta.ahorrado = ahorros.reduce((total, a) => total + Number(a.monto), 0);
    } else {
      meta.ahorrado = 0;
    }
  }

  this.listaMetas = metas;
  this.metasOriginales = metas; // 🔹 Guardamos la lista original para filtro// 
}

  async handleRefresh(event: any) {
    await this.cargarMetas();
    event.target.complete();
  }

  aplicarFiltros() {
    // Extraemos solo el Año y el Mes (YYYY-MM) del calendario
    const mesFiltro = this.mesSeleccionado ? this.mesSeleccionado.substring(0, 7) : '';
    this.listaMetas = this.metasOriginales.filter(meta => {
      
      // Filtro por fecha exacta del mes basado en la fecha_limite
      let coincideFecha = true;
      if (mesFiltro !== '') {
        // Nos aseguramos de sacar el YYYY-MM de la fecha de la meta
        const fechaMeta = meta.fecha_limite ? meta.fecha_limite.substring(0, 7) : '';
        coincideFecha = (fechaMeta === mesFiltro);
      }
      return coincideFecha;
    });
  }

  // Función conectada al botón "Mostrar todas"
  limpiarFecha() {
    this.mesSeleccionado = ''; // Resetea la variable del calendario
    this.aplicarFiltros();     // Vuelve a llenar la lista con todas las metas
  }
}
