import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { importProvidersFrom, isDevMode } from '@angular/core';

// Usamos el import clásico para que no choque con tus páginas
import { IonicModule, IonicRouteStrategy } from '@ionic/angular'; 
import { provideServiceWorker } from '@angular/service-worker';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    // Inicializamos Ionic globalmente para evitar que el compilador borre los estilos
    importProvidersFrom(IonicModule.forRoot({})), 
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    }),
  ],
});

defineCustomElements(window);