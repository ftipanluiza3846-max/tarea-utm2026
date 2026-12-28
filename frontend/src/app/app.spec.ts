import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, expand, reduce } from 'rxjs';

export interface RescateEntrada {
  nombre: string;
  categoria: string;
  urgencia: string;
  descripcion: string;
  estado: string;
  responsable: string | null;
}

export interface Rescate extends RescateEntrada {
  id: number;
  creado_en: string;
  actualizado_en: string;
}

export interface RespuestaLista {
  datos: Rescate[];
  total: number;
  limite: number;
  desplazamiento: number;
}

@Injectable({
  providedIn: 'root'
})
export class Rescates {
  private readonly http = inject(HttpClient);
  private readonly api = '/api/v1/rescates';

  salud() {
    return this.http.get<{
      estado: string;
      base_datos: string;
    }>('/api/v1/salud');
  }

  listar(limite = 100, desplazamiento = 0) {
    return this.http.get<RespuestaLista>(
      this.api,
      {
        params: { limite, desplazamiento }
      }
    );
  }

  listarTodo() {
    return this.listar().pipe(
      expand(pagina => {
        const siguiente =
          pagina.desplazamiento + pagina.datos.length;

        return pagina.datos.length > 0 &&
          siguiente < pagina.total
          ? this.listar(100, siguiente)
          : EMPTY;
      }),
      reduce(
        (todos, pagina) => todos.concat(pagina.datos),
        [] as Rescate[]
      )
    );
  }

  obtener(id: number) {
    return this.http.get<Rescate>(
      `${this.api}/${id}`
    );
  }

  crear(rescate: RescateEntrada) {
    return this.http.post<Rescate>(
      this.api,
      rescate
    );
  }

  actualizar(id: number, rescate: RescateEntrada) {
    return this.http.put<Rescate>(
      `${this.api}/${id}`,
      rescate
    );
  }

  eliminar(id: number) {
    return this.http.delete<void>(
      `${this.api}/${id}`
    );
  }
}