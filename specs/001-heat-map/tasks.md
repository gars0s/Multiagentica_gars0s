# Tareas — Mapa de calor de estudio

Ejecutar en orden de dependencia. Para cada cambio de lógica, escribir primero las pruebas, observar el fallo esperado y luego implementar. No cerrar una tarea con `node --test` en rojo. Las pruebas en Chrome DevTools se hacen en un contexto aislado con datos ficticios.

- [x] **T1 · Ventana de fechas locales (25–30 min).** Preparar `tests/heat-map.test.cjs` para cargar `app.js` con `node:vm` sin iniciar la interfaz. Añadir solo `getHeatMapDates(today)`; reutilizar el formateo local y conservar el arranque en el navegador. **RF:** RF-1 (ventana) y RF-2 (límites de fecha).
  - **Hecho cuando:** `node --test` verifica 12 semanas de lunes a domingo, 84 fechas, los límites del período y los cambios de día y semana; los casos a las 00:30, de cambio de año, 29 de febrero y cambio de horario pasan también con `TZ=Europe/Madrid node --test`. El diario sigue abriendo por doble clic.

- [x] **T2 · Interpretar el historial (20 min).** Añadir `parseHeatMapHistory` para distinguir ausencia, colección legible y contenido ilegible, sin acceder al almacenamiento desde la función. **Depende de:** T1. **RF:** RF-5.
  - **Hecho cuando:** `node --test` distingue historial ausente, colección vacía, colección con registros y errores por JSON corrupto, texto vacío o JSON que no es una colección.

- [x] **T3 · Validar cada sesión (20–25 min).** Añadir `normalizeHeatMapSession` para aceptar el formato guardado que usa el diario y omitir registros inválidos sin modificarlos. **Depende de:** T1. **RF:** RF-2 y RF-5.
  - **Hecho cuando:** `node --test` acepta una sesión guardada antes del mapa y rechaza fechas inexistentes, campos obligatorios ausentes y minutos no numéricos, no finitos o no positivos; los registros originales quedan intactos.

- [x] **T4 · Sumar minutos con precisión decimal (25–30 min).** Añadir `sumDecimalMinutes` mediante enteros escalados, con soporte para valores en notación científica. **Depende de:** T1. **RF:** RF-2.
  - **Hecho cuando:** `node --test` confirma que una lista vacía suma 0, que 14,7 + 0,1 + 0,2 suma exactamente 15 y que no se pierden cifras con más de dos decimales ni con notación científica.

- [x] **T5 · Clasificar el total diario (20 min).** Añadir `getHeatMapLevel` y definir los cinco niveles y sus intervalos para reutilizarlos en la leyenda. **Depende de:** T4. **RF:** RF-3 y RF-4.
  - **Hecho cuando:** `node --test` verifica el nivel de cero, de 15, 30 y 60 exactos, y de valores justo por debajo y por encima de cada umbral, sin reclasificación por redondeo.

- [x] **T6 · Construir el modelo del mapa (25–30 min).** Añadir `buildHeatMap` para filtrar, agrupar y formar las celdas a partir de las funciones puras. **Depende de:** T1, T3, T4 y T5. **RF:** RF-1, RF-2, RF-3, RF-4 (datos de consulta) y RF-5 (registros inválidos).
  - **Hecho cuando:** `node --test` verifica que se suma cada sesión de una fecha, que el primer lunes cuenta y el domingo anterior no, que no se agregan sesiones futuras y que una sesión atrasada cambia su día. Los días vacíos devuelven 0; las celdas futuras solo devuelven fecha y estado.

- [x] **T7 · Mostrar cuadrícula y leyenda (25–30 min).** Añadir la sección en `index.html`, el renderizado inicial en `app.js` y los estilos de tabla, foco, intensidad y desplazamiento en `styles.css`. **Depende de:** T5 y T6. **RF:** RF-1, RF-3 y RF-4 (acceso a las celdas).
  - **Hecho cuando:** Chrome DevTools muestra las 12 columnas, los encabezados de lunes a domingo, la leyenda con los cinco intervalos y una marca no cromática en las celdas futuras. A 375 px se puede llegar a ambas semanas extremas sin desplazar horizontalmente la página entera.

- [x] **T8 · Consultar el detalle de un día (20–25 min).** Conectar los botones de la cuadrícula al detalle compartido y accesible, con fecha completa y cifras en español. **Depende de:** T7. **RF:** RF-2, RF-3 y RF-4.
  - **Hecho cuando:** en Chrome DevTools, clic, Enter/Espacio y toque muestran la fecha, los minutos y el nivel en texto, incluido un día de 0 minutos. Una celda futura muestra solo fecha y estado. Se puede identificar el resultado sin depender del color.

- [x] **T9 · Integrar lectura y estados del historial (25–30 min).** Reutilizar la lectura del diario y separar el renderizado del mapa del de la lista para que un registro inválido no bloquee el mapa. **Depende de:** T2 y T7. **RF:** RF-5.
  - **Hecho cuando:** en Chrome DevTools, el historial ausente o sin registros válidos muestra la cuadrícula sin actividad; una colección mixta muestra las sesiones válidas; un fallo de lectura o una colección ilegible muestra «No se pudo cargar el mapa de estudio» sin cuadrícula ni leyenda. Consultar el mapa y provocar estos errores no cambia el historial.

- [x] **T10 · Actualizar al guardar y al cambiar de día (25–30 min).** Integrar el mapa con el guardado, la medianoche y el regreso a la página. Conservar la selección y el foco cuando la fecha siga dentro del período. **Depende de:** T8 y T9. **RF:** RF-1, RF-2 y RF-4.
  - **Hecho cuando:** en Chrome DevTools, guardar una sesión atrasada cambia de inmediato su total e intensidad; al pasar de martes a miércoles cambia el estado de ese día sin mover la ventana; al llegar el lunes o volver tras una suspensión, se muestra la ventana correspondiente y el detalle se actualiza.

- [x] **T11 · Verificar la entrega y registrar el estado (20–25 min).** Ejecutar la suite completa, revisar los criterios de aceptación y actualizar `MEMORY.md` tras verificar la funcionalidad. **Depende de:** T10. **RF:** RF-1–RF-5 (verificación).
  - **Hecho cuando:** `node --test` pasa; la prueba con Chrome DevTools en `file://` y a 375 px confirma mapa, consola, formulario, historial y contadores previos. Tras recargar, las sesiones de prueba siguen intactas y todos los criterios de la especificación están verificados.
