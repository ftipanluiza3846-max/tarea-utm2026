import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Formulario } from './pages/formulario/formulario';
import { ListaRescates } from './pages/lista-rescates/lista-rescates';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'reportar', component: Formulario },
  { path: 'rescates', component: ListaRescates },
  { path: 'editar/:id', component: Formulario },
  { path: '**', redirectTo: '' }
];