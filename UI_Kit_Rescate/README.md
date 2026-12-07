
# UI Kit - Sistema de Rescate y Adopción de Animales

## Actividad #5 - Desarrollo de una Librería de Componentes UI

**Universidad Técnica de Manabí**  
**Asignatura:** Desarrollo de Sistemas Informáticos  
**Tecnología:** HTML5 y CSS3 puro

## 1. Descripción

Este proyecto consiste en una biblioteca de componentes
visuales reutilizables para el Sistema de Control de Rescates
y Adopciones de Animales.

El Design System permite mantener una interfaz gráfica
consistente, accesible y adaptable a distintos dispositivos.

## 2. Estructura del proyecto

- `index.html`: demostración de los componentes UI.
- `style.css`: variables CSS y estilos reutilizables.
- `README.md`: documentación y guía de uso.

## 3. Paleta de colores

| Variable CSS | Color | Uso |
|---|---|---|
| `--color-primario` | #176b4d | Acciones principales |
| `--color-secundario` | #245a81 | Acciones secundarias |
| `--color-exito` | #18794e | Estados exitosos |
| `--color-error` | #b42332 | Errores y urgencia alta |
| `--color-advertencia` | #946200 | Advertencias |

Los colores se declaran mediante variables CSS en `:root`.

## 4. Componentes reutilizables

### 4.1. Botones

Para crear un botón se utiliza la clase base `.btn`
junto con una clase de variante.

```html
<button class="btn btn-primario">Guardar</button>
<button class="btn btn-secundario">Cancelar</button>
<button class="btn btn-peligro">Eliminar</button>
```

Los botones incluyen estilos `:hover`, `:focus-visible`,
`:active` y `:disabled`.

### 4.2. Formularios

Los campos deben ubicarse dentro de `.campo-formulario`
y utilizar etiquetas `label`.

```html
<div class="campo-formulario">
    <label for="animal">Nombre del animal</label>
    <input type="text" id="animal" name="animal" required>
</div>
```

También se admiten campos `select` y `textarea`.

### 4.3. Tarjetas

Las tarjetas se utilizan para presentar los datos de
animales rescatados.

```html
<article class="tarjeta">
    <div class="tarjeta-contenido">
        <h3 class="tarjeta-titulo">Max - Perro</h3>
        <p class="tarjeta-descripcion">
            Animal en recuperación.
        </p>
    </div>
</article>
```

Las tarjetas presentan bordes redondeados, sombras
y efectos visuales al pasar el cursor.

### 4.4. Badges de urgencia

```html
<span class="badge badge-alta">Urgencia Alta</span>
<span class="badge badge-media">Urgencia Media</span>
<span class="badge badge-baja">Urgencia Baja</span>
```

Se incluyen también etiquetas para recuperación,
adopción y observación.

## 5. Accesibilidad

- Uso de etiquetas HTML5 semánticas.
- Asociación entre `label` e `input`.
- Indicadores visuales de foco.
- Validación nativa de campos obligatorios.
- Colores acompañados de etiquetas de texto.
- Compatibilidad con navegación mediante teclado.
- Reducción de animaciones mediante
  `prefers-reduced-motion`.

## 6. Diseño adaptable

Se utilizan CSS Grid, Flexbox y consultas `@media`
para adaptar los componentes a diferentes pantallas.

En dispositivos móviles las tarjetas se presentan
en una sola columna.

## 7. Instrucciones de uso

1. Descargar o clonar el repositorio.
2. Abrir la carpeta `UI_Kit_Rescate`.
3. Ejecutar `index.html` en un navegador.
4. Para reutilizar los componentes, enlazar
   `style.css` desde el documento HTML.
5. Aplicar las clases correspondientes a cada elemento.

## 8. Control de versiones

Repositorio:
https://github.com/ftipanluiza3846-max/tarea-utm2026

Rama de desarrollo:
`feature/ui-kit`

Rama de integración:
`develop`

## 9. Alcance

Este proyecto es una demostración visual de componentes
UI. No incluye almacenamiento de registros ni conexión
con una base de datos.

