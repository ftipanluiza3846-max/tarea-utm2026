import { Component, inject, signal } from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import { Rescates } from './services/rescates';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private servicio = inject(Rescates);

  claveConfigurada = signal(false);

  guardarClave(clave: string) {
    this.servicio.configurarClave(clave);
    this.claveConfigurada.set(clave.trim().length > 0);
  }

  borrarClave() {
    this.servicio.configurarClave('');
    this.claveConfigurada.set(false);
  }
}