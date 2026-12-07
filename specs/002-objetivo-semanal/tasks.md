# Tareas — Objetivo semanal de estudio

Fuente: [spec aprobada](spec.md) y [plan técnico](plan.md). No empezar hasta que el usuario apruebe el plan y estas tareas. En T1–T3, escribir primero las pruebas y observar el fallo esperado antes de cambiar la lógica. En todas las tareas, **Hecho cuando:** incluye terminar con `node --test` en verde; no iniciar la siguiente si la suite falla. Usar solo datos ficticios en las verificaciones.

### T1. Calcular el total semanal exacto

- **Estado:** completada.
- **Depende de:** aprobación del plan y las tareas. **RF:** RF-3, RF-5.
- **Archivos:** `tests/weekly-goal.test.cjs` (nuevo), `app.js`.
- **Hecho cuando:** las pruebas del cálculo puro cubren lunes y hoy inclusivos, varias sesiones en un día, sesión atrasada, exclusión de futuras y anteriores al lunes, colección vacía/mixta/solo inválidos, historial no disponible y entradas intactas. La suma `0,3 + 32,3 + 27,4` da exactamente 60; se cubren cruce de mes/año, lunes a las 00:30 y ambos cambios de hora con `TZ=Europe/Madrid node --test`. El mapa conserva sus pruebas verdes. La sustitución del cálculo en la interfaz queda para T5.

### T2. Validar la meta y comprobar el cumplimiento exacto

- **Estado:** completada.
- **Depende de:** T1. **RF:** RF-2, RF-3, RF-4.
- **Archivos:** `tests/weekly-goal.test.cjs`, `app.js`.
- **Hecho cuando:** las pruebas cubren valores válidos, vacíos, inválidos, fracciones pequeñas, el máximo `9007199254740991` y el rechazo sin redondeo de `9007199254740992` y `9007199254740993`. El formato da 60 cuando corresponde, conserva `59,99999999999999` y la comparación distingue inferior, igualdad y exceso sin truncar lo mostrado.

### T3. Aislar el almacenamiento de la meta

- **Estado:** completada.
- **Depende de:** T2. **RF:** RF-1, RF-2, RF-5.
- **Archivos:** `tests/weekly-goal.test.cjs`, `app.js`.
- **Hecho cuando:** el almacenamiento simulado prueba ausencia, lectura válida, valor ilegible, fallo de acceso y fallo de escritura; fijar y editar conserva el valor exacto al volver a leer. Los intentos inválidos y las escrituras fallidas no confirman un valor nuevo. Ninguna operación de meta escribe en la clave del historial.

### T4. Añadir los controles y mensajes del indicador semanal

- **Estado:** completada.
- **Depende de:** T3. **RF:** RF-1–RF-5; criterios de cierre de accesibilidad.
- **Archivos:** `index.html`, `styles.css`.
- **Hecho cuando:** hay un formulario nativo rotulado, independiente del registro de sesiones, y espacios accesibles para el total, el progreso, el logro y los errores. Los controles nuevos permanecen ocultos hasta que estén conectados en T5. Los estilos prevén foco visible en portada y ajuste a pantallas estrechas y valores largos sin afectar otros indicadores.

### T5. Conectar cálculo, interfaz y ciclo del Diario

- **Estado:** completada.
- **Depende de:** T1–T4. **RF:** RF-1–RF-5.
- **Archivos:** `app.js`; `index.html` solo si hace falta ajustar su conexión.
- **Hecho cuando:** se fijan y editan metas y se restaura la última guardada; total y progreso comparten la misma cifra exacta. La semana se recalcula por los disparadores existentes sin reiniciar la meta ni perder el foco por un renderizado. Un fallo de un dato no oculta el otro si está disponible; con historial ilegible y ausencia confirmada de meta se puede fijar una. El guardado de sesiones y los demás indicadores no cambian con datos válidos.

### T6. Verificar en navegador y cerrar

- **Estado:** completada.
- **Depende de:** T5. **RF:** RF-1–RF-5; criterios de cierre.
- **Archivos:** verificar `index.html`, `styles.css`, `app.js`, `tests/weekly-goal.test.cjs` y `tests/heat-map.test.cjs`; actualizar `MEMORY.md` tras verificar.
- **Hecho cuando:** pasan `node --test` y `TZ=Europe/Madrid node --test`. En Chrome DevTools por `file://`, quedan comprobados guardado, edición, recarga, sesión atrasada, cambio de semana con el Diario abierto y tras suspensión, fallos selectivos, historial intacto y regresión del Diario sin errores inesperados en consola. Se completa la interacción con teclado y en móvil, se ven los valores largos y se distingue el cumplimiento y los errores por el texto, no solo por color.
