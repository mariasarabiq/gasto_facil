import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, LoadingController, NavController, AlertController } from '@ionic/angular';
import { GastosService } from '../../services/gastos.service';
import { CategoriasService } from '../../services/categoría.service';
import { SupabaseService } from '../../services/supabase.service'; 
import { Categoria } from '../../models/categoria.model';
import { addIcons } from 'ionicons';
import { RouterModule, Router } from '@angular/router'; 
import { 
  personCircleOutline, chevronBackOutline, 
  calendarOutline, scanOutline, personOutline, logOutOutline 
} from 'ionicons/icons';

@Component({
  selector: 'app-nuevo-gasto',
  templateUrl: './nuevo-gasto.page.html',
  styleUrls: ['./nuevo-gasto.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule]
})
export class NuevoGastoPage implements OnInit {
  private gastosService = inject(GastosService);
  private categoriasService = inject(CategoriasService);
  private supabaseService = inject(SupabaseService);
  private toastCtrl = inject(ToastController);
  private loadingCtrl = inject(LoadingController);
  private navCtrl = inject(NavController);
  private router = inject(Router);
  private alertCtrl = inject(AlertController); // Inyectamos el controlador de alertas

  // Modelo del formulario
  public nuevoGasto = {
    concepto: '',
    monto: null as number | null,
    fecha: new Date().toISOString().split('T')[0], 
    categoria_id: 0,
    metodo_pago: 'Efectivo',
    notes: '' // Asegúrate de que coincida con tu base de datos (notas o notes)
  };

  public categorias: Categoria[] = [];
  public correoUsuario: string = 'Cargando...'; 

  // Variables de control para el modo edición
  public esEdicion: boolean = false;
  private idGastoEditar: number | undefined = undefined;

  constructor() {
    addIcons({ personCircleOutline, chevronBackOutline, calendarOutline, scanOutline, personOutline, logOutOutline });
  }

  ngOnInit() {
    this.obtenerUsuario();
    this.cargarCategorias();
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
    if (history.state && history.state.gastoEditar) {
      const gasto = history.state.gastoEditar;
      
      this.esEdicion = true;
      this.idGastoEditar = gasto.id;

      // Sincronizamos el modelo con el gasto que se va a modificar
      this.nuevoGasto = {
        concepto: gasto.concepto,
        monto: gasto.monto,
        fecha: gasto.fecha,
        categoria_id: gasto.categoria_id,
        metodo_pago: gasto.metodo_pago || 'Efectivo',
        notes: gasto.notas || gasto.notes || ''
      };
    } else {
      // Si se entra desde el botón de agregar "+", se limpia el formulario por completo
      this.esEdicion = false;
      this.idGastoEditar = undefined;
      
      this.nuevoGasto = {
        concepto: '',
        monto: null,
        fecha: new Date().toISOString().split('T')[0],
        categoria_id: 0,
        metodo_pago: 'Efectivo',
        notes: ''
      };
    }
  }

  async cargarCategorias() {
    this.categorias = await this.categoriasService.obtenerCategorias();
  }

  async crearNuevaCategoria() {
    const alert = await this.alertCtrl.create({
      header: 'Nueva Categoría',
      inputs: [
        {
          name: 'nombre',
          type: 'text',
          placeholder: 'Ej. Transporte, Sushi, Salud...'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Agregar',
          handler: async (data) => {
            if (data.nombre && data.nombre.trim() !== '') {
              const loading = await this.loadingCtrl.create({ message: 'Guardando...' });
              await loading.present();

              try {
                const nombreMinusculas = data.nombre.trim().toLowerCase();
                let iconoMagico = 'grid-outline';
                let claseMagica = 'icon-otros';

                // Detector inteligente de categorías
                if (nombreMinusculas.includes('salud') || nombreMinusculas.includes('farmacia') || nombreMinusculas.includes('medico')) {
                  iconoMagico = 'medkit-outline';
                  claseMagica = 'icon-salud';
                } else if (nombreMinusculas.includes('transporte') || nombreMinusculas.includes('didi') || nombreMinusculas.includes('uber') || nombreMinusculas.includes('viaje')) {
                  iconoMagico = 'bus-outline'; 
                  claseMagica = 'icon-transporte';
                } else if (nombreMinusculas.includes('comida') || nombreMinusculas.includes('sushi') || nombreMinusculas.includes('burger') || nombreMinusculas.includes('restaurante')) {
                  iconoMagico = 'cafe-outline';
                  claseMagica = 'icon-comida';
                } else if (nombreMinusculas.includes('servicio') || nombreMinusculas.includes('luz') || nombreMinusculas.includes('internet')) {
                  iconoMagico = 'flash-outline';
                  claseMagica = 'icon-servicios';
                }

                // Guardamos en la base de datos con el ícono correcto
                const nueva = await this.categoriasService.agregarCategoria({
                  nombre: data.nombre.trim(),
                  icono: iconoMagico, 
                  clase_color: claseMagica 
                });

                await this.cargarCategorias();            
                this.nuevoGasto.categoria_id = nueva.id;  

                await loading.dismiss();
                this.mostrarToast('Categoría creada con éxito', 'success');
              } catch (error) {
                await loading.dismiss();
                console.error('Error al crear categoría:', error);
                this.mostrarToast('Error al crear la categoría', 'danger');
              }
            }
          }
        }
      ]
    });

    await alert.present();
  }


  async guardarGasto() {
    const montoNumerico = this.nuevoGasto.monto ? Number(this.nuevoGasto.monto) : 0;

    if (!this.nuevoGasto.concepto || montoNumerico <= 0 || !this.nuevoGasto.categoria_id) {
      this.mostrarToast('Por favor, rellena todos los campos obligatorios', 'warning');
      return;
    }

    const mensajeLoading = this.esEdicion ? 'Actualizando...' : 'Guardando...';
    const loading = await this.loadingCtrl.create({ message: mensajeLoading });
    await loading.present();

    try {
      if (this.esEdicion && this.idGastoEditar !== undefined) {
        // Modo Edición: Enviamos el ID y el objeto actualizado
        await this.gastosService.actualizarGasto(this.idGastoEditar, {
          ...this.nuevoGasto,
          monto: montoNumerico
        });
        this.mostrarToast('¡Gasto actualizado con éxito!', 'success');
      } else {
        // Modo Creación: Registramos un elemento nuevo en el sistema
        await this.gastosService.agregarGasto({
          ...this.nuevoGasto,
          monto: montoNumerico
        });
        this.mostrarToast('¡Gasto guardado con éxito!', 'success');
      }

      await loading.dismiss();
      this.navCtrl.back(); 
    } catch (error) {
      await loading.dismiss();
      const mensajeError = this.esEdicion ? 'Error al actualizar el gasto' : 'Error al guardar el gasto';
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