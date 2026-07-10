import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GastosService } from '../../services/gastos.service';
import { CategoriasService } from '../../services/categoría.service';
import { SupabaseService } from '../../services/supabase.service';
import { Gasto } from '../../models/gastos.models';
import { addIcons } from 'ionicons';
import { 
  notificationsOutline, personCircleOutline, trendingUpOutline,
  calendarOutline, receiptOutline, restaurantOutline, scanOutline,
  chevronForwardOutline, chevronBackOutline, cartOutline, busOutline,
  cafeOutline, gridOutline, flashOutline, medkitOutline, addOutline,
  personOutline, logOutOutline, shirtOutline, schoolOutline, filmOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, FormsModule]
})
export class InicioPage implements OnInit {
  private gastosService = inject(GastosService);
  private categoriasService = inject(CategoriasService);
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);

  public gastosRecientes: Gasto[] = [];
  public listaCategorias: any[] = [];
  public correoUsuario: string = 'Cargando...';

  public totalMes: number = 0;
  public gastoHoy: number = 0;
  public totalTransacciones: number = 0;
  public topCategoria: string = 'Ninguna';


  public mesSeleccionado: Date = new Date();
  public nombreMes: string = '';
  public segmentValue: string = 'inicio';


  constructor() {
    addIcons({
      notificationsOutline, personCircleOutline, trendingUpOutline,
      calendarOutline, receiptOutline, restaurantOutline, scanOutline,
      chevronForwardOutline, chevronBackOutline, cartOutline, busOutline,
      cafeOutline, gridOutline, flashOutline, medkitOutline, addOutline,
      personOutline, logOutOutline, shirtOutline, schoolOutline, filmOutline
    });
  }

  ngOnInit() {
    this.obtenerUsuario();
    this.cargarDatos();
  }

  ionViewWillEnter() {
    this.cargarDatos();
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

  cambiarMes(delta: number) {
    const nuevaFecha = new Date(this.mesSeleccionado);
    nuevaFecha.setMonth(nuevaFecha.getMonth() + delta);
    this.mesSeleccionado = nuevaFecha;
    this.cargarDatos();
  }

  async cargarDatos() {
    try {
      const [todosLosGastos, categoriasDb] = await Promise.all([
        this.gastosService.obtenerGastos(),
        this.categoriasService.obtenerCategorias()
      ]);
      
      this.listaCategorias = categoriasDb; // 🔹 categorías dinámicas por usuario

      const año = this.mesSeleccionado.getFullYear();
      const mes = String(this.mesSeleccionado.getMonth() + 1).padStart(2, '0');
      const mesActualStr = `${año}-${mes}`;

      const opcionesFormato: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
      this.nombreMes = this.mesSeleccionado.toLocaleDateString('es-MX', opcionesFormato);

      const gastosDelMes = todosLosGastos.filter(g => g.fecha.startsWith(mesActualStr));
      
      this.gastosRecientes = gastosDelMes.slice(0, 3);
      this.totalMes = gastosDelMes.reduce((sum, g) => sum + Number(g.monto), 0);
      this.totalTransacciones = gastosDelMes.length;

      const hoyReal = new Date();
      const añoReal = hoyReal.getFullYear();
      const mesReal = String(hoyReal.getMonth() + 1).padStart(2, '0');
      const diaReal = String(hoyReal.getDate()).padStart(2, '0');
      const fechaHoyStr = `${añoReal}-${mesReal}-${diaReal}`;

      this.gastoHoy = todosLosGastos
        .filter(g => g.fecha === fechaHoyStr)
        .reduce((sum, g) => sum + Number(g.monto), 0);

      this.calcularCategoriaTop(gastosDelMes);

    } catch (error) {
      console.error('Error al cargar la información de inicio:', error);
    }
  }

  private calcularCategoriaTop(gastos: Gasto[]) {
    if (gastos.length === 0) {
      this.topCategoria = 'Ninguna';
      return;
    }

    const acumuladoPorCategoria: Record<number, number> = {};
    gastos.forEach(g => {
      acumuladoPorCategoria[g.categoria_id] = (acumuladoPorCategoria[g.categoria_id] || 0) + Number(g.monto);
    });

    let montoMaximo = 0;
    let idCategoriaTop = 0; 

    for (const id in acumuladoPorCategoria) {
      if (acumuladoPorCategoria[id] > montoMaximo) {
        montoMaximo = acumuladoPorCategoria[id];
        idCategoriaTop = Number(id);
      }
    }

    this.topCategoria = this.obtenerNombreCategoria(idCategoriaTop);
  }

  obtenerNombreCategoria(id: number): string {
    const cat = this.listaCategorias.find(c => Number(c.id) === Number(id));
    return cat ? cat.nombre : 'Otros';
  }

  obtenerNombreIcono(id: number): string {
    const cat = this.listaCategorias.find(c => Number(c.id) === Number(id));
    return cat?.icono || 'grid-outline';
  }

  obtenerClaseIcono(id: number): string {
    const cat = this.listaCategorias.find(c => Number(c.id) === Number(id));
    return cat?.clase_color || 'icon-otros';
  }

  async handleRefresh(event: any) {
    await this.cargarDatos();
    event.target.complete();
  }

  onSegmentChanged(event: any) {
    const valor = event.detail.value;
    if (valor === 'inicio') {
      this.router.navigate(['/inicio']);
    } else if (valor === 'ahorro') {
      this.router.navigate(['/tabs-ahorro/ahorro-inicio']);
    }
  }

  irAhorro() {
  this.router.navigate(['/tabs-ahorro/ahorro-inicio']);
}

}
