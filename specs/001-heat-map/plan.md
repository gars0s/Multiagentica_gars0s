# Plan técnico — Mapa de calor de estudio

Fuente de requisitos: [especificación](spec.md). El mapa será de solo lectura y funcionará al abrir el diario con doble clic. Los identificadores nuevos se escribirán en inglés; los textos de interfaz y la documentación, en español.

## 1. Archivos y responsabilidades

| Archivo | Acción y responsabilidad | Cobertura |
|---|---|---|
| `app.js` | Añadir funciones puras en un bloque separado del código de interfaz. Integrar la lectura del historial, el renderizado y la actualización con el ciclo existente del diario. Mantener la clave, el formato y el flujo de guardado actuales. | RF-1–RF-5 |
| `index.html` | Añadir una sección titulada «Mapa de estudio» con espacio para la cuadrícula, la leyenda, el detalle y el mensaje de error. Cargar el mismo script clásico que usa hoy el diario. | RF-1, RF-3–RF-5 |
| `styles.css` | Definir las 12 columnas, las marcas de intensidad, la distinción de días futuros, el foco visible y el desplazamiento horizontal limitado al mapa en pantallas estrechas. | RF-1, RF-3, RF-4 |
| `tests/heat-map.test.cjs` | Crear las pruebas automatizadas con el ejecutor y las aserciones integrados en Node. Probar las funciones que ejecuta la aplicación, sin navegador ni datos reales. | RF-1–RF-3, RF-5; modelo de datos de RF-4 |
| `MEMORY.md` | Registrar la funcionalidad como implementada solo después de verificarla y dejar constancia de las decisiones que conviene preservar. | RF-1–RF-5 |

## 2. Contratos de lógica pura

La función principal recibe `today` (hoy) como fecha de referencia explícita. Ni ella ni sus auxiliares consultan el reloj, el DOM o `localStorage`, ni modifican sus entradas. Los auxiliares reciben `today` solo si su resultado depende de él.

| Función prevista | Entradas y resultado | Cobertura |
|---|---|---|
| `parseHeatMapHistory` | Recibe el texto devuelto por la lectura. Ausencia de historial → colección vacía; JSON que no es una colección o no se puede interpretar → estado de error. Un fallo de acceso se detecta antes, en la capa de interfaz. | RF-5 |
| `getHeatMapDates` | Recibe `today` y devuelve las 84 fechas locales ordenadas, organizadas en semanas de lunes a domingo, con los límites de la ventana y el día local de hoy. Reutiliza `fechaLocal` para las claves de fecha. | RF-1, RF-2 |
| `normalizeHeatMapSession` | Recibe un registro y devuelve su fecha y minutos válidos o indica que debe omitirse. Comprueba que la fecha exista en el calendario y que los minutos sean numéricos, finitos y positivos. Acepta los formatos que el diario ya reconoce, sin reescribirlos. | RF-2, RF-5 |
| `sumDecimalMinutes` | Recibe los minutos válidos de una fecha y devuelve su suma decimal exacta representada como texto, sin depender de un formato regional ni perder precisión al volver a un número. | RF-2 |
| `getHeatMapLevel` | Recibe un total exacto y devuelve uno de cinco niveles según los intervalos de la spec. Los umbrales también sirven para construir la leyenda. | RF-3, RF-4 |
| `buildHeatMap` | Recibe la colección y `today`. Devuelve las 12 semanas y distingue celdas no futuras (fecha, total y nivel) de futuras (fecha y estado, sin total ni nivel). | RF-1–RF-5 |

## 3. Algoritmo en pseudocódigo

1. **Preparar la ventana (RF-1).** A partir de hoy en hora local, retroceder al lunes de esta semana y luego 11 semanas. Generar los 84 días de calendario desde ese lunes hasta el domingo de la semana actual. Avanzar con operaciones de calendario local sobre una copia de la fecha; no convertir a UTC ni sumar bloques de 24 horas.
2. **Validar y agrupar (RF-2, RF-5).** Recorrer una vez las sesiones. Omitir los registros inválidos y las fechas anteriores al primer lunes o posteriores a hoy. Agrupar los minutos restantes por fecha, sin deduplicar sesiones del mismo día.
3. **Calcular el contenido de cada celda (RF-1–RF-4).** Si la fecha es futura, preparar solo su fecha y estado. En otro caso, sumar los minutos del grupo o usar cero si no existe; asignar el nivel a partir de ese total exacto: cero, menos de 15, menos de 30, menos de 60 o 60 en adelante.
4. **Entregar el resultado (RF-1, RF-4, RF-5).** Distribuir las celdas en semanas del lunes al domingo. Una colección vacía produce la cuadrícula sin actividad; una lectura fallida o un historial ilegible produce el estado de error, sin cuadrícula ni leyenda.

## 4. Interfaz y ciclo de actualización

