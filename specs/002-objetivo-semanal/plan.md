# Plan técnico — Objetivo semanal de estudio

Fuente: [spec](spec.md), aprobada expresamente por el usuario tras QA. El usuario aprobó este plan y sus [tareas](tasks.md); T1–T6 están completadas y la revisión final aprobó RF-1–RF-5.

## Archivos y responsabilidades

| Archivo | Responsabilidad | Cobertura |
|---|---|---|
| `app.js` | Cálculo semanal exacto, validación de la meta, lectura y guardado independientes, presentación y conexión con el ciclo existente del diario. | RF-1–RF-5 |
| `index.html` | En el indicador semanal, conservar el total y añadir un formulario nativo e independiente del de sesiones, con etiqueta, acción de guardado y espacios para progreso, logro y errores. | RF-1–RF-5 |
| `styles.css` | Adaptar solo el bloque semanal: foco visible sobre la portada, controles táctiles y ajuste de valores largos sin desbordar la página. | RF-1–RF-5; cierre |
| `tests/weekly-goal.test.cjs` (nuevo) | Probar las funciones reales de `app.js` con `node:test` y el patrón de `node:vm` de la suite del mapa. Probar el adaptador de la meta con almacenamiento simulado, sin datos reales. | RF-1–RF-5 |
| `tests/heat-map.test.cjs` | Mantener la suite existente como regresión; no necesita cambios. | RF-3, RF-5 |
| `MEMORY.md` | En implementación, registrar el estado verificado y las decisiones necesarias, según las reglas del repo. | Cierre |

El Diario seguirá abriendo por `file://` con el mismo script clásico, sin módulos ES, servidor, dependencias ni build. Los identificadores nuevos estarán en inglés y los textos visibles en español.

## Lógica pura y decisiones

Las funciones de cálculo no consultan DOM, almacenamiento ni reloj y no mutan las entradas. El cálculo de la semana recibe `today` (hoy) explícitamente; validación, formato y comparación no necesitan una fecha.

| Contrato previsto | Decisión y alternativa descartada | RF |
|---|---|---|
| `getWeeklyTotal(sessions, today)` devuelve el decimal exacto como texto, o el estado no disponible si el historial no es legible. | Sustituir `calcularMinutosSemana`, conservando su intervalo inclusivo de lunes local a hoy. Reutilizar `fechaLocal`, el avance por calendario sobre una copia de hoy y la validación de `normalizeHeatMapSession`. Reutilizar `sumDecimalMinutes` tal como la usa el mapa: acumula los minutos válidos con enteros escalados, también si algún valor guardado se representa en notación científica. No sumar los datos del mapa ni mantener dos contadores. Sin UTC, saltos fijos de 24 horas ni mutación del historial. | RF-3, RF-5 |
| `parseWeeklyGoal(raw)` devuelve el entero positivo canónico como texto o un resultado inválido. | Leer el texto original del campo, no `valueAsNumber`. Interpretar y validar el valor decimal exacto antes de cualquier coerción: parte fraccionaria realmente nula, signo positivo y límite inclusivo `9007199254740991`. Admitir coma o punto decimal en la entrada; una fracción no nula no debe desaparecer al aproximar. Si hay exponente, comprobar posición decimal y magnitud sin expandir exponentes desmesurados. Se descarta validar con `Number.isSafeInteger` después de convertir: para entonces la entrada puede haber cambiado. | RF-2, RF-5 |
| `isWeeklyGoalReached(total, goal)` y `formatExactMinutes(value)` reciben valores canónicos disponibles. | Como el total es no negativo y la meta entera, comparar la parte entera exacta del total con la meta mediante `BigInt`, sin modificar el total mostrado. Formatear el texto para español sin pasarlo a `Number` ni aplicar el límite actual de cifras significativas. Usar el mismo resultado de formato en el indicador y en «X de Y minutos». Se descarta comparar con el valor redondeado o limitar el progreso a la meta. | RF-3, RF-4 |

## Persistencia y actualización

