# JSON Viewer

Herramienta web para pegar, validar, formatear y explorar JSON en el navegador. Pensada para `json.ptrianda.com`, con identidad visual basada en **Catppuccin Mocha**.

Todo el procesamiento ocurre en el cliente: no hay backend, autenticación, base de datos ni llamadas a APIs externas. El JSON que pegás nunca sale del navegador.

## Funcionalidades

- Editor JSON con CodeMirror 6: números de línea, resaltado de sintaxis, historial y plegado.
- Validación automática con `JSON.parse` y errores con línea y columna.
- Vista de árbol jerárquica con objetos, arrays, strings, números, booleanos y `null`.
- Expansión y contracción por nodo, expandir/contraer todo y conteo de elementos.
- Copiar el JSON completo, el valor de una propiedad, una estructura completa o la ruta seleccionada.
- Formateo con indentación de 2 espacios.
- Ruta tipo JSONPath (`$.users[0].name`) del nodo seleccionado.
- Estado vacío, válido, inválido y de procesamiento por pestaña.
- Notificaciones discretas y feedback de copiado.
- Atajos de teclado y diseño responsive (paneles apilados en pantallas pequeñas).
- Pestañas con creación, selección, renombrado y cierre; cada una conserva su contenido y selección.
- Vista dividida en dos columnas: dos archivos con editor y árbol propios en la misma pantalla.
- Persistencia automática en `localStorage`: los documentos, nombres y la vista dividida sobreviven a recargas.
- Modo vi opcional para el editor (`h`, `j`, `k`, `l`, `dd`, `ciw`), apagado por defecto.
- Filtro jq opcional en el árbol, apagado por defecto, con un subconjunto del lenguaje evaluado en el navegador.
- Configuración desde el engranaje del encabezado; las dos opciones se guardan con el espacio de trabajo.
- Bienvenida con instrucciones y enlace a ptrianda.com; se oculta para siempre al guardar un archivo o con “No volver a mostrar”.
- Guardado explícito por pestaña: pide el nombre del archivo y lo persiste en `localStorage`; desde el mismo diálogo se descarga como `<nombre>.json`.
- Interfaz con la paleta Catppuccin Mocha.

## Stack

| Dependencia | Versión |
| --- | --- |
| React + React DOM | 19 |
| TypeScript | 7 |
| Vite | 8 |
| Tailwind CSS | 4 |
| CodeMirror | 6 |
| CodeMirror Vim | 6 |
| micro-jq | 2 |
| Zustand | 5 |
| Lucide React | 1 |
| Vitest + Testing Library | 5 / 16 |

Las versiones exactas están en `package.json` y `package-lock.json`. Requiere Node.js 24 o superior y npm 11 o superior.

## Instalación y desarrollo

```bash
npm ci
npm run dev
```

Vite levanta la aplicación en `http://localhost:5173`.

### Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con HMR. |
| `npm run build` | Chequeo de tipos y build de producción en `dist/`. |
| `npm run preview` | Sirve el build de producción localmente. |
| `npm test` | Ejecuta la suite una vez. |
| `npm run test:watch` | Ejecuta la suite en modo watch. |
| `npm run typecheck` | Solo chequeo de tipos. |

## Estructura

```text
src/
├── app/                  # Composición de la aplicación
├── components/
│   ├── common/           # Botones, logo, toasts, estados vacío/error
│   ├── editor/           # CodeMirror, panel y barra de estado
│   ├── layout/           # Header y barra de pestañas
│   ├── toolbar/          # Acciones del editor
│   └── tree-view/        # Árbol recursivo, panel y filas
├── features/
│   ├── clipboard/        # Copiado con fallback
│   ├── json-example/     # Documento de ejemplo
│   ├── json-format/      # Formateo a 2 espacios
│   └── json-parser/      # Validación y errores con posición
├── hooks/                # Parseo con debounce, atajos, acciones, copiado
├── stores/               # Estado global con Zustand
├── styles/               # Tailwind + tokens Catppuccin
├── test/                 # Setup de Vitest
├── types/                # Tipos JSON estrictos
└── utils/                # Árbol, rutas y helpers
```

La lógica pura (parseo, formateo, serialización, expansión y copiado) está separada de los componentes para poder reutilizarla o moverla a un Web Worker en el futuro.

## Cómo funciona