- **Cuadrícula (RF-1, RF-3):** usar una tabla con las fechas de inicio de semana como encabezados de columna y los días de la semana como encabezados de fila. Cada celda contendrá un botón nativo, con nombre accesible que identifica la fecha. El día futuro tendrá una marca de borde diferenciada y un estado textual en su detalle, sin color de actividad. La leyenda mostrará los cinco niveles y sus intervalos.
- **Consulta (RF-2, RF-4):** clic, toque y Enter/Espacio mostrarán el mismo detalle debajo de la cuadrícula, disponible también para lectores de pantalla. El detalle de un día no futuro incluirá fecha completa, minutos con formato español y nivel en texto; el de un día futuro indicará solo la fecha y su estado. Conservar el foco y la selección por fecha al actualizar cuando la fecha siga dentro del período.
- **Móvil (RF-1, RF-4):** permitir desplazamiento horizontal dentro de la tabla, sin desplazar el resto de la página. El foco de teclado y el acceso táctil permitirán llegar a ambas semanas extremas y al detalle.
- **Actualización (RF-1, RF-2):** recalcular desde las sesiones al abrir y después de guardar, y reutilizar el temporizador de medianoche del diario. Al recuperar el foco o la visibilidad de la página, volver a calcular con la fecha vigente, en lugar de avanzar el mapa a partir de lo que mostraba antes. Integrar también el evento de actualización del almacenamiento que ya usa el diario.
- **Lectura y error (RF-5):** reutilizar una sola lectura del historial para la actualización. Si la lectura falla o no devuelve una colección, mostrar «No se pudo cargar el mapa de estudio» y ocultar cuadrícula, leyenda y detalle. Si la colección es legible, un registro inválido no debe impedir pintar el mapa: separar su actualización del renderizado de la lista existente. El mapa nunca escribe en el historial.

## 5. Decisiones técnicas y alternativas descartadas

| Decisión | Justificación y alternativa descartada | Cobertura |
|---|---|---|
| Mantener la lógica pura en `app.js` y aislar el arranque de la interfaz. | Conserva los tres archivos de la web. Para las pruebas, cargar el script clásico en un contexto de Node aislado y sin DOM mediante `node:vm`, sin ejecutar el arranque. Se descartan los módulos del navegador que requieren servir la página y copiar las funciones a los tests. | RF-1–RF-5 |
| Operar sobre fechas del calendario local. | Funciona al cruzar el mes, el año y el horario de verano. Se descartan fechas interpretadas en UTC y saltos de 24 horas. Al validar, comprobar año, mes y día después de construir la fecha local para detectar días inexistentes. | RF-1, RF-2, RF-5 |
| Sumar los valores decimales con enteros escalados mediante `BigInt`. | Alinear las posiciones decimales de la representación de cada número guardado, incluida la notación científica. Sumar y comparar con los umbrales a esa escala; presentar el total exacto con separador español. Se descartan la suma binaria seguida de redondeo y una escala fija de dos decimales: ambas pueden cambiar un nivel cerca de un umbral. | RF-2–RF-4 |
| Derivar el mapa del historial sin migrar ni guardar agregados. | Las sesiones atrasadas se reflejan al volver a calcular. Se descartan un contador persistido y una migración especulativa. El código y el historial de Git consultados muestran la clave `diarioDeEstudio.sesiones` con `{fecha, tema, minutos}`; no se ha verificado otro formato de almacenamiento. Cubrir ese formato con datos de una versión anterior a la función, sin inventar claves ni conversiones. | RF-2, RF-5 |
| Tabla con controles nativos y un detalle compartido. | Los encabezados explican la estructura y la misma activación funciona con ratón, teclado y toque. Se descartan un lienzo interactivo y los detalles visibles solo al pasar el ratón. | RF-1, RF-3, RF-4 |

## 6. Pruebas y orden de verificación

1. **Pruebas automatizadas, sin instalaciones.** Ejecutar `node --test tests/heat-map.test.cjs` para la verificación enfocada y `node --test` como puerta final. Usar fechas de referencia explícitas y datos ficticios. El contexto de pruebas cargará el script real sin DOM ni almacenamiento.

   | RF | Casos automatizados |
   |---|---|
   | RF-1 | 84 celdas y orden correcto; primer lunes incluido y domingo anterior excluido; martes a miércoles sin desplazamiento; domingo a lunes con desplazamiento; dos semanas de salto; cambio de mes y de año, 29 de febrero, las 00:30 locales y cambios de horario de marzo y octubre. Ejecutar los casos de horario con `TZ=Europe/Madrid node --test`. |
   | RF-2 | Varias sesiones el mismo día; incorporación de una sesión atrasada; sesiones futuras y fuera de la ventana; 0 en un día pasado vacío; suma `14,7 + 0,1 + 0,2` igual a 15; valores con más de dos decimales y con notación científica. |
   | RF-3 | Cero, valores justo por debajo y por encima de 15, 30 y 60, y los tres límites exactos. Comprobar que la clasificación usa el valor exacto. |
   | RF-4 | El resultado no futuro contiene fecha, total y nivel; el futuro contiene fecha y estado sin total ni nivel. Las interacciones se verifican en el navegador. |
   | RF-5 | Ausencia de historial, colección vacía, mezcla de registros válidos e inválidos, colección con solo inválidos, JSON corrupto, contenido JSON que no es una colección y sesiones guardadas antes de la función. Afirmar que los datos de entrada no cambian. |

2. **Prueba de integración con Chrome DevTools MCP (RF-1–RF-5).** Abrir `index.html` como archivo local en un contexto aislado. Registrar una sesión atrasada desde el formulario y comprobar su total, intensidad e historial tras recargar. Simular el regreso tras cambiar de día o semana. Probar por separado un historial ausente, inválido en parte, ilegible y un fallo de acceso al almacenamiento. Verificar que consultar el mapa o provocar un error no altera los datos de prueba. Recorrer la cuadrícula con ratón, con teclado y en móvil a 375 px de ancho, incluidas las celdas futuras y ambas semanas extremas; revisar el foco, el detalle, la leyenda y la consola. Comprobar también que el formulario, el historial y los indicadores previos siguen funcionando con datos válidos.
3. **Cierre (RF-1–RF-5).** No avanzar con pruebas automatizadas en rojo. Marcar los criterios de aceptación tras comprobar el comportamiento en Chrome y actualizar la memoria del proyecto.
