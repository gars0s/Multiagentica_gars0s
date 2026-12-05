**ROL**:
<<Revisa el contrato de exportación como responsable de una API. de datos>>. Orienta qué problemas buscar.


## PROMP ESTABLECIDO A LA IA PARA GENERAR LA APLICACIÓN (GPT-6.2 Astra [medium])

## Rol
Actúa como desarrollador frontend senior que escribe código simple, claro y fácil de
entender para alguien que está empezando a programar.
## Contexto
Quiero crear desde cero "Diario de Estudio", una web para registrar mis sesiones de
estudio y motivarme viendo mi racha de días seguidos estudiando. Esta es la primera
versión y tiene que ser muy simple. La web se construirá poco a poco, así que ahora solo
necesito una base limpia que funcione a la primera.
## Tarea
Crea la web con estas funcionalidades:
1. Un formulario para registrar una sesión con:
- Fecha (por defecto hoy, pero editable para poder apuntar días anteriores)
- Tema (texto, obligatorio)
- Minutos (número mayor que 0, obligatorio)
2. La racha actual en grande, con un 🔥.
3. La lista de sesiones, de la más reciente a la más antigua.
4. Los datos guardados en localStorage para que no se pierdan al recargar.
## Restricciones y reglas
Racha:
- Un día cuenta si tiene al menos una sesión.
- La racha son los días consecutivos con sesión que terminan hoy.
- Si hoy todavía no he estudiado pero ayer sí, la racha sigue viva: no se rompe hasta que
termina el día.
- Usa siempre la fecha local del usuario, nunca UTC.
Técnicas:
- HTML, CSS y JavaScript, sin frameworks, sin librerías y sin compilar nada.
- Solo tres archivos: index.html, styles.css y app.js.
- Tiene que funcionar abriendo index.html con doble clic, sin servidor ni instalación.
- No añadas nada que no aparezca en este mensaje.
- Diseño limpio y moderno, que se vea bien en el móvil.
- Todos los textos de la interfaz en español.
## Formato de salida
1. Crea los tres archivos directamente en la carpeta del proyecto.
2. Al terminar, responde con:
- Un resumen de 3-4 líneas de lo que has creado.
- Los pasos para probarlo.
- Cualquier decisión que hayas tomado por tu cuenta y que yo deba revisar.





## Creación del archivo AGENTS.md [PLANTILLA_BUENA] [<HARNESS ENGINEERING>] 
\init (<<te crea el propio archivo>>)


(AGENT.md "Default")

### AGENTS.md — [Nombre del proyecto]
[Una o dos frases: qué es, para quién y cuál es su objetivo.]

## Stack y estructura
- Tecnologías y versiones clave.
- Qué hay en cada carpeta o archivo importante (solo lo que no es obvio).

## Comandos
- Cómo ejecutar, probar, hacer lint y compilar (comandos exactos, copiables).

## Convenciones
- Estilo de código, nombres, idioma de comentarios y textos.
- Patrones que hay que seguir (y cuál es el archivo de referencia).

## Reglas de dominio / trampas conocidas
- Lo que es fácil hacer mal y el agente no puede deducir leyendo el código.

## Forma de trabajar
- Cuándo planificar antes de tocar código, tamaño de los cambios, qué explicar al
terminar.

## Límites
- ✅ Siempre: lo que debe hacer sin preguntar.
- ⚠ Pregunta antes: dependencias nuevas, archivos nuevos, cambios en el formato de
datos…
- 🚫 Nunca: lo que no debe tocar bajo ningún concepto.

## Verificación
- Cómo comprobar que un cambio funciona antes de darlo por terminado.


# AGENTS.md — Diario de Estudio
Web estática para registrar sesiones de estudio y motivarse viendo la racha de días
seguidos. Proyecto didáctico: el código debe poder entenderlo alguien que empieza a
programar.

## Stack y estructura
- HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler ni build.
- `index.html` (estructura), `styles.css` (estilos), `app.js` (lógica y datos).
- Debe funcionar abriendo `index.html` con doble clic (`file://`): nada de módulos ES
(`type="module"`), `fetch` a archivos locales ni nada que requiera servidor.

## Convenciones
- Textos de la interfaz en español.
- Código simple, nombres descriptivos y comentarios solo donde aporten.
- Diseño limpio y responsive; cualquier pantalla nueva debe verse bien en el móvil.

## Datos
- localStorage, clave `diario-estudio-sesiones`: array de `{ date: "AAAA-MM-DD", topic,
minutes }`.
- Si cambias la forma de los datos, mantén compatibilidad con lo ya guardado o el usuario
perderá sus sesiones.

## Fechas y racha (fácil equivocarse)
- Trabaja siempre con la fecha local del usuario. Nunca uses `toISOString()` ni `new
Date("AAAA-MM-DD")`: se interpretan en UTC y desplazan el día.
- Racha = días consecutivos con al menos 1 sesión que terminan hoy. Si hoy no hay sesión
pero ayer sí, la racha sigue viva y se cuenta desde ayer.
- Varias sesiones el mismo día cuentan como un solo día. Las fechas futuras no suman.

## Forma de trabajar
- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta.
- Cambios pequeños y enfocados; no reescribas lo que ya funciona.
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar.

## Límites
- ✅ Siempre: respetar las reglas de fechas y racha, mantener los textos en español.
- ⚠ Pregunta antes: crear archivos nuevos, cambiar el formato de los datos guardados.
- 🚫 Nunca: añadir dependencias, frameworks o un paso de build.

