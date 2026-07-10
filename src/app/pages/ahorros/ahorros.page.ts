import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController, NavController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service';
import { Ahorro } from '../../models/ahorro.models';
import { AhorrosService } from '../../services/ahorros.service';
import { MetasService } from '../../services/metas.service';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline,
  searchOutline,
  ellipsisVertical,
  pencilOutline,
  trashOutline,
} from 'ionicons/icons';

addIcons({
  personCircleOutline,
  searchOutline,
  ellipsisVertical,
  pencilOutline,
  trashOutline,
});

@Component({
  selector: 'app-ahorros',
  templateUrl: './ahorros.page.html',
  styleUrls: ['./ahorros.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule]
})
export class AhorrosPage {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private navCtrl = inject(NavController);
  private ahorrosService = inject(AhorrosService);
  private metasService = inject(MetasService);
  public correoUsuario: string = 'Cargando...';
  public textoBusqueda: string = '';
  public mesSeleccionado: string = '';
  public listaAhorros: any[] = [];
  public ahorrosOriginales: any[] = [];
  public metas: any[] = [];

  async ionViewWillEnter() {
    await this.obtenerUsuario();
    await this.cargarAhorros();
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

  async cargarAhorros() {
  try {
    // Descargamos los ahorros y las metas al mismo tiempo
    const [ahorrosDb, metasDb] = await Promise.all([
      this.ahorrosService.obtenerAhorros(),
      this.metasService.obtenerMetas()
    ]);

    this.ahorrosOriginales = ahorrosDb;  
    this.metas = metasDb;                 
    this.listaAhorros = [...this.ahorrosOriginales]; // 🔹 copia para mostrar

    this.aplicarFiltros(); // 🔹 aplica filtros iniciales
  } catch (error) {
    console.error('Error al cargar la lista de ahorros:', error);
  }
}

  async handleRefresh(event: any) {
    await this.cargarAhorros();
    event.target.complete();
  }

  aplicarFiltros() {
  const termino = (this.textoBusqueda || '').toLowerCase();
  
  // Extraemos solo el Año y el Mes (YYYY-MM) del calendario
  const mesFiltro = this.mesSeleccionado ? this.mesSeleccionado.substring(0, 7) : '';

  this.listaAhorros = this.ahorrosOriginales.filter(a => {
    // 1. Filtro por búsqueda de texto
    const coincideTexto = termino === '' || 
      (a.concepto && a.concepto.toLowerCase().includes(termino));

    // 2. Filtro por fecha exacta del mes
    let coincideFecha = true;
    if (mesFiltro !== '') {
      // Nos aseguramos de sacar el YYYY-MM de la fecha del ahorro también
      const fechaAhorro = a.fecha ? a.fecha.substring(0, 7) : '';
      coincideFecha = (fechaAhorro === mesFiltro);
    }

    // El ahorro debe cumplir ambos requisitos para mostrarse
    return coincideTexto && coincideFecha;
  });
}

// Nueva función que conectamos al botón del HTML
limpiarFecha() {
  this.mesSeleccionado = ''; // Resetea la variable
  this.aplicarFiltros();     // Vuelve a aplicar la lista completa
}

  editarAhorro(ahorro: Ahorro) {
    this.navCtrl.navigateForward('/nuevo-ahorro', {
      state: { ahorroEditar: ahorro }
    });
  }

  async eliminarAhorro(ahorro: Ahorro) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar ahorro',
      message: `¿Seguro que deseas eliminar "${ahorro.concepto}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await this.supabaseService.client.from('ahorros').delete().eq('id', ahorro.id);
            this.cargarAhorros();
          }
        }
      ]
    });
    await alert.present();
  }  
}