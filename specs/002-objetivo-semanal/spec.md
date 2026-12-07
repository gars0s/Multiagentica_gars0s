# Especificación: objetivo semanal de estudio

Estado: aprobada por el usuario; implementación completada y revisión final aprobada.

## Contexto y objetivo

El Diario ya muestra los minutos estudiados esta semana. Un objetivo semanal permite comparar ese total con una meta personal y saber cuándo se ha alcanzado, sin volver a registrar sesiones ni mantener un contador aparte.

## Usuarios

Personas que registran sus sesiones en el Diario y quieren motivarse con una meta semanal, también desde el móvil o con el teclado.

## Historias de usuario

- Como estudiante, quiero fijar y ajustar mi meta de minutos para adaptarla al tiempo del que dispongo.
- Como estudiante, quiero consultar lo que llevo respecto a mi meta y saber cuándo la he alcanzado.

## Decisiones de la propuesta

1. La meta se mantiene de una semana a la siguiente; solo cambia el período del progreso. Así no hace falta volver a fijarla cada lunes.
2. La meta se puede editar en cualquier momento y el cambio se aplica a la semana en curso. Quitarla no forma parte de esta versión: basta con poder fijarla y ajustarla.
3. La meta se expresa en minutos enteros del 1 al 9 007 199 254 740 991, ambos incluidos. El límite garantiza que cada valor admitido se conserve sin alterar su valor. Esto no cambia los minutos decimales admitidos en las sesiones.
4. No hay meta predeterminada: hasta que la persona elija una, verá el total semanal o un aviso si no está disponible. En ambos casos podrá fijar la meta.
5. El progreso se muestra como «X de Y minutos», con una indicación textual de logro. No hace falta una barra, un porcentaje ni mostrar los minutos que faltan.

## Requisitos funcionales

### RF-1. Fijar y cambiar el objetivo

- **Mientras** se sepa que no hay un objetivo guardado, **el Diario deberá** ofrecer la opción de fijarlo y mostrar el total semanal si está disponible, sin mostrar progreso respecto de una meta ni estado de cumplimiento.
- **Cuando** la persona guarde un objetivo válido, **el Diario deberá** conservarlo al volver a abrir el Diario y mostrar el progreso con los minutos ya registrados en la semana en curso si el total está disponible.
- **Cuando** la persona guarde un nuevo valor válido para un objetivo existente, **el Diario deberá** sustituir el valor anterior y, si el total está disponible, actualizar de inmediato el progreso y el estado de cumplimiento, sin cambiar las sesiones.

### RF-2. Validar el valor

- **Si** la persona intenta guardar un valor vacío, no numérico, no finito, no entero o fuera del intervalo del 1 al 9 007 199 254 740 991 inclusive, **el Diario deberá** indicar en español el intervalo de enteros permitido y conservar el estado anterior: sin objetivo o con el último objetivo guardado. Un valor fuera del intervalo se rechazará, no se redondeará ni se sustituirá por un valor admitido.

### RF-3. Mostrar el progreso de la semana local

- **Cuando** el historial esté disponible, **el Diario deberá** sumar los minutos de todas las sesiones válidas desde el lunes local hasta hoy, ambos incluidos, incluso varias del mismo día y las anotadas con retraso que correspondan a ese intervalo. Las sesiones de la semana anterior o de fechas futuras no cuentan.
- **Mientras** el total semanal esté disponible, **el Diario deberá** mostrar la suma decimal exacta, sin redondearla. **Si** hay una meta disponible, **el Diario deberá** mostrar esa misma suma como minutos estudiados en «X de Y minutos».
- **Cuando** se guarde una sesión o cambie el día local, **el Diario deberá** actualizar el total semanal y el progreso si están disponibles. **Cuando** se abra el Diario o se vuelva a él tras una suspensión, **el Diario deberá** usar la semana local vigente.
- **Cuando** comience un lunes local, **el Diario deberá** mantener el objetivo y, si el historial está disponible, mostrar únicamente los minutos de la nueva semana: cero si no hay sesiones válidas para esa semana.

### RF-4. Indicar el cumplimiento

- **Si** la suma decimal exacta del total semanal iguala o supera el objetivo, **el Diario deberá** indicar en texto que se ha alcanzado la meta y seguir mostrando la suma exacta, aunque supere el objetivo.
- **Si** la suma decimal exacta es inferior al objetivo, **el Diario no deberá** indicar que se ha alcanzado la meta ni presentar el total como igual al objetivo.

### RF-5. Distinguir errores de estados vacíos y proteger el historial

- **Si** no se puede recuperar el objetivo guardado, **el Diario deberá** comunicar que el objetivo no está disponible, sin presentarlo como si no se hubiera fijado ninguno. El total semanal seguirá disponible si se puede obtener.
- **Si** no se puede guardar un objetivo nuevo o un cambio, **el Diario deberá** avisar del fallo y no mostrar el valor propuesto como guardado.
- **Si** el historial no se puede leer o su contenido completo no se puede interpretar como una colección de sesiones, **el Diario deberá** indicar «Total semanal no disponible», sin mostrar un total numérico ni un estado de cumplimiento. **Si** hay una meta disponible, **el Diario deberá** mostrar su valor e indicar «Progreso no disponible». **Si** se sabe que no hay meta, **el Diario deberá** mantener la opción de fijarla, sin exigir que se recupere el historial.
- **Si** el historial es una colección legible, **el Diario deberá** usar los mismos registros para el total semanal y el progreso. Para ambos, una sesión es válida si tiene una fecha de calendario local válida y sus minutos son un número finito mayor que cero. Los registros inválidos no se contarán ni impedirán contar los válidos. **Si** no hay historial guardado o no hay sesiones válidas que correspondan a la semana hasta hoy, **el Diario deberá** mostrar cero minutos, incluso si todos los registros son inválidos.
- **Cuando** se configure, consulte o actualice el objetivo, o se produzca un error al hacerlo, **el Diario deberá** conservar intacto el historial, incluidos los registros omitidos y las sesiones de formatos anteriores compatibles.

