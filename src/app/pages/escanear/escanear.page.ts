import { Component, inject, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, LoadingController, ToastController, NavController } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline, 
  cameraOutline, 
  imageOutline, 
  trashOutline, 
  sparklesOutline 
} from 'ionicons/icons';
import { GeminiService } from '../../services/gemini.service';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-escanear',
  templateUrl: './escanear.page.html',
  styleUrls: ['./escanear.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class EscanearPage implements OnInit {
  private loadingCtrl = inject(LoadingController);
  private toastCtrl = inject(ToastController);
  private navCtrl = inject(NavController);
  private geminiService = inject(GeminiService);
  private supabaseService = inject(SupabaseService);
  private cdr = inject(ChangeDetectorRef);

  public imagenCapturada: string | undefined = undefined;
  public imagenBase64: string = ''; 
  public nombreArchivo: string = '';
  public estaAnalizando: boolean = false;

  // NUEVO: correo del usuario
  public correoUsuario: string = 'Cargando...';

  constructor() {
    addIcons({
      personCircleOutline, 
      cameraOutline, 
      imageOutline, 
      trashOutline, 
      sparklesOutline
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
      this.navCtrl.navigateRoot('/login');
    } else {
      console.error('Error al cerrar sesión:', error.message);
    }
  }

  iniciarCamara() {
    const esCelularWeb = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (Capacitor.isNativePlatform() || !esCelularWeb) {
      this.tomarFoto();
    } else {
      document.getElementById('camaraNativa')?.click();
    }
  }

  async tomarFoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        allowEditing: false,
        resultType: CameraResultType.Base64, 
        source: CameraSource.Camera,
        promptLabelHeader: 'Escanear Ticket',
        promptLabelPhoto: 'Desde la galería',
        promptLabelPicture: 'Tomar foto'
      });

      this.imagenCapturada = `data:image/jpeg;base64,${image.base64String}`;
      this.imagenBase64 = image.base64String || '';
      this.nombreArchivo = `Ticket_${new Date().getTime()}.jpg`;
    } catch (error) {
      console.error('Error al capturar la foto:', error);
    }
  }
  
  async abrirGaleria() {
    try {
      const image = await Camera.getPhoto({
        quality: 20, 
        allowEditing: false,
        resultType: CameraResultType.Base64, 
        source: CameraSource.Photos
      });

      this.imagenCapturada = `data:image/jpeg;base64,${image.base64String}`;
      this.imagenBase64 = image.base64String || '';
      this.nombreArchivo = `Ticket_Galeria_${new Date().getTime()}.jpg`;
    } catch (error) {
      console.error('Error al abrir la galería:', error);
    }
  }

  capturarDesdeWeb(event: any) {
    const archivo = event.target.files[0];
    if (!archivo) return;

    this.imagenCapturada = URL.createObjectURL(archivo);

    const lector = new FileReader();
    lector.onload = () => {
      const resultado = lector.result as string;
      this.imagenBase64 = resultado.split(',')[1];
      this.nombreArchivo = `Ticket_Escuela_${new Date().getTime()}.jpg`;
      this.cdr.detectChanges();
    };
    lector.readAsDataURL(archivo);
  }

  eliminarCaptura() {
    this.imagenCapturada = undefined;
    this.imagenBase64 = '';
    this.nombreArchivo = '';
  }

  async analizarConIA() {
    if (!this.imagenCapturada || !this.imagenBase64) return;

    this.estaAnalizando = true;
    const loading = await this.loadingCtrl.create({
      message: 'IA extrayendo datos...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const datosExtraidos = await this.geminiService.analizarTicket(this.imagenBase64);
      
      await loading.dismiss();
      this.estaAnalizando = false;
      
      const toast = await this.toastCtrl.create({
        message: 'Datos extraídos correctamente.',
        duration: 2000,
        color: 'success'
      });
      await toast.present();
      
      this.navCtrl.navigateForward('/confirmar-gasto', {
        state: { datosIA: datosExtraidos }
      });

    } catch (error) {
      await loading.dismiss();
      this.estaAnalizando = false;
      
      const errorToast = await this.toastCtrl.create({
        message: 'Hubo un error al analizar el ticket.',
        duration: 3000,
        color: 'danger'
      });
      await errorToast.present();
      console.error(error);
    }
  }
}