## Verificación
- No hay tests ni lint. Probar abriendo `index.html` en el navegador.
- Para empezar de cero: DevTools → Application → Local Storage → borrar la clave
`diario-estudio-sesiones`




# *ARCHIVOS ADICIONALES AL AGENTS.md*

### Creación del MEMORY.md

# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no
aporte.
## Estado actual
- v1 funcionando: registrar sesiones (fecha, tema, minutos), racha actual y lista de
sesiones.
- Datos en localStorage.
## Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer.
## Aprendizajes y errores a evitar
- (vacío por ahora)
## Próximos pasos
- (vacío por ahora)

### Adición al AGENTS.md para en funcionamiento de MEMORY.md

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

### Adición a la sección Límites de AGENTS.md

✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea.




# FIN DÍA 1: `(¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡RECAP!!!!!!!!!!!!!!!!!!)`

# AGENTS.md — [Nombre del proyecto]
[Una o dos frases: qué es, para quién y cuál es su objetivo.]

## Stack y estructura
- Tecnologías y versiones clave.
- Qué hay en cada carpeta o archivo importante (solo lo que no es obvio).

## Comandos
- Cómo ejecutar, probar, hacer lint y compilar (comandos exactos, copiables).

## Convenciones
- Estilo de código, nombres, idioma de comentarios y textos.
- Patrones que hay que seguir (y cuál es el archivo de referencia).

## Reglas de dominio / trampas conocidas
- Lo que es fácil hacer mal y el agente no puede deducir leyendo el código.

## Forma de trabajar
- Cuándo planificar antes de tocar código, tamaño de los cambios, qué explicar al
terminar.

## Límites
- ✅ Siempre: lo que debe hacer sin preguntar.
- ✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea.
- ⚠ Pregunta antes: dependencias nuevas, archivos nuevos, cambios en el formato de
datos…
- 🚫 Nunca: lo que no debe tocar bajo ningún concepto.

## Verificación
- Cómo comprobar que un cambio funciona antes de darlo por terminado.



# ==(Caso del Curso Brais Moure [MoureDev] + `Memoria & Límite adicional`)==
# AGENTS.md — Diario de Estudio
Web estática para registrar sesiones de estudio y motivarse viendo la racha de días
seguidos. Proyecto didáctico: el código debe poder entenderlo alguien que empieza a
programar.

## Stack y estructura
- HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler ni build.
- `index.html` (estructura), `styles.css` (estilos), `app.js` (lógica y datos).
- Debe funcionar abriendo `index.html` con doble clic (`file://`): nada de módulos ES
(`type="module"`), `fetch` a archivos locales ni nada que requiera servidor.

## Convenciones
- Textos de la interfaz en español.
- Código simple, nombres descriptivos y comentarios solo donde aporten.
- Diseño limpio y responsive; cualquier pantalla nueva debe verse bien en el móvil.

## Datos
- localStorage, clave `diario-estudio-sesiones`: array de `{ date: "AAAA-MM-DD", topic,
minutes }`.
- Si cambias la forma de los datos, mantén compatibilidad con lo ya guardado o el usuario
perderá sus sesiones.

## Fechas y racha (fácil equivocarse)
- Trabaja siempre con la fecha local del usuario. Nunca uses `toISOString()` ni `new
Date("AAAA-MM-DD")`: se interpretan en UTC y desplazan el día.
- Racha = días consecutivos con al menos 1 sesión que terminan hoy. Si hoy no hay sesión
pero ayer sí, la racha sigue viva y se cuenta desde ayer.
- Varias sesiones el mismo día cuentan como un solo día. Las fechas futuras no suman.

## Forma de trabajar
- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta.
- Cambios pequeños y enfocados; no reescribas lo que ya funciona.
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar.

## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

## Límites
- ✅ Siempre: respetar las reglas de fechas y racha, mantener los textos en español.
- ✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea.
- ⚠ Pregunta antes: crear archivos nuevos, cambiar el formato de los datos guardados.
- 🚫 Nunca: añadir dependencias, frameworks o un paso de build.

## Verificación
- No hay tests ni lint. Probar abriendo `index.html` en el navegador.
- Para empezar de cero: DevTools → Application → Local Storage → borrar la clave
`diario-estudio-sesiones`



# ==(Caso del Curso Brais Moure [MoureDev])==
# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no
aporte.
## Estado actual
- v1 funcionando: registrar sesiones (fecha, tema, minutos), racha actual y lista de
sesiones.
- Datos en localStorage.
## Decisiones (y por qué)
- Sin backend ni dependencias: cualquiera debe poder abrirlo con doble clic.
- Fecha editable en el formulario: permite registrar días pasados y ver la racha crecer.
## Aprendizajes y errores a evitar
- (vacío por ahora)
## Próximos pasos
- (vacío por ahora)


# Adición a la sección `Límites` de AGENTS.md Y Apartado de `Memoria`
✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea.

# Memoria [AGENT.md]
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).



# ==Promp de ejemplo para el modo Plan [MoureDev]==
Quiero añadir la "mejor racha": la racha más larga que he conseguido nunca, mostrada junto a la racha actual.

Antes de escribir el código, prepárame un plan con:
1. Cómo vas a calcular la mejor racha a partir de las sesiones guardadas, respetando las reglas de fechas y racha de AGENTS.md.
2. Qué archivos vas a modificar y qué cambia en cada uno.
3. Los casos límite y las dudas que debo recibir yo antes de empezar.
4. Qué actualizarías en AGENTS.md y en MEMORY.md

#


`FINAL DEL DÍA 1`