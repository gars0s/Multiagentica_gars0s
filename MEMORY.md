# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.
## Estado actual
- El diario permite registrar sesiones (fecha, tema, minutos) y muestra la racha actual,
  los minutos estudiados esta semana, los días estudiados este mes y la lista de sesiones.
- El mapa de calor muestra 12 semanas locales, con cinco niveles de intensidad y
  detalle diario consultable por ratón, teclado y toque.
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
  se lee sin migrarlo; los registros inválidos se omiten solo en el mapa y un fallo
  de lectura se distingue de una semana sin actividad.
## Aprendizajes y errores a evitar
- `node --test` ejecuta la lógica del mapa sin DOM. `TZ=Europe/Madrid node --test`
  verifica los cambios de horario locales. Chrome DevTools cubre la interacción.
- Auditoría del mapa: RF-1–RF-5 verificados. Las 12 pruebas pasan; en Chrome se
  comprobaron el retorno simulado tras una suspensión y los toques emulados a 375 px.
## Próximos pasos
- Las tareas T1–T11 del mapa están completadas.
