import { Component, OnInit, inject, signal, computed }
  from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Rescates, Rescate } from '../../services/rescates';

@Component({
  selector: 'app-lista-rescates',
  imports: [RouterLink, DatePipe],
  templateUrl: './lista-rescates.html',
  styleUrl: './lista-rescates.css'
})
export class ListaRescates implements OnInit {

  private servicio = inject(Rescates);

  casos = signal<Rescate[]>([]);
  busqueda = signal('');
  filtroUrgencia = signal('');
  cargando = signal(true);
  mensaje = signal('');
  error = signal('');
  eliminando = signal<number | null>(null);

  filtrados = computed(() => {
    const texto = this.busqueda().toLowerCase().trim();

    return this.casos().filter(caso => {

      const coincide =
        caso.nombre.toLowerCase().includes(texto) ||
        caso.categoria.toLowerCase().includes(texto) ||
        caso.descripcion.toLowerCase().includes(texto);

      return coincide &&
        (!this.filtroUrgencia() ||
          caso.urgencia === this.filtroUrgencia());
    });
  });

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
        this.error.set('No se pudo consultar los registros.');
        this.cargando.set(false);
      }
    });
  }

  estadoLegible(estado: string): string {

    const estados: Record<string, string> = {
      rescatado: 'Rescatado',
      en_tratamiento: 'En tratamiento',
      en_recuperacion: 'En recuperación',
      en_observacion: 'En observación',
      disponible_adopcion: 'Disponible para adopción',
      adoptado: 'Adoptado',
      atencion_especializada: 'Atención especializada'
    };

    return estados[estado] ?? estado;
  }

  eliminar(caso: Rescate) {

    if (this.eliminando() !== null) {
      return;
    }

    if (!confirm(`¿Desea eliminar el rescate de ${caso.nombre}?`)) {
      return;
    }

    this.eliminando.set(caso.id);
    this.error.set('');
    this.mensaje.set('');

    this.servicio.eliminar(caso.id).subscribe({
      next: () => {
        this.mensaje.set('Rescate eliminado correctamente.');
        this.eliminando.set(null);
        this.cargar();
      },
      error: respuesta => {
        this.error.set(
          respuesta.error?.error ||
          'No se pudo eliminar el rescate.'
        );
        this.eliminando.set(null);
      }
    });
  }
}