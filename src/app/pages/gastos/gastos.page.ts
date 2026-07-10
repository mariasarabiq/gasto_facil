import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { IonicModule, AlertController, NavController } from '@ionic/angular';
import { RouterModule, Router } from '@angular/router'; 
import { GastosService } from '../../services/gastos.service';
import { CategoriasService } from '../../services/categoría.service'; // Inyectamos el servicio
import { SupabaseService } from '../../services/supabase.service'; 
import { Gasto } from '../../models/gastos.models';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline, 
  searchOutline, 
  ellipsisVertical, 
  calendarOutline, 
  wifiOutline, 
  medkitOutline, 
  carOutline, 
  cafeOutline, 
  gridOutline,
  addOutline,
  pencilOutline, 
  trashOutline,
  personOutline, 
  logOutOutline,
  flashOutline,   // Íconos actualizados
  busOutline,
  shirtOutline, 
  schoolOutline, 
  filmOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-gastos',
  templateUrl: './gastos.page.html',
  styleUrls: ['./gastos.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, FormsModule] 
})
export class GastosPage {
  private gastosService = inject(GastosService);
  private categoriasService = inject(CategoriasService); // Registramos el servicio
  private supabaseService = inject(SupabaseService); 
  private router = inject(Router);                   
  private alertCtrl = inject(AlertController); 
  private navCtrl = inject(NavController);     
  
  public gastosOriginales: Gasto[] = []; 
  public listaGastos: Gasto[] = []; 
  public listaCategorias: any[] = []; // Variable para guardar tus categorías de la BD

  public textoBusqueda: string = '';
  public categoriaSeleccionada: string = 'todas';
  public mesSeleccionado: string = '';
  public correoUsuario: string = 'Cargando...'; 

  constructor() {
    addIcons({
      personCircleOutline, searchOutline, ellipsisVertical, calendarOutline, 
      wifiOutline, medkitOutline, carOutline, cafeOutline, gridOutline, addOutline,
      pencilOutline, trashOutline, personOutline, logOutOutline,
      flashOutline, busOutline, shirtOutline, schoolOutline, filmOutline // Agregamos los nuevos
    });
  }

  ionViewWillEnter() {
    this.obtenerUsuario(); 
    this.cargarGastos();
  }

  async obtenerUsuario() {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (user && user.email) {
      this.correoUsuario = user.email.split('@')[0];
    }
  }

  async cerrarSesion() {
    const { error } = await this.supabaseService.client.auth.signOut();
    if (!error) {
      this.router.navigate(['/login'], { replaceUrl: true });
    } else {
      console.error('Error al cerrar sesión:', error.message);
    }
  }

  async cargarGastos() {
    try {
      // Descargamos los gastos y las categorías reales al mismo tiempo
      const [gastosDb, categoriasDb] = await Promise.all([
        this.gastosService.obtenerGastos(),
        this.categoriasService.obtenerCategorias()
      ]);

      this.gastosOriginales = gastosDb;
      this.listaCategorias = categoriasDb; // Guardamos las categorías
      this.listaGastos = [...this.gastosOriginales]; 
      
      this.aplicarFiltros(); 
    } catch (error) {
      console.error('Error al cargar la lista de gastos:', error);
    }
  }

  async handleRefresh(event: any) {
    await this.cargarGastos();
    event.target.complete();
  }

  aplicarFiltros() {
  this.listaGastos = this.gastosOriginales.filter(gasto => {
    const termino = this.textoBusqueda.toLowerCase();

    const coincideTexto =
      termino === '' ||
      (gasto.concepto && gasto.concepto.toLowerCase().includes(termino)) ||
      (gasto.establecimiento && gasto.establecimiento.toLowerCase().includes(termino));

    // 🔹 Compara por id o por nombre de categoría
    const categoria = this.listaCategorias.find(c => Number(c.id) === Number(gasto.categoria_id));
    const nombreCategoria = categoria ? categoria.nombre.toLowerCase() : '';

    const coincideCategoria =
      this.categoriaSeleccionada === 'todas' ||
      gasto.categoria_id.toString() === this.categoriaSeleccionada ||
      nombreCategoria === this.categoriaSeleccionada.toLowerCase();

    const coincideFecha =
      this.mesSeleccionado === '' ||
      (gasto.fecha && gasto.fecha.startsWith(this.mesSeleccionado));

    return coincideTexto && coincideCategoria && coincideFecha;
  });
}

  // ==============================================================
  // Funciones para editar y eliminar
  // ==============================================================

  editarGasto(gasto: Gasto) {
    this.navCtrl.navigateForward('/nuevo-gasto', {
      state: { gastoEditar: gasto }
    });
  }

  async eliminarGasto(gasto: Gasto) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar gasto',
      message: `¿Estás seguro de que deseas eliminar "${gasto.concepto}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive', 
          handler: async () => {
            try {
              if (gasto.id) {
                await this.gastosService.eliminarGasto(gasto.id);
                this.cargarGastos(); 
              }
            } catch (error) {
              console.error('Error al eliminar el gasto:', error);
            }
          }
        }
      ]
    });

    await alert.present();
  }

  // ==============================================================
  // Funciones actualizadas para leer desde la BD real
  // ==============================================================
  
  obtenerNombreCategoria(id: number): string {
    const cat = this.listaCategorias.find(c => Number(c.id) === Number(id));
    return cat ? cat.nombre : 'Otros';
  }

  obtenerClaseIcono(id: number): string {
    const cat = this.listaCategorias.find(c => Number(c.id) === Number(id));
    return cat?.clase_color || 'icon-otros';
  }

  // Reutiliza la clase_color (ej. icon-comida) y la convierte en badge-comida para el diseño
  obtenerClaseBadge(id: number): string {
    const cat = this.listaCategorias.find(c => Number(c.id) === Number(id));
    const claseOriginal = cat?.clase_color || 'icon-otros';
    return claseOriginal.replace('icon-', 'badge-');
  }

  obtenerNombreIcono(id: number): string {
    const cat = this.listaCategorias.find(c => Number(c.id) === Number(id));
    return cat?.icono || 'grid-outline';
  }
}