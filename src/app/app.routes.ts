import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  
  // 🔵 CASCARÓN 1: MÓDULO DE GASTOS
  {
    path: '',
    canActivate: [authGuard], 
    loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
    children: [
      {
        path: 'inicio',
        loadComponent: () => import('./pages/inicio/inicio.page').then(m => m.InicioPage)
      },
      {
        path: 'gastos',
        loadComponent: () => import('./pages/gastos/gastos.page').then(m => m.GastosPage)
      },
      {
        path: 'escanear',
        loadComponent: () => import('./pages/escanear/escanear.page').then(m => m.EscanearPage)
      },
      {
        path: 'resumen',
        loadComponent: () => import('./pages/resumen/resumen.page').then(m => m.ResumenPage)
      },
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full'
      }
    ]
  },

  // 🟢 CASCARÓN 2: MÓDULO DE AHORRO
  {
    path: 'tabs-ahorro',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/ahorro-tabs/ahorro-tabs.page').then(m => m.AhorroTabsPage),
    children: [
      {
        path: 'ahorro-inicio',
        loadComponent: () => import('./pages/ahorro-inicio/ahorro-inicio.page').then(m => m.AhorroInicioPage)
      },
      {
        path: 'ahorros',
        loadComponent: () => import('./pages/ahorros/ahorros.page').then(m => m.AhorrosPage)
      },
      {
        path: 'metas',
        loadComponent: () => import('./pages/metas/metas.page').then(m => m.MetasPage)
      },
      {
        path: 'ahorro-resumen',
        loadComponent: () => import('./pages/ahorro-resumen/ahorro-resumen.page').then(m => m.AhorroResumenPage)
      },
      {
        path: '',
        redirectTo: 'ahorro-inicio',
        pathMatch: 'full'
      }
    ]
  },

  // 📄 PANTALLAS SUELTAS
  {
    path: 'nuevo-gasto',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/nuevo-gasto/nuevo-gasto.page').then(m => m.NuevoGastoPage)
  },
  {
    path: 'confirmar-gasto',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/confirmar-gasto/confirmar-gasto.page').then(m => m.ConfirmarGastoPage)
  },
  {
    path: 'nuevo-meta',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/nuevo-meta/nuevo-meta.page').then(m => m.NuevoMetaPage) // 🔹 corregido
  },
  {
    path: 'nuevo-ahorro',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/nuevo-ahorro/nuevo-ahorro.page').then(m => m.NuevoAhorroPage)
  },
];
