# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.
## Estado actual
- El diario permite registrar sesiones (fecha, tema, minutos) y muestra la racha actual,
  los minutos estudiados esta semana, los días estudiados este mes y la lista de sesiones.
- Datos en localStorage.
## Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer.
- Los indicadores semanal y mensual se recalculan a partir del historial al guardar,
  abrir o volver a la página y al cambiar de día. Así incluyen sesiones anotadas con
  retraso sin guardar contadores aparte.
- El diseño sigue la idea de un cuaderno: portada azul tinta con los indicadores y
  dos páginas interiores, registro e historial, que se apilan en pantallas estrechas.
## Aprendizajes y errores a evitar
- (vacío por ahora)
## Próximos pasos
- (vacío por ahora)
