# FEATURES & SKILLS:

Ver los siguientes enlaces para:

SKILLS: https://www.skills.sh/

Starter Pack Skills
- **find-skills** (Vercel): busca e instala skills del ecosistema cuando necesitas
una capacidad nueva.
- **grill-me** (Matt Pocock): te hace preguntas sobre tu plan hasta cubrir todos
los casos antes de implementar.
- **frontend-design** (Anthropic): crea interfaces con un diseño cuidado y
profesional.
- **web-design-guidelines** (Vercel): revisa la interfaz y detecta problemas de
accesibilidad, UX y diseño.
- **systematic-debugging** (Jesse Vincent / obra): depura con método:
reproducir, aislar, formular hipótesis y verificar.

## Añado la skill: frontend-design (Anthropic): crea interfaces con un diseño cuidado y profesional.
Quita la pinta de "IA" que tiene la interface. Osea, que no se note de entrada que es una IA.





# Model Context Protocol (MCP):
`Model Context Protocol (MCP)`: https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro
Conexión con bases de datos al agente.

Think of MCP like a USB-C port for AI applications. Just as USB-C provides a standardized way to connect electronic devices, MCP provides a standardized way to connect AI applications to external systems.

"MCP es una especificación estándar que permite a los modelos de lenguaje acceder a herramientas y fuentes de información externas de forma estructurada."

## Web de inicialización de MCP's: https://opencode.ai/docs/mcp-servers
1. Crea o edita opencode.json en la raíz del proyecto.
2. Añade la configuración del servidor mcp que quieres agregar.
3. Reinicia OpenCode y ejecuta el comando /mcps para ver los MCPs instalados. Puedes activar o desactivar los MCPs.

## Directorio de MCPs:
- **https://registry.modelcontextprotocol.io**
- **https://mcp.directory**
- **https://mcpservers.org/es**


## ESQUELETO BÁSICO DE UNA MCP: `opencode.json`
{
    "$schema": "https://opencode.ai/config.json",
    "mcp": {
        "servers": {
        
        },
    },
}

[Conecto chrome-devtools-mcp]: https://github.com/ChromeDevTools/chrome-devtools-mcp/
(Sirve para interactuar con las herramientas de desarrollo del navegador, como inspeccionar el DOM, ejecutar scripts, etc.)

{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {                                    ##### `Añade esto a tu opencode.json, nueva version opencode` #####
      "chrome-devtools": {
        "type": "local",
        "command": ["npx", "-y", "chrome-devtools-mcp@latest", "--no-usage-statistics"]
      }
    }
  }
}

## PROMPT PARA HACER PRUEBAS CON EL MCP DE CHROME DEVTOOLS EN EL DIARIO DE ESTUDIO: 
Usa Chrome DevTools para probar el Diario de Estudio:
1. Abre index.html en `Chrome`. (Aquí estamos utilizando el MCP)
2. Registra tres sesiones: hoy, ayer y anteayer.
3. Comprueba que la racha muestra 3 y que la mejor racha es correcta.
4. Revisa la consola por si hay errores.
5. Haz una captura en tamaño móvil (375 px de ancho).
Dime qué has comprobado y si has encontrado algún problema.


# UTILIZACIÓN DE MCP EN AGENTS.md:
Cambio la verificación por "apertura de index.html" a "uso de Chrome DevTools para abrir index.html y probar su funcionalidad"

## Reemplazar
- No hay tests ni lint. Probar abriendo `index.html` en el navegador.
## Por
- No hay tests automáticos. Después de cada cambio, verifica con el MCP de Chrome
DevTools: abre `index.html`, prueba la funcionalidad, revisa la consola y comprueba la
vista móvil.

# Spec Driven Development (SDD):

Defino: 
1. Qué debe hacer el sistema
2. Requisitos
3. Límites
4. Criterios de Aceptación

`A partir de estas especificaciones podemos guiar la implementación y validar//comprobar el resultado.`

SDD se puede aplicar de varias maneras, yo utilizaré SDD de la manera Spec-Anchored:

# Spec-Anchored SDD: 
La spec se mantiene viva: conservas y actualizas la especificación para guiar la evolución del código. Es el más recomendable
para empezar.




## Estructura SDD:
project/
├── .opencode/,.agents/...
├── AGENTS.md, MEMORY.md
├── docs/
│ └── constitution.md
├── specs/
│ └── 001-nombre-spec/
│ │ ├── spec.md
│ │ ├── plan.md
│ │ └── tasks.md
│ └── 002-nombre-spec/...
│ └── 003-nombre-spec/...
├── tests/
└── <CÓDIGO DEL PROYECTO>




## SDD paso a paso
- **Paso 1:** Constitución (una vez por proyecto - constitution.md)

- **Paso 2:** Especificación (spec.md)
- **Paso 3:** Clarificación
- **Paso 4:** Planificación (plan.md)
- **Paso 5:** Tareas (tasks.md)
- **Paso 6:** Implementación
- **Paso 7:** Validación

