import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';
import { addIcons } from 'ionicons';
import {
  personCircleOutline, personOutline, logOutOutline,
  chevronBackOutline, chevronForwardOutline,
  calendarOutline, receiptOutline, cashOutline,
  addOutline, trophyOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-ahorro-inicio',
  templateUrl: './ahorro-inicio.page.html',
  styleUrls: ['./ahorro-inicio.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, FormsModule]
})
export class AhorroInicioPage implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);

  public correoUsuario: string = 'Cargando...';

  // Variables dinámicas para métricas
  public totalMes: number = 0;
  public gastoHoy: number = 0;
  public totalTransacciones: number = 0;
  public topCategoria: string = 'Ninguna';

  public mesSeleccionado: Date = new Date();
  public nombreMes: string = '';

  public ahorrosRecientes: any[] = [];
  public metas: any[] = []; // 🔹 Para mostrar metas registradas

  constructor() {
    addIcons({
      personCircleOutline, personOutline, logOutOutline,
      chevronBackOutline, chevronForwardOutline,
      calendarOutline, receiptOutline, cashOutline,
      addOutline, trophyOutline
    });
  }

  ngOnInit() {
    this.obtenerUsuario();
    this.cargarDatos();
    this.cargarMetas(); // 🔹 Cargar metas al iniciar
  }

  ionViewWillEnter() {
    this.cargarDatos();
    this.cargarMetas();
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
      // 1. Obtenemos el usuario actual
      const { data: { user } } = await this.supabaseService.client.auth.getUser();
      if (!user) return; // Si no hay usuario, detenemos la función

      // 2. Agregamos el filtro .eq('user_id', user.id)
      const { data: todosLosAhorros, error } = await this.supabaseService.client
        .from('ahorros')
        .select('*')
        .eq('user_id', user.id)
        .order('fecha', { ascending: false });

      if (error) {
        console.error('Error al cargar ahorros:', error.message);
        return;
      }

      const año = this.mesSeleccionado.getFullYear();
      const mes = String(this.mesSeleccionado.getMonth() + 1).padStart(2, '0');
      const mesActualStr = `${año}-${mes}`;

      const opcionesFormato: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
      this.nombreMes = this.mesSeleccionado.toLocaleDateString('es-MX', opcionesFormato);

      const ahorrosDelMes = todosLosAhorros.filter(a => a.fecha.startsWith(mesActualStr));

      this.ahorrosRecientes = ahorrosDelMes.slice(0, 3);
      this.totalMes = ahorrosDelMes.reduce((sum, a) => sum + Number(a.monto), 0);
      this.totalTransacciones = ahorrosDelMes.length;

      const hoyReal = new Date();
      const añoReal = hoyReal.getFullYear();
      const mesReal = String(hoyReal.getMonth() + 1).padStart(2, '0');
      const diaReal = String(hoyReal.getDate()).padStart(2, '0');
      const fechaHoyStr = `${añoReal}-${mesReal}-${diaReal}`;

      this.gastoHoy = todosLosAhorros
        .filter(a => a.fecha === fechaHoyStr)
        .reduce((sum, a) => sum + Number(a.monto), 0);

      this.calcularCategoriaTop(ahorrosDelMes);

    } catch (error) {
      console.error('Error al cargar datos de ahorro:', error);
    }
  }

  async cargarMetas() {
    try {
      // 1. Obtenemos el usuario actual
      const { data: { user } } = await this.supabaseService.client.auth.getUser();
      if (!user) return;

      // 2. Agregamos el filtro .eq('user_id', user.id)
      const { data, error } = await this.supabaseService.client
        .from('metas')
        .select('id, nombre, monto_objetivo, fecha_limite')
        .eq('user_id', user.id)
        .order('fecha_limite', { ascending: true });

      if (!error) {
        this.metas = data;
      } else {
        console.error('Error al cargar metas:', error.message);
      }
    } catch (error) {
      console.error('Error al cargar metas:', error);
    }
  }

  private calcularCategoriaTop(ahorros: any[]) {
    if (ahorros.length === 0) {
      this.topCategoria = 'Ninguna';
      return;
    }

    const acumuladoPorCategoria: Record<number, number> = {};
    ahorros.forEach(a => {
      acumuladoPorCategoria[a.categoria_id] = (acumuladoPorCategoria[a.categoria_id] || 0) + Number(a.monto);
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
    if (id === 0) return 'Otros';
    return 'Categoría ' + id;
  }

  obtenerNombreIcono(id: number): string {
    return 'wallet-outline'; // puedes mapear según tu tabla de categorías
  }

  obtenerClaseIcono(id: number): string {
    return 'icon-verde';
  }

  async handleRefresh(event: any) {
    await this.cargarDatos();
    await this.cargarMetas();
    event.target.complete();
  }

  onSegmentChanged(event: any) {
    const valor = event.detail.value;
    if (valor === 'inicio') {
      this.router.navigate(['/inicio']);
    } else if (valor === 'ahorro') {
      this.router.navigate(['/ahorro-inicio']);
    }
  }
}
