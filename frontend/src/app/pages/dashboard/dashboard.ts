import { Component, OnInit, inject, signal, computed }
  from '@angular/core';
import { RouterLink } from '@angular/router';
import { Rescates, Rescate } from '../../services/rescates';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private servicio = inject(Rescates);

  casos = signal<Rescate[]>([]);
  cargando = signal(true);
  error = signal('');

  total = computed(() => this.casos().length);

  recuperacion = computed(() =>
    this.casos().filter(caso =>
      caso.estado === 'en_recuperacion' ||
      caso.estado === 'en_tratamiento'
    ).length
  );

  adoptados = computed(() =>
    this.casos().filter(caso =>
      caso.estado === 'adoptado'
    ).length
  );

  urgentes = computed(() =>
    this.casos().filter(caso =>
      caso.urgencia === 'alta' &&
      caso.estado !== 'adoptado'
    ).length
  );

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');

    this.servicio.listarTodo().subscribe({
      next: datos => {
        this.casos.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo conectar con la API.');
        this.cargando.set(false);
      }
    });
  }
}