- *Loop al paso 2:* Mantenimiento

[Hago_un_SDD_pasoApaso]

### docs/constitution.md:

`Para la creación de constitution.md utilizo la IA:`
Vamos a crear la constitución del Diario de Estudio. Es un proyecto que ya existe: lee
AGENTS.md, MEMORY.md y el código antes de proponer nada. Es un proyecto educativo que
debe poder mantener alguien que empieza a programar.
Proponme un docs/constitution.md con 6 principios innegociables, cortos y verificables,
que cubran: simplicidad del stack, relación entre spec y código,separación entre lógica e
interfaz, política de tests (sin instalar dependencias), protección de los datos del
usuario e idioma del código y los textos. Máximo 15 líneas. Espera mi aprobación.

`BRAIS CREA LA CONSTITUCIÓN EL MISMO, LO CUAL SI LA TENEMOS CLARA PODEMOS HACERLO O INCLUSO UTILIZAR LA IA PARA MODIFICAR UN "ESQUELETO DE CONSTITUCIÓN".`

[Inclusión_del_SDD_en_AGENTS.md:]
Introduzco un apartado de "#Comandos & #Reglas (Leer 'docs/constitution.md' y la spec activa)"

### specs/ 

`PLANTILLA GENÉRICA`

# Spec NNN — <Nombre de la funcionalidad>
## Contexto y objetivo
<Qué problema resuelve y por qué merece la pena. Un párrafo.>
## Usuarios / actores
<Quién lo usa.>
## Historias de usuario
- H1: Como <rol> quiero <acción> para <beneficio>.
## Requisitos funcionales (criterios de aceptación en EARS)
- RF-1: CUANDO <evento>, EL SISTEMA <respuesta> (salida/resultado esperado).
- RF-2: SI <condición no deseada>, ENTONCES EL SISTEMA <respuesta>.
- RF-3: MIENTRAS <estado>, EL SISTEMA <respuesta>.
- RF-4: EL SISTEMA <comportamiento permanente>.
## Requisitos no funcionales
<Solo los que apliquen: rendimiento, seguridad, plataformas, idioma...>
## Casos límite
<Vacíos, duplicados, datos corruptos, límites, concurrencia...>
## Fuera de alcance
<Lo que explícitamente NO se hace en esta iteración.>
## Criterios de finalización
<Ej.: todos los RF con test en verde + demo manual del flujo principal.>
## Dudas abiertas
- [NECESITA ACLARACIÓN] <duda>

### Clarificación: (PROMP)
`Ejemplo de Prompt para clarificar una especificación:`

Revisa specs/001-heat-map/spec.md como si fueras un QA muy profesional.
Lista: (1) ambigüedades restantes, (2) contradicciones entre requisitos,
(3) casos límite no cubiertos, (4) conflictos con docs/constitution.md.
No propongas soluciones todavía: solo detecta. Formato: lista numerada.


### Planificación: (PROMP) [Comenzamos a ver la forma en que implementaremos código] [plan.md]
`Ejemplo de Prompt para crear planificación de la especificación:`

Lee docs/constitution.md y specs/001-heat-map/spec.md. NO escribas
código. Genera specs/001-heat-map/plan.md con: qué archivos se crean o
modifican y qué responsabilidad tiene cada uno, qué funciones puras de lógica
se necesitan (con "hoy" como parámetro), algoritmo del mapa en pseudocódigo,
cómo se pinta en la interfaz, decisiones técnicas justificadas (y su
alternativa descartada) y estrategia de tests con node --test. Todo debe
respetar la constitución y cubrir todos los RF. Marca qué RF cubre cada parte.

### LE HA PASADO LA IMPLEMENTACIÓN antes,(6): 

### Task: (PROMP) [task.md]
`PARA CREAR LAS TASKS`



### Implementación: (PROMP)
[EJEMPLO]
Implementa SOLO la tarea T1 de specs/001-heat-map/tasks.md, siguiendo
plan.md y la constitución. Escribe primero los tests, luego el código.
Ejecuta node --test y muéstrame el resultado. Al terminar: marca T1 en
tasks.md, indica qué RF cubre y PÁRATE. No empieces T2.


### Validación: (PROMP) [Comprobación_Exaustiva_de_TODO]
[EJEMPLO]
Recorre specs/001-heat-map/spec.md requisito por requisito. Para cada uno indica qué test lo cubre y el resultado de ejecutarlo. Los RF de interfaz que no se puedan testear con node --test, verifícalos con Chrome DevTools (incluida la vista móvil). Si algún RF no está cubierto o falla, dilo claramente. Después comprueba los criterios de finalización y dame un veredicto: ¿la spec está cumplida?

`Nota: el paso de Clarificación puede realizarse nuevamente luego de los pasos 4 y 5 si algo no está claro.`


> He establecido nuevos <commands> para utilizarlos en la creación de SDD's. 

`TODOS beben de la skill: /sdd`