# Especificación: mapa de calor de estudio

## Contexto y objetivo

El Diario de Estudio ya muestra la racha actual, los minutos de esta semana y los días estudiados este mes. El mapa de calor permitirá detectar de un vistazo patrones de constancia y carga de estudio en las últimas 12 semanas, incluidos los días sin actividad.

## Usuarios

Personas que registran sus sesiones de estudio y quieren revisar sus hábitos, también desde el móvil o usando el teclado.

## Historias de usuario

- Como estudiante, quiero distinguir los días en que estudié de los días sin actividad para entender mi constancia.
- Como estudiante, quiero comparar la intensidad de distintos días y consultar sus minutos exactos para entender cuánto tiempo dediqué al estudio.
- Como estudiante, quiero que una sesión anotada con retraso cuente en el día en que estudié para que el mapa refleje mi historial.

## Requisitos funcionales

### RF-1. Período del mapa

- **Cuando** se muestre el mapa, **el Diario deberá** representar 12 columnas consecutivas: la semana actual a la derecha y las 11 anteriores a su izquierda, con siete filas de lunes a domingo según la fecha local.
- **Si** una fecha es posterior al día local de hoy, **el Diario deberá** mantener su celda visible y consultable, sin color de actividad y con una distinción perceptible sin depender del color frente a un día con 0 minutos.
- **Cuando** empiece un lunes local, **el Diario deberá** desplazar la ventana una semana: añadir la nueva semana y retirar la más antigua.
- **Cuando** cambie el día local con el mapa abierto, **el Diario deberá** actualizar qué fechas son futuras. **Cuando** la persona vuelva tras una suspensión, **el Diario deberá** reflejar el día local vigente al volver, incluso si han pasado varias semanas.

### RF-2. Minutos por día

- **Para cada** fecha del período hasta hoy inclusive, **el Diario deberá** sumar los minutos de todas las sesiones válidas de esa fecha. Un día sin sesiones válidas tendrá 0 minutos.
- **Cuando** se consulte el total, **el Diario deberá** mostrar la suma decimal sin redondearla a minutos enteros ni mostrar residuos de cálculo. La intensidad se determinará con la suma decimal exacta antes de darle formato.
- **Cuando** se registre una sesión válida dentro del período, **el Diario deberá** actualizar el total y la intensidad de la fecha de estudio, aunque sea anterior a hoy.
- **Si** una sesión queda fuera del período o corresponde a una fecha futura, **el Diario no deberá** incluirla en ningún total del mapa.

### RF-3. Intensidad y leyenda

- **Para cada** fecha no futura, **el Diario deberá** aplicar el nivel correspondiente al total del día, con los mismos umbrales en todo el mapa:

  | Minutos | Nivel |
  |---|---|
  | 0 | Sin color de actividad |
  | Más de 0 y menos de 15 | Suave |
  | Desde 15 y menos de 30 | Medio |
  | Desde 30 y menos de 60 | Intenso |
  | 60 o más | Máximo |

- **Mientras** el mapa esté visible, **el Diario deberá** mostrar una leyenda con los cinco niveles y sus intervalos.

### RF-4. Consulta de un día

- **Cuando** la persona consulte un día no futuro con ratón, teclado o toque, **el Diario deberá** comunicar la fecha local completa, el total de minutos y el nivel de intensidad en texto. Los minutos se muestran en el detalle del día; no es necesario imprimirlos en la cuadrícula.
- **Cuando** la persona consulte un día futuro con ratón, teclado o toque, **el Diario deberá** comunicar su fecha local completa y que es futura, sin atribuirle minutos ni intensidad.

### RF-5. Historial vacío o con errores

- **Si** un registro carece de una fecha válida o sus minutos no son un número finito mayor que cero, **el Diario deberá** omitir ese registro del mapa y conservarlo. La presencia de un registro inválido no impide contar los demás.
- **Si** una sesión válida fue guardada en un formato anterior compatible con el Diario, **el Diario deberá** contarla igual que una sesión reciente, sin modificarla.
- **Si** aún no existe historial, o el historial se puede leer y no contiene sesiones válidas dentro del período, **el Diario deberá** mostrar las 12 semanas sin actividad y distinguir los días futuros.
- **Si** no se puede acceder al historial o su contenido completo no se puede interpretar como una colección de sesiones, **el Diario deberá** mostrar «No se pudo cargar el mapa de estudio» en lugar de la cuadrícula y la leyenda.

## Requisitos no funcionales

- La fecha, los minutos, la leyenda y los mensajes se presentan en español.
- La información de actividad se puede consultar sin distinguir colores y sin usar ratón. En móvil se puede acceder a las 12 semanas y leer los detalles de cada día.
- La consulta y los errores del mapa no borran, corrigen ni modifican las sesiones guardadas.

## Casos límite

- Al pasar de domingo a lunes, los días estudiados de la semana anterior siguen visibles y solo sale del mapa la semana más antigua.
- El primer lunes de la ventana cuenta; el domingo inmediatamente anterior queda fuera.
- Al pasar de martes a miércoles, la celda del miércoles deja de ser futura sin desplazar la ventana. Si la persona vuelve tras dos semanas de suspensión, la ventana corresponde a la fecha local del regreso.
- La secuencia de días no se interrumpe al cruzar un mes, un año, el 29 de febrero o un cambio de hora. Una sesión a las 00:30 cuenta en su fecha local.
- Varias sesiones con minutos decimales se suman antes de asignar el nivel. Por ejemplo, 14,7 + 0,1 + 0,2 son 15 minutos y entran en nivel medio. Los totales exactos de 30 y 60 entran en intenso y máximo, respectivamente.
- Un historial con sesiones válidas e inválidas muestra la actividad válida. Si todos los registros se omiten, el mapa queda sin actividad; si el historial no se puede leer, muestra el error.

## Fuera de alcance

- Filtros, cambio del período y navegación por semanas anteriores a la ventana visible.
- Crear, editar o eliminar sesiones desde el mapa.
- Configurar los umbrales de intensidad o añadir estadísticas distintas del total diario.

## Criterios de finalización

- Las pruebas automatizadas de la lógica pasan sin instalar dependencias. Cubren los límites de la ventana, los cambios de día y semana, las sumas decimales, los umbrales y los registros inválidos.
- Se verifica que el mapa se actualiza al registrar una sesión atrasada y al volver tras una suspensión.
- Se puede consultar la información con ratón, teclado y toque, también en móvil y sin depender del color.
- Se comprueban por separado la ausencia de historial, los registros inválidos, las sesiones de formatos anteriores compatibles y el historial ilegible, sin perder ni modificar sesiones.

## Dudas abiertas

Ninguna. No quedan puntos marcados como [NECESITA ACLARACIÓN].
