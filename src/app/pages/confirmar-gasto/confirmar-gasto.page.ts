import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, LoadingController, NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { GastosService } from '../../services/gastos.service';
import { CategoriasService } from '../../services/categoría.service';
import { Categoria } from '../../models/categoria.model';
import { addIcons } from 'ionicons';
import { RouterModule } from '@angular/router';
import { 
  personCircleOutline, notificationsOutline, eyeOutline,
  storefrontOutline, bagHandleOutline, calendarOutline,
  walletOutline, documentTextOutline, restaurantOutline, sparkles
} from 'ionicons/icons';

@Component({
  selector: 'app-confirmar-gasto',
  templateUrl: './confirmar-gasto.page.html',
  styleUrls: ['./confirmar-gasto.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule]
})
export class ConfirmarGastoPage implements OnInit {
  private gastosService = inject(GastosService);
  private categoriasService = inject(CategoriasService);
  private router = inject(Router);
  private toastCtrl = inject(ToastController);
  private loadingCtrl = inject(LoadingController);
  private navCtrl = inject(NavController);

  public gastoConfirmar = {
    establecimiento: '',
    concepto: '',
    monto: 0,
    fecha: '',
    categoria_id: 0,
    metodo_pago: 'Efectivo',
    notas: 'Escaneado desde ticket'
  };

  public categorias: Categoria[] = [];
  public categoriaSugeridaNombre: string = '';

  constructor() {
    addIcons({ 
      personCircleOutline, notificationsOutline, eyeOutline,
      storefrontOutline, bagHandleOutline, calendarOutline,
      walletOutline, documentTextOutline, restaurantOutline, sparkles
    });

    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state && navigation.extras.state['datosIA']) {
      const datosIA = navigation.extras.state['datosIA'];
      this.gastoConfirmar.establecimiento = datosIA.establecimiento || '';
      this.gastoConfirmar.concepto = datosIA.concepto || '';
      this.gastoConfirmar.monto = datosIA.monto || 0;
      this.gastoConfirmar.fecha = datosIA.fecha || new Date().toISOString().split('T')[0];
      
      // Aseguramos capturar la categoría (incluso si la IA usa la palabra 'categoria' en lugar de 'categoria_sugerida')
      this.categoriaSugeridaNombre = datosIA.categoria_sugerida || datosIA.categoria || 'Otros';
    }
  }

  async ngOnInit() {
    await this.cargarCategorias();
    this.emparejarCategoriaSugerida();
  }

  async cargarCategorias() {
    this.categorias = await this.categoriasService.obtenerCategorias();
  }

  emparejarCategoriaSugerida() {
    const termino = this.categoriaSugeridaNombre.toLowerCase().trim();
    console.log('Evaluando la categoría enviada por Gemini:', termino);
    
    // 1. Buscamos primero una coincidencia exacta
    let catEncontrada = this.categorias.find(c => c.nombre.toLowerCase().trim() === termino);
    
    // 2. Si no hay coincidencia exacta, aplicamos lógica de palabras clave (Fall-back)
    if (!catEncontrada) {
      if (termino.includes('comida') || termino.includes('alimento') || termino.includes('despensa')) {
        catEncontrada = this.categorias.find(c => c.id === 1);
      } else if (termino.includes('servicio') || termino.includes('pago')) {
        catEncontrada = this.categorias.find(c => c.id === 2);
      } else if (termino.includes('transporte') || termino.includes('gasolina') || termino.includes('viaje')) {
        catEncontrada = this.categorias.find(c => c.id === 3);
      }
    }

    // 3. Asignamos el ID
    if (catEncontrada) {
      this.gastoConfirmar.categoria_id = catEncontrada.id;
    } else {
      // Si todo falla, se va directo a "Otros" (asumiendo que tu ID para Otros es el 4)
      const catOtros = this.categorias.find(c => c.id === 4);
      this.gastoConfirmar.categoria_id = catOtros ? catOtros.id : (this.categorias.length > 0 ? this.categorias[0].id : 0);
    }
    
    console.log('ID final asignado para el ícono:', this.gastoConfirmar.categoria_id);
  }

  async guardarGasto() {
    console.log('Intentando guardar el siguiente objeto:', this.gastoConfirmar);

    if (!this.gastoConfirmar.concepto || Number(this.gastoConfirmar.monto) <= 0 || !this.gastoConfirmar.categoria_id) {
      this.mostrarToast('Por favor, rellena todos los campos obligatorios', 'warning');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Confirmando gasto...' });
    await loading.present();

    try {
      const conceptoFinal = this.gastoConfirmar.establecimiento 
        ? `${this.gastoConfirmar.establecimiento} - ${this.gastoConfirmar.concepto}`
        : this.gastoConfirmar.concepto;

      const payload = {
        concepto: conceptoFinal,
        monto: Number(this.gastoConfirmar.monto),
        fecha: this.gastoConfirmar.fecha,
        categoria_id: Number(this.gastoConfirmar.categoria_id),
        metodo_pago: this.gastoConfirmar.metodo_pago,
        notas: this.gastoConfirmar.notas
      };

      await this.gastosService.agregarGasto(payload);

      await loading.dismiss();
      this.mostrarToast('¡Gasto registrado con éxito!', 'success');
      
      this.navCtrl.navigateRoot('/inicio'); 

    } catch (error) {
      await loading.dismiss();
      console.error('Error detectado durante la inserción en Supabase:', error);
      this.mostrarToast('Error al almacenar el gasto', 'danger');
    }
  }

  corregirManualmente() {
    this.navCtrl.navigateForward('/nuevo-gasto', {
      state: { datosIA: {
        concepto: this.gastoConfirmar.concepto,
        monto: this.gastoConfirmar.monto,
        fecha: this.gastoConfirmar.fecha,
        categoria_sugerida: this.categoriaSugeridaNombre,
        notas: this.gastoConfirmar.notas
      }}
    });
  }

  async mostrarToast(msg: string, color: string) {
    const toast = await this.toastCtrl.create({ message: msg, duration: 2000, color });
    await toast.present();
  }
}