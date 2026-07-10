import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, LoadingController, NavController } from '@ionic/angular';
import { SupabaseService } from '../../services/supabase.service';
import { AhorrosService } from '../../services/ahorros.service';
import { MetasService } from '../../services/metas.service';
import { Meta } from '../../models/metas.models';
import { addIcons } from 'ionicons';
import { RouterModule, Router } from '@angular/router';
import { 
  personCircleOutline, chevronBackOutline, 
  calendarOutline, personOutline, logOutOutline 
} from 'ionicons/icons';

@Component({
  selector: 'app-nuevo-ahorro',
  templateUrl: './nuevo-ahorro.page.html',
  styleUrls: ['./nuevo-ahorro.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule]
})
export class NuevoAhorroPage implements OnInit {
  private ahorrosService = inject(AhorrosService);
  private metasService = inject(MetasService);
  private supabaseService = inject(SupabaseService);
  private toastCtrl = inject(ToastController);
  private loadingCtrl = inject(LoadingController);
  private navCtrl = inject(NavController);
  private router = inject(Router);

  // Modelo del formulario
  public nuevoAhorro = {
    concepto: '',
    monto: null as number | null,
    fecha: new Date().toISOString().split('T')[0],
    meta_id: 0,
    notes: ''
  };

  public metas: Meta[] = [];
  public correoUsuario: string = 'Cargando...';

  // Variables de control para el modo edición
  public esEdicion: boolean = false;
  private idAhorroEditar: string | undefined = undefined;

  constructor() {
    addIcons({ personCircleOutline, chevronBackOutline, calendarOutline, personOutline, logOutOutline });
  }

  ngOnInit() {
    this.obtenerUsuario();
    this.cargarMetas();
  }

  // Obtener el correo del usuario logueado para el menú
  async obtenerUsuario() {
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (user && user.email) {
      this.correoUsuario = user.email.split('@')[0];
    }
  }

  // Cerrar la sesión activa
  async cerrarSesion() {
    const { error } = await this.supabaseService.client.auth.signOut();
    if (!error) {
      this.router.navigate(['/login'], { replaceUrl: true });
    } else {
      console.error('Error al cerrar sesión:', error.message);
    }
  }

  // Se ejecuta cada vez que la pantalla se vuelve activa para gestionar los datos heredados
  ionViewWillEnter() {
    if (history.state && history.state.ahorroEditar) {
      const ahorro = history.state.ahorroEditar;
      
      this.esEdicion = true;
      this.idAhorroEditar = ahorro.id;

      // Sincronizamos el modelo con el ahorro que se va a modificar
      this.nuevoAhorro = {
        concepto: ahorro.concepto,
        monto: ahorro.monto,
        fecha: ahorro.fecha,
        meta_id: ahorro.meta_id,
        notes: ahorro.notes || ''
      };
    } else {
      // Si se entra desde el botón de agregar "+", se limpia el formulario por completo
      this.esEdicion = false;
      this.idAhorroEditar = undefined;
      
      this.nuevoAhorro = {
        concepto: '',
        monto: null,
        fecha: new Date().toISOString().split('T')[0],
        meta_id: 0,
        notes: ''
      };
    }
  }

  async cargarMetas() {
    this.metas = await this.metasService.obtenerMetas();
  }

async guardarAhorro() {
    const montoNumerico = this.nuevoAhorro.monto ? Number(this.nuevoAhorro.monto) : 0;

    if (!this.nuevoAhorro.concepto || montoNumerico <= 0 || !this.nuevoAhorro.meta_id) {
      this.mostrarToast('Por favor, rellena todos los campos obligatorios', 'warning');
      return;
    }

    const mensajeLoading = this.esEdicion ? 'Actualizando...' : 'Guardando...';
    const loading = await this.loadingCtrl.create({ message: mensajeLoading });
    await loading.present();

    try {
      if (this.esEdicion && this.idAhorroEditar ) {
        // Modo Edición: Se envía el ID (string) y el objeto actualizado sin problemas de tipos
        await this.ahorrosService.actualizarAhorro(this.idAhorroEditar, {
          ...this.nuevoAhorro,
          monto: montoNumerico
        });
        this.mostrarToast('¡Ahorro actualizado con éxito!', 'success');
      } else {
        // Modo Creación: Se elimina la propiedad 'user_id' ya que el servicio la maneja de forma segura
        await this.ahorrosService.agregarAhorro({
          ...this.nuevoAhorro,
          monto: montoNumerico
        });
        this.mostrarToast('¡Ahorro guardado con éxito!', 'success');
      }

      await loading.dismiss();
      this.navCtrl.back(); 
    } catch (error) {
      await loading.dismiss();
      const mensajeError = this.esEdicion ? 'Error al actualizar el ahorro' : 'Error al guardar el ahorro';
      this.mostrarToast(mensajeError, 'danger');
    }
  }

  cancelar() {
    this.navCtrl.back();
  }

  async mostrarToast(msg: string, color: string) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 2000,
      color: color
    });
    await toast.present();
  }
}
