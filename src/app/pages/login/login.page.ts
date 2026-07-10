import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { SupabaseService } from '../../services/supabase.service'; // 🔹 ruta corregida
import { SupabaseClient } from '@supabase/supabase-js'; // 🔹 tipado explícito
import { addIcons } from 'ionicons';
import { mailOutline, lockClosedOutline, logInOutline, personAddOutline, walletOutline, callOutline } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class LoginPage {
  public correo: string = '';
  public telefono: string = ''; // 🔹 Variable para el número
  public contrasena: string = '';
  public esRegistro: boolean = false;
  public cargando: boolean = false;

  private supabaseService = inject(SupabaseService);
  private router = inject(Router);
  private toastController = inject(ToastController);

  constructor() {
    addIcons({ mailOutline, lockClosedOutline, logInOutline, personAddOutline, walletOutline, callOutline });
  }

  async autenticar() {
    if (!this.correo || !this.contrasena) {
      this.mostrarMensaje('Por favor, ingresa tu correo y contraseña.', 'warning');
      return;
    }

    // 🔹 Validar que el teléfono no esté vacío al registrarse
    if (this.esRegistro && !this.telefono) {
      this.mostrarMensaje('Por favor, ingresa tu número de WhatsApp.', 'warning');
      return;
    }

    this.cargando = true;

    try {
      const supabase = this.supabaseService.client as SupabaseClient;

      if (this.esRegistro) {
        const { error } = await supabase.auth.signUp({
          email: this.correo,
          password: this.contrasena,
          options: {
            data: {
              telefono: this.telefono // 🔹 Guardar en los metadatos del usuario
            }
          }
        });
        if (error) throw error;

        this.mostrarMensaje('Registro exitoso. Ahora puedes iniciar sesión.', 'success');
        this.esRegistro = false;
        this.contrasena = '';
        this.telefono = ''; // 🔹 Limpiar la variable
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: this.correo,
          password: this.contrasena,
        });
        if (error) throw error;

        this.router.navigate(['/inicio'], { replaceUrl: true });
        this.mostrarMensaje('Sesión iniciada correctamente.', 'success');
      }
    } catch (error: any) {
      this.mostrarMensaje('Error: Revisa tus credenciales.', 'danger');
      console.error(error);
    } finally {
      this.cargando = false;
    }
  }

  async mostrarMensaje(mensaje: string, color: string) {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 3000,
      color: color,
      position: 'bottom',
      buttons: [{ text: 'OK', role: 'cancel' }]
    });
    await toast.present();
  }
}