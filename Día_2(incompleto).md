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





# MCP:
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

Usa Chrome DevTools para probar el Diario de Estudio:
1. Abre index.html en `Chrome`. (Aquí estamos utilizando el MCP)
2. Registra tres sesiones: hoy, ayer y anteayer.
3. Comprueba que la racha muestra 3 y que la mejor racha es correcta.
4. Revisa la consola por si hay errores.
5. Haz una captura en tamaño móvil (375 px de ancho).
Dime qué has comprobado y si has encontrado algún problema.