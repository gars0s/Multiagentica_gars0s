# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.
## Estado actual
- El diario permite registrar sesiones (fecha, tema, minutos) y muestra la racha actual,
  los minutos estudiados esta semana, los días estudiados este mes y la lista de sesiones.
- El mapa de calor muestra 12 semanas locales, con cinco niveles de intensidad y
  detalle diario consultable por ratón, teclado y toque.
- El objetivo semanal se puede fijar y editar. Se conserva al cambiar de semana y
  muestra el progreso exacto y el logro en texto.
- Datos en localStorage.
## Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer.
- Los indicadores semanal y mensual se recalculan a partir del historial al guardar,
  abrir o volver a la página y al cambiar de día. Así incluyen sesiones anotadas con
  retraso sin guardar contadores aparte.
- El diseño sigue la idea de un cuaderno: portada azul tinta con los indicadores y
  dos páginas interiores, registro e historial, que se apilan en pantallas estrechas.
- El mapa suma minutos con precisión decimal antes de asignar el nivel. El historial
  se lee sin migrarlo; el mapa omite los registros inválidos y un fallo
  de lectura se distingue de una semana sin actividad.
- El total semanal y el progreso usan la misma suma decimal exacta e ignoran
  registros inválidos sin modificar el historial. La meta canónica se valida desde
  el texto original y se guarda en `diarioDeEstudio.objetivoSemanal`; los errores
  de lectura de la meta y del historial se distinguen, y un guardado fallido no
  confirma el valor propuesto.
- El total y el progreso se recalculan con el ciclo del Diario, antes de renderizar
  los demás indicadores. Las actualizaciones de fondo no pisan borradores ni
  recrean el formulario.
## Aprendizajes y errores a evitar
- `node --test` ejecuta la lógica del mapa y del objetivo sin DOM.
  `TZ=Europe/Madrid node --test` verifica también los cambios de horario locales.
- Auditoría del mapa: RF-1–RF-5 verificados. Las 12 pruebas pasan; en Chrome se
  comprobaron el retorno simulado tras una suspensión y los toques emulados a 375 px.
- Objetivo semanal, T6: 27/27 pruebas en zona local y en Madrid. En Chrome aislado
  por `file://` se verificaron la persistencia, la sesión atrasada, el lunes local
  al abrir, a medianoche y al recuperar visibilidad, los fallos selectivos, el
  historial intacto y la regresión del Diario. Teclado, móvil emulado a 375 y 320 px,
  texto en colores forzados y cifras largas sin desbordamiento; consola limpia.
## Cierre
- Mapa T1–T11 y objetivo semanal T1–T6 completados. Revisión independiente del
  objetivo semanal: APROBADO (RF-1–RF-5), 27/27 pruebas tanto en zona local como
  en Madrid. En Chrome por `file://` se verificaron el teclado y el móvil a
  320 y 375 px sin alterar el historial.
