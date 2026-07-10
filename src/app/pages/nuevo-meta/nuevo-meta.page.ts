import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController} from '@ionic/angular';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';
import { addIcons } from 'ionicons';
import {
  personCircleOutline, personOutline, logOutOutline,
  chevronBackOutline, chevronForwardOutline,
  calendarOutline, addOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-nuevo-meta',
  templateUrl: './nuevo-meta.page.html',
  styleUrls: ['./nuevo-meta.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, FormsModule]
})
export class NuevoMetaPage implements OnInit {
  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private toastCtrl = inject(ToastController);

  public correoUsuario: string = 'Cargando...';
  public esEdicion: boolean = false;

  // Objeto de la meta
  public nuevaMeta: any = {
    nombre: '',
    monto_objetivo: null,
    fecha_limite: '',
    notes: ''
  };

  constructor() {
    addIcons({
      personCircleOutline, personOutline, logOutOutline,
      chevronBackOutline, chevronForwardOutline,
      calendarOutline, addOutline
    });
  }

  ngOnInit() {
    this.obtenerUsuario();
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

  cancelar() {
    this.router.navigate(['/tabs-ahorro/ahorro-inicio']);
  }

  async guardarMeta() {
  // 1. Validar campos obligatorios
  if (!this.nuevaMeta.nombre || !this.nuevaMeta.monto_objetivo || !this.nuevaMeta.fecha_limite) {
    this.mostrarToast('Completa todos los campos obligatorios.');
    return;
  }

  try {
    // 2. Obtener usuario actual
    const { data: { user } } = await this.supabaseService.client.auth.getUser();
    if (!user) {
      this.mostrarToast('No se encontró usuario activo. Inicia sesión nuevamente.');
      this.router.navigate(['/login']);
      return;
    }

    let error;

    // 3. Actualizar o insertar según corresponda
    if (this.esEdicion && this.nuevaMeta.id) {
      const result = await this.supabaseService.client
        .from('metas')
        .update({
          nombre: this.nuevaMeta.nombre,
          monto_objetivo: this.nuevaMeta.monto_objetivo,
          fecha_limite: this.nuevaMeta.fecha_limite,
          notes: this.nuevaMeta.notes
        })
        .eq('id', this.nuevaMeta.id)
        .eq('user_id', user.id);

      error = result.error;
    } else {
      const result = await this.supabaseService.client
        .from('metas')
        .insert([{
          user_id: user.id,
          nombre: this.nuevaMeta.nombre,
          monto_objetivo: this.nuevaMeta.monto_objetivo,
          fecha_limite: this.nuevaMeta.fecha_limite,
          notes: this.nuevaMeta.notes
        }]);

      error = result.error;
    }

    // 4. Manejo de errores y navegación
    if (error) {
      this.mostrarToast('Error al guardar la meta.');
      console.error(error);
    } else {
      this.mostrarToast('Meta registrada correctamente.');
      this.router.navigate(['/tabs-ahorro/ahorro-inicio']);
    }

  } catch (err: any) {
    console.error('Error al guardar meta:', err.message);
    this.mostrarToast('Ocurrió un error inesperado.');
  }
}
async mostrarToast(mensaje: string) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2000,
      color: 'success'
    });
    await toast.present();
  }


}