- **Persistencia (RF-1, RF-2, RF-5).** Guardar solo la meta canónica en una clave propia, `diarioDeEstudio.objetivoSemanal`. Mantener intactos la clave y el formato de sesiones y su flujo de guardado. No guardar un acumulado ni añadir la meta al historial: una sesión retrospectiva debe contar al recalcular y un fallo de la meta no debe afectar las sesiones.
- **Lecturas y errores (RF-1, RF-5).** Reutilizar la lectura de sesiones ya hecha por `actualizar` y distinguir colección legible de historial no disponible. Leer la meta por separado: lectura exitosa sin clave significa ausencia; acceso fallido o valor inválido significa meta no disponible. Si falla el guardado, no actualizar la meta confirmada ni el progreso a partir del candidato; mostrar el error de guardado por separado. Los errores de meta no ocultan un total legible.
- **Aislamiento (RF-3–RF-5).** Calcular y presentar el resumen semanal antes del retorno por error de historial y fuera del renderizado de racha, mes y lista. Un registro inválido en una colección legible no debe impedir publicar el total semanal ni forzar a cambiar las reglas de esos otros indicadores. Si el historial es ilegible, mostrar «Total semanal no disponible», sin cifra ni logro: con una meta legible, mostrar su valor y «Progreso no disponible»; si se sabe que no hay meta, mantener la opción de fijarla.
- **Ciclo y controles (RF-1–RF-5).** Reusar `actualizar` al abrir, guardar una sesión o meta, recuperar foco o visibilidad, recibir el evento de almacenamiento existente y llegar a medianoche local. Obtener una sola referencia a hoy por actualización; al volver tras suspensión, recalcular desde esa fecha en vez de avanzar un contador. No añadir otro temporizador ni reiniciar la meta el lunes. Actualizar los mensajes sin reemplazar el formulario ni pisar texto en edición en actualizaciones de fondo. Usar mensajes visibles en español, asociados al control cuando corresponda, y anuncios de estado para los cambios relevantes. No añadir barra, porcentaje ni acción de quitar la meta.

## Verificación y riesgos

1. **Pruebas primero.** En cada cambio de lógica o persistencia, escribir y comprobar el fallo esperado antes de implementar; cerrar cada tarea con `node --test` en verde. Cargar el script real sin DOM con el patrón del mapa. Usar fechas explícitas y datos sintéticos. Probar límite válido y los dos enteros siguientes, fracciones que podrían redondearse a un entero, meta ausente/ilegible y lectura/escritura fallidas de forma independiente.
2. **Precisión, calendario y regresión.** Probar `0,3 + 32,3 + 27,4`, `59,99999999999999`, igualdad y exceso, y comprobar que el texto y el estado coinciden. Cubrir varias sesiones al día, sesiones atrasadas y futuras, historiales vacíos, mixtos y no disponibles, y entradas intactas. Ejecutar también `TZ=Europe/Madrid node --test` con los domingos de adelanto y atraso y el lunes a las 00:30 (todavía domingo en UTC), además del cruce de mes/año. La suite del mapa debe seguir en verde.
3. **Chrome DevTools.** Abrir `index.html` como archivo local en un contexto aislado y revisar consola. Fijar, editar y recargar la meta; registrar una sesión atrasada; verificar cruce de lunes con el diario abierto y retorno tras suspensión o cambio de visibilidad, usando reloj controlado en el contexto de prueba. Verificar los estados de error con datos ficticios y fallos selectivos por clave; comparar el historial guardado antes y después de operar sobre la meta. Probar con Tab y Enter, a 375 px y en ancho estrecho, y comprobar que texto, estados y foco se entienden sin depender del color, incluso con valores largos. Verificar también el formulario de sesiones y los indicadores previos con datos válidos.

Riesgos principales: redondeo antes de validar o mostrar, retorno temprano de la interfaz ante historial ilegible, y confusión entre lunes local y UTC tras una suspensión. Las pruebas dirigidas anteriores cubren esos puntos. No se detectaron decisiones funcionales pendientes para implementar los RF aprobados.
