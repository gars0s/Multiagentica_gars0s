# AGENTES Y SUBAGENTES:


Subagente puede ser llamado por un agente par trabajar en paralelo

1. **AGENTES**: Son los agentes principales que se encargan de resolver tareas complejas.
2. **SUBAGENTES**: Son los agentes que se encargan de resolver tareas más sencillas. 
`Se llaman con "@"`

Uso el @explore que es un lector para buscar en archivos. he pasado el siguiente promp: "@explore ¿dónde y cómo se crea la racha de estudio?"

> VAMOS A CREAR UN:
# MULTIAGENTE:

## EQUIPO DE SUBAGENTES QUE SE COORDINEN ENTRE SI:
<Estos van a hacer todos los pasos de SDD.>


Carpeta de "agents" en /.opencode => `/.opencode/agents/`

El coordinador debe ser de primer nivel, que delegará en subagentes.

## El flujo multiagente

`coordinador → planificador → implementador → revisor`

- (Agente) Coordinador: Organiza las fases y transmite el contexto.
- (Subagente) Planificador: Analiza la petición y diseña la solución.
- (Subagente) Implementador: Modifica el código y ejecuta las pruebas.
- (Subagente) Revisor: Comprueba el código frente al plan.

## Estructura Multiagente

project/
├── AGENTS.md, MEMORY.md
├── docs/...
├── specs/...
├── tests/...
├── .agents/
├── .opencode/
│ └── agents/
│ │ ├── coordinator.md
│ │ ├── planner.md
│ │ ├── implementer.md
│ │ └── reviewer.md
│ └── commands/...
└── <CÓDIGO DEL PROYECTO>

## Creación de coordinador(primario) y subagentes: 
`El coordinador tendrá mode: rimary y los demás mode: subagent`

*IMPORTANTE* Debes darle al agente los permisos que tiene, por ejemplo: 

# permissions:
- action: edit
resource: "*"
effect: deny
- action: shell
resource: "*"
effect: deny
...


`########### TEN SUMO CUIDADO CON LAS TABULACIONES EN LA #######`
`########## CREACIÓN DE SUBAGENTES, EN MUY IMPORTANTE. #########`