## Requisitos no funcionales

- La información y los mensajes estarán en español. Se podrá fijar y cambiar la meta con teclado o en móvil y entender el cumplimiento sin depender del color.

## Casos límite

- El paso de domingo a lunes cambia el progreso, no la meta, aunque el Diario haya quedado abierto o suspendido. Vale también si coinciden un cambio de mes o año.
- Una sesión del lunes a las 00:30 cuenta en la nueva semana según la fecha local. Una sesión del domingo de cambio de hora cuenta ese domingo; el cambio horario no adelanta ni retrasa el inicio de la semana.
- Para una meta de 60, tres sesiones de 0,3, 32,3 y 27,4 minutos suman 60 y cumplen la meta. Un total de 59,99999999999999 no se presenta como 60 ni como logro. Con 75 se indica el logro y se muestran los 75 minutos.
- Al bajar una meta por debajo del total actual, se indica el logro; al subirla por encima del total, deja de indicarse. El total no cambia.

## Fuera de alcance

- Quitar la meta, fijar metas distintas por semana o consultar metas y resultados de semanas anteriores.
- Añadir recordatorios, porcentajes, barras de progreso o indicadores de minutos pendientes.
- Cambiar el período del total semanal, reparar registros del historial o cambiar otros indicadores del Diario.

## Criterios de aceptación

| RF | Comprobación |
|---|---|
| RF-1 | Con sesiones guardadas y sin meta, se ve el total y se ofrece fijarla. Al guardar una meta, las sesiones de la semana ya cuentan y la meta sigue visible al reabrir el Diario. Al editarla, cambia la meta, no el total semanal. |
| RF-2 | Se aceptan 1, 120 y 9007199254740991 minutos sin alterar el valor; se rechazan un campo vacío, texto, 0, −1, 12,5, 9007199254740992 y 9007199254740993. Este último no se guarda redondeado. Un intento inválido deja intacta la última meta y no crea una si antes no existía. |
| RF-3 | Si hoy es martes, dos sesiones del lunes de 10 y 5 minutos y una del martes de 20 dan 35 minutos; una del domingo anterior y otra del miércoles no suman. Una sesión atrasada de 5 minutos del lunes eleva el progreso a 40. Sin sesiones para la nueva semana, el progreso pasa a 0 y la meta se conserva tanto al llegar el lunes con el Diario abierto como al abrirlo o volver tras una suspensión. |
| RF-3 | Con una sesión del domingo anterior y otra del lunes a las 00:30 en una zona donde aún es domingo en UTC, solo la del lunes cuenta. En fechas de adelanto y atraso del reloj, las sesiones del domingo se incluyen en su semana hasta el lunes local y dejan de contar al comenzar la nueva semana. |
| RF-3, RF-4 | Con una meta de 60, tres sesiones de 0,3, 32,3 y 27,4 minutos suman 60 en el total y en el progreso, y se indica el logro. Si el total es 59,99999999999999, ambas vistas muestran ese valor, no 60, y no indican logro. Con 75 se muestran «75 de 60 minutos» y el logro. Si se sube la meta a 90, los 75 minutos no cambian y el logro deja de indicarse. |
| RF-1, RF-5 | Con historial ilegible y sin meta guardada, se muestra «Total semanal no disponible» y es posible fijar una meta si el guardado funciona. Al guardarla, se muestra su valor y «Progreso no disponible», sin cero ni logro. Un fallo al recuperar la meta se distingue de no haberla fijado; si el total es legible, sigue visible. Tras un fallo al guardar un cambio, no se muestra el nuevo valor como guardado. |
| RF-5 | Una colección con sesiones válidas de 10 y 5 minutos de esta semana, una fecha imposible y minutos no válidos muestra 15 tanto en el total como en el progreso. Sin historial guardado, con una colección vacía o con todos los registros inválidos, ambas cifras son 0 si hay meta. Ningún registro se elimina ni se modifica al consultar, fijar o editar la meta, ni ante un fallo. |

## Criterios de cierre

- Se comprueba que es posible fijar y editar la meta usando solo el teclado y en móvil, y que el valor, el progreso y el logro se entienden por el texto, sin depender del color.
- Las pruebas automatizadas de la lógica pasan con `node --test` sin instalar paquetes. Cubren la validación, los totales y el cumplimiento exactos, los estados de historial y los límites de la semana local, incluidos el lunes a las 00:30 y los cambios de hora. No se avanza si falla alguna prueba.

## Dudas abiertas

No quedan dudas abiertas. La revisión final aprobó los requisitos RF-1–RF-5.
