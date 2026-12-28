import { Component, OnInit, inject, signal }
  from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Rescates,
  RescateEntrada
} from '../../services/rescates';

@Component({
  selector: 'app-formulario',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './formulario.html',
  styleUrl: './formulario.css'
})
export class Formulario implements OnInit {

  private fb = inject(FormBuilder);
  private servicio = inject(Rescates);
  private ruta = inject(ActivatedRoute);

  id: number | null = null;

  mensaje = signal('');
  error = signal('');
  guardando = signal(false);
  cargando = signal(false);

  form = this.fb.nonNullable.group({

    nombre: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(100)
    ]],

    categoria: ['', Validators.required],

    urgencia: ['', Validators.required],

    descripcion: ['', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(1000)
    ]],

    estado: ['rescatado', Validators.required],

    responsable: ['', [
      Validators.minLength(3),
      Validators.maxLength(100)
    ]]

  });

  ngOnInit() {
    const valor = this.ruta.snapshot.paramMap.get('id');

    if (valor !== null) {
      this.id = Number(valor);
      this.cargando.set(true);

      this.servicio.obtener(this.id).subscribe({
        next: caso => {
          this.form.patchValue({
            nombre: caso.nombre,
            categoria: caso.categoria,
            urgencia: caso.urgencia,
            descripcion: caso.descripcion,
            estado: caso.estado,
            responsable: caso.responsable ?? ''
          });

          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudo consultar el rescate.');
          this.form.disable();
          this.cargando.set(false);
        }
      });
    }
  }

  guardar() {

    this.mensaje.set('');
    this.error.set('');

    if (this.guardando() || this.cargando() ||
        this.form.disabled) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revise los campos del formulario.');
      return;
    }

    const datos = this.form.getRawValue();

    const rescate: RescateEntrada = {
      ...datos,
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
      responsable: datos.responsable.trim() || null
    };

    this.guardando.set(true);

    const peticion = this.id === null
      ? this.servicio.crear(rescate)
      : this.servicio.actualizar(this.id, rescate);

    peticion.subscribe({
      next: () => {
        this.mensaje.set(
          this.id === null
            ? 'Rescate registrado correctamente.'
            : 'Rescate actualizado correctamente.'
        );

        if (this.id === null) {
          this.form.reset();
        }

        this.guardando.set(false);
      },

      error: respuesta => {
        this.error.set(
          respuesta.error?.error ||
          'No se pudo guardar el rescate.'
        );

        this.guardando.set(false);
      }
    });
  }

  limpiar() {
    this.form.reset();
    this.mensaje.set('');
    this.error.set('');
  }
}