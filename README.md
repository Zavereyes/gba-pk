# Juegos retro por NFC

Sitio estático (sin framework, sin build) para Vercel. Una sola página (`index.html`) carga
[EmulatorJS](https://emulatorjs.org) desde su CDN y abre un juego distinto según el parámetro
`j` de la URL. Cada etiqueta NFC guarda la URL de un juego.

## Juegos y URLs para grabar en los NFC

| Juego | Código | URL para el NFC |
|---|---|---|
| Pokémon Edición Rojo Fuego (GBA) | `8m38x5` | `https://MI-PROYECTO.vercel.app/?j=8m38x5` |
| Super Mario 64 (N64) | `m5t4xr` | `https://MI-PROYECTO.vercel.app/?j=m5t4xr` |

> Cambia `MI-PROYECTO.vercel.app` por el dominio real que te asigne Vercel.

Si el código no existe o falta el parámetro, la página solo muestra “Juego no encontrado”.

## Estructura

```
index.html                 Página del emulador
juegos.js                  Código → { nombre, rom, core }
roms/                      Archivos ROM
scripts/generar-juegos.js  Agrega a juegos.js los ROMs nuevos (no se publica)
vercel.json                Caché para ROMs y noindex
.vercelignore              Evita publicar este README y los scripts
```

## Agregar un juego nuevo

1. Copia el ROM a la carpeta `roms/`. Las extensiones válidas son:

   | Extensión | Core |
   |---|---|
   | `.nes` | `nes` |
   | `.smc`, `.sfc` | `snes` |
   | `.gb`, `.gbc` | `gb` |
   | `.gba` | `gba` |
   | `.md`, `.gen`, `.bin` | `segaMD` |
   | `.n64`, `.z64` | `n64` |

   GitHub no acepta archivos de más de 100 MB.

2. Genera la entrada con un código aleatorio (necesitas Node.js):

   ```bash
   node scripts/generar-juegos.js
   ```

   El script solo agrega los ROMs que aún no están en `juegos.js`: los códigos que ya
   tienes no cambian. También avisa si algún ROM pesa más de 100 MB.

   **Sin Node.js (desde la web de GitHub):** abre `juegos.js`, toca el lápiz ✏️ y agrega la
   entrada a mano antes del `};` final (pon una coma después de la entrada anterior). Usa un código
   inventado de 4 a 6 letras y números que no tenga relación con el nombre del juego:

   ```js
   "q4tz7w": {
     nombre: "Mi juego",
     rom: "roms/Mi juego.nes",
     core: "nes"
   },
   ```

3. Agrega una fila a la tabla de arriba con la URL `https://MI-PROYECTO.vercel.app/?j=CODIGO`.

4. Haz commit y push. Vercel publica el cambio solo.

5. Graba la URL en una etiqueta NFC (por ejemplo con la app **NFC Tools**: *Escribir → Añadir un
   registro → URL*).

### Importante al subir ROMs desde la web de GitHub

No renombres ni muevas un ROM con el editor web de GitHub (el lápiz ✏️): lo guarda como texto y
el archivo queda dañado. Súbelo directamente dentro de `roms/` con **Add file → Upload files**, o
usa git desde tu computadora.

## Notas

- El emulador y los controles táctiles vienen de `https://cdn.emulatorjs.org/stable/data/`.
  Los ROMs y `juegos.js` se cargan con rutas relativas desde tu propio dominio de Vercel.
- Al abrir la URL aparece un aviso de 20 segundos (se puede saltar) que recomienda no usar
  navegación privada. El emulador y el ROM se descargan solo cuando el aviso termina. Para
  cambiar la duración, edita `SEGUNDOS_AVISO` en `index.html`.
- Después del aviso el juego inicia solo, sin botón de “Iniciar juego”.
- En una pestaña normal el ROM se descarga una sola vez: `index.html` lo guarda en el navegador
  y en las siguientes visitas no se lo pide a Vercel. Se descarga de nuevo en modo privado, si
  se borran los datos del navegador o si el teléfono los limpia (Safari puede hacerlo tras 7
  días de uso sin entrar al sitio).
- Si reemplazas un ROM por otra versión, ponle un nombre de archivo distinto y actualiza `rom`
  en `juegos.js`. Con el mismo nombre, quien ya jugó seguirá viendo la versión anterior.
- Los controles en pantalla se muestran en todos los dispositivos (iPhone, Android, Mac y
  laptops). En computadora se pueden usar con clic del mouse/trackpad o con el teclado.
- Los navegadores no dejan sonar audio hasta que tocas la página. El juego arranca en silencio
  y el sonido se activa con el primer toque o tecla. En iPhone puede aparecer un botón para
  reanudar: tócalo una vez.
- Las partidas guardadas se quedan en el navegador del teléfono.
- `juegos.js` es público (el navegador lo necesita), así que alguien con conocimientos podría
  ver los códigos abriéndolo. Los códigos evitan que alguien adivine una URL, pero no son
  una protección fuerte.
- En iPhone, para jugar sin la barra de Safari, usa *Compartir → Agregar a inicio*.