- **Parseo**: `JSON.parse` dentro de `parseJson`. Nunca se usa `eval` ni `new Function`. Los errores nativos se normalizan y se calcula línea/columna a partir de la posición reportada por el motor.
- **Debounce**: el texto se analiza 150 ms después de la última edición para mantener fluida la escritura. Mientras tanto se muestra el estado "Procesando…".
- **Formateo**: valida, aplica `JSON.stringify(value, null, 2)` y reemplaza el contenido del editor conservando el resaltado.
- **Árbol**: componente recursivo propio. Por defecto expande los dos primeros niveles; los nodos se renderizan solo cuando su padre está expandido.
- **Rutas**: cada nodo conoce su ruta (`string | number[]`) y se muestra en formato JSONPath.
- **Copiado**: Clipboard API con fallback a `document.execCommand('copy')`; siempre con notificación de éxito o error.
- **Pestañas**: cada pestaña guarda su texto, resultado del parser y nodo seleccionado. El árbol se reinicia al cambiar de archivo.
- **Vista dividida**: dos columnas independientes, cada una con selector de archivo, editor y árbol. En pantallas pequeñas se muestra un solo panel.
- **Persistencia**: `localStorage` guarda pestañas, nombres, selección y estado del split con un debounce de 250 ms. El resultado del parser se recalcula al cargar, no se persiste. El contenido queda sin cifrar en el navegador: no uses la app con datos sensibles en equipos compartidos.
- **Privacidad**: sin `fetch` para procesar el JSON y sin fuentes externas. Vercel Analytics mide visitas agregadas sin cookies ni datos del documento; la CSP de Nginx solo permite recursos del propio origen. Los datos guardados quedan en el navegador.

### Atajos

| Atajo | Acción |
| --- | --- |
| `Ctrl/Cmd + Shift + F` | Formatear JSON. |
| `Ctrl/Cmd + Shift + L` | Limpiar editor. |
| `Ctrl/Cmd + C` | Copiar selección del editor (comportamiento nativo). |
| `Enter` / `Espacio` | Seleccionar nodo del árbol. |
| `←` / `→` | Contraer / expandir el nodo enfocado. |

## Tests

```bash
npm test
```

Cubren:

- Parseo de JSON válido con objetos y arrays anidados.
- Detección de JSON inválido con línea/columna y entradas truncadas.
- Valores primitivos, `null` y strings vacíos.
- Formateo con indentación de 2 espacios y errores.
- Copiado con Clipboard API, fallback y fallo total.
- Render del árbol, conteos, expansión/contracción y estados vacío/inválido.
- Copiado de valores, estructuras y rutas.
- Acciones del editor: formatear, limpiar, cargar ejemplo y copiar.
- Pestañas: crear, activar, renombrar, cerrar y aislar contenido entre documentos.
- Vista dividida: activar, intercambiar paneles y cerrar pestañas sin duplicar archivos.
- Persistencia: serialización, descarte de datos inválidos y restauración del split.

## CI y seguridad

- GitHub Actions ejecuta `npm ci`, `npm audit --omit=dev`, typecheck, tests y build en cada push a `main` y en cada pull request.
- Dependabot vigila las dependencias de npm y las GitHub Actions, con alertas y actualizaciones de seguridad activadas.
- El repositorio es privado. No se commitean `.env`, secretos, `node_modules` ni `dist`.
- Para reportar una vulnerabilidad, seguí [`SECURITY.md`](SECURITY.md).

## Build de producción

```bash
npm run build
npm run preview
```

El resultado queda en `dist/` y puede servirse con cualquier servidor estático que redirija las rutas desconocidas a `index.html`.

## Docker

```bash
docker build -t json-viewer .
docker run --rm -p 8080:80 json-viewer
```

Abrir `http://localhost:8080`.

El `Dockerfile` es multi-stage:

1. `node:24-alpine` instala dependencias y ejecuta el build.
2. `nginx:1.27-alpine` sirve `dist/` con la configuración de `nginx.conf`.

La imagen incluye un healthcheck en `/healthz`.

### Nginx

`nginx.conf` incluye:

- Fallback SPA a `index.html`.
- Gzip para JS, CSS, JSON y SVG.
- Cache largo para `/assets/` y `no-cache` para el HTML.
- Cabeceras de seguridad y CSP restrictiva.
- `server_tokens off`.

## Despliegue en `json.ptrianda.com`

1. Apuntar el registro DNS del dominio al servidor.
2. Publicar el contenedor en el puerto deseado (por ejemplo `127.0.0.1:8080:80`).
3. Terminar TLS en un proxy inverso (Caddy, Traefik o Nginx con Certbot) y redirigir a ese puerto.

## Decisiones y límites actuales

- Las pestañas y el contenido se guardan en `localStorage` (clave `json-viewer.workspace.v1`). No hay historial ni sincronización entre dispositivos.
- El árbol renderiza hasta 1000 hijos por contenedor y expande hasta 5000 nodos con "Expandir todo". Es una salvaguarda de rendimiento; para JSON enormes conviene virtualización o un Web Worker.
- La indentación visual se limita a 20 niveles para que estructuras muy profundas sigan siendo utilizables.
- La vista dividida es solo en columnas; no hay división horizontal (arriba/abajo).
- Latte queda definido en CSS (`[data-theme="latte"]`) pero la interfaz usa Mocha y no hay selector de tema.
- Sin dependencia extra de árbol: el componente propio permite controlar tipos, copiado, rutas y estilos Catppuccin.

## Fuera de alcance (por ahora)

Comparación de JSON, división horizontal, JSONPath interactivo, filtros, historial, sincronización, backend y autenticación. La estructura por features y el estado centralizado permiten agregarlos sin reescribir la base.
