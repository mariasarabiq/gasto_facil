import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, NavController } from '@ionic/angular';
import { GastosService } from '../../services/gastos.service';
import { CategoriasService } from '../../services/categoría.service';
import { SupabaseService } from '../../services/supabase.service';
import { Gasto } from '../../models/gastos.models';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline, notificationsOutline, trendingUpOutline, 
  cafeOutline, flashOutline, busOutline, gridOutline, 
  medkitOutline, leafOutline, sparklesOutline, 
  logOutOutline, personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-resumen',
  templateUrl: './resumen.page.html',
  styleUrls: ['./resumen.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ResumenPage implements OnInit {
  private gastosService = inject(GastosService);
  private categoriasService = inject(CategoriasService);
  private supabaseService = inject(SupabaseService);
  private navCtrl = inject(NavController);

  public totalAcumulado: number = 0;
  public categoriaTop: any = { nombre: 'Sin gastos', porcentaje: 0, monto: 0, id: 0 };
  public desgloseCategorias: any[] = [];
  public cargando: boolean = true;
  public chartGradient: string = 'conic-gradient(#e0e0e0 0% 100%)'; 

  // Mostrar correo del usuario
  public correoUsuario: string = 'Cargando...';

  constructor() {
    addIcons({
      personCircleOutline, notificationsOutline, trendingUpOutline,
      cafeOutline, flashOutline, busOutline, gridOutline, 
      medkitOutline, leafOutline, sparklesOutline,
      logOutOutline, personOutline
    });
  }

  ngOnInit() {
    this.obtenerUsuario();
    this.cargarResumen();
  }

  ionViewWillEnter() {
    this.cargarResumen();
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
      this.navCtrl.navigateRoot('/login');
    } else {
      console.error('Error al cerrar sesión:', error.message);
    }
  }

  async cargarResumen() {
    this.cargando = true;
    try {
      // Descargamos gastos y categorías personalizadas del usuario
      const [gastos, listaCategorias] = await Promise.all([
        this.gastosService.obtenerGastos(),
        this.categoriasService.obtenerCategorias()
      ]);

      const ahora = new Date();
      const mesActual = ahora.getMonth();
      const añoActual = ahora.getFullYear();
      
      // Filtramos solo gastos del mes actual
      const gastosMes = gastos.filter(g => {
        const fechaG = new Date(g.fecha);
        return fechaG.getMonth() === mesActual && fechaG.getFullYear() === añoActual;
      });

      this.totalAcumulado = gastosMes.reduce((acc, g) => acc + Number(g.monto), 0);

      // Agrupamos montos por categoría
      const mapa = new Map<number, number>();
      gastosMes.forEach(g => {
        const actual = mapa.get(g.categoria_id) || 0;
        mapa.set(g.categoria_id, actual + Number(g.monto));
      });

      // Diccionario de colores para la gráfica
      const coloresGrafica: Record<string, string> = {
        'icon-comida': '#2DD36F',
        'icon-servicios': '#FF8500',
        'icon-transporte': '#FFC409',
        'icon-salud': '#3dc2ff',
        'icon-otros': '#92949C'
      };

      // Construimos desglose cruzando con categorías reales
      this.desgloseCategorias = Array.from(mapa.entries()).map(([id, monto]) => {
        const porcentaje = this.totalAcumulado > 0 ? (monto / this.totalAcumulado) * 100 : 0;
        const categoriaEncontrada = listaCategorias.find(c => Number(c.id) === Number(id));

        const nombreCat = categoriaEncontrada ? categoriaEncontrada.nombre : 'Otros';
        const iconoCat = categoriaEncontrada?.icono || 'grid-outline';
        const claseCat = categoriaEncontrada?.clase_color || 'icon-otros';
        const colorHex = coloresGrafica[claseCat] || '#92949C';

        return {
          id,
          monto,
          porcentaje: Math.round(porcentaje),
          nombre: nombreCat,
          icono: iconoCat,
          clase: claseCat,
          color: colorHex
        };
      }).sort((a, b) => b.monto - a.monto);

      if (this.desgloseCategorias.length > 0) {
        this.categoriaTop = this.desgloseCategorias[0];
        this.generarGrafica(); 
      } else {
        this.categoriaTop = { nombre: 'Sin datos', porcentaje: 0, monto: 0, id: 0 };
        this.chartGradient = 'conic-gradient(#e0e0e0 0% 100%)';
      }

    } catch (error) {
      console.error('Error al generar resumen:', error);
    } finally {
      this.cargando = false;
    }
  }

  generarGrafica() {
    let acumulado = 0;
    const porciones: string[] = [];

    this.desgloseCategorias.forEach((cat, index) => {
      const inicio = acumulado;
      acumulado += cat.porcentaje;
      const fin = acumulado;

      porciones.push(`${cat.color} ${inicio}% ${fin}%`);

      if (index < this.desgloseCategorias.length - 1) {
        porciones.push(`#ffffff ${fin}% ${fin + 0.5}%`);
        acumulado += 0.5; 
      }
    });

    this.chartGradient = `conic-gradient(${porciones.join(', ')})`;
  }
}
