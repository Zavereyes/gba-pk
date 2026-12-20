#!/usr/bin/env node
// Revisa la carpeta /roms y agrega a juegos.js una entrada para cada ROM nuevo.
// Los juegos que ya están en juegos.js conservan su código (así no se rompen tus NFC).
// Uso:  node scripts/generar-juegos.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const RAIZ = path.join(__dirname, "..");
const ROMS = path.join(RAIZ, "roms");
const ARCHIVO = path.join(RAIZ, "juegos.js");
const LIMITE_GITHUB = 100 * 1024 * 1024;

const CORES = {
  ".nes": "nes",
  ".smc": "snes", ".sfc": "snes",
  ".gb": "gb", ".gbc": "gb",
  ".gba": "gba",
  ".md": "segaMD", ".gen": "segaMD", ".bin": "segaMD",
  ".n64": "n64", ".z64": "n64",
};

// Sin letras/números que se confunden (0/o, 1/l/i).
const ALFABETO = "abcdefghjkmnpqrstuvwxyz23456789";
function codigoAleatorio(existentes) {
  let c;
  do {
    const largo = 6;
    c = "";
    while (c.length < largo) {
      const b = crypto.randomBytes(1)[0];
      if (b < 248) c += ALFABETO[b % ALFABETO.length]; // 248 = 31*8, sin sesgo
    }
  } while (existentes.has(c));
  return c;
}

function nombreBonito(archivo) {
  return path.basename(archivo, path.extname(archivo))
    .replace(/\s*[\(\[][^\)\]]*[\)\]]/g, "")
    .replace(/[_.]+/g, " ")
    .trim();
}

// Leer juegos.js actual (si existe).
let juegos = {};
if (fs.existsSync(ARCHIVO)) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(ARCHIVO, "utf8"), ctx);
  juegos = ctx.window.JUEGOS || {};
}
const romsRegistrados = new Set(Object.values(juegos).map((j) => j.rom));
const codigos = new Set(Object.keys(juegos));

const archivos = fs.readdirSync(ROMS).filter((f) => !f.startsWith(".")).sort();
let nuevos = 0;
for (const f of archivos) {
  const ext = path.extname(f).toLowerCase();
  const tam = fs.statSync(path.join(ROMS, f)).size;
  if (tam > LIMITE_GITHUB) {
    console.warn(`⚠️  ${f} pesa ${(tam / 1048576).toFixed(1)} MB: GitHub no acepta archivos de más de 100 MB.`);
  }
  if (!CORES[ext]) {
    console.warn(`(omitido) ${f}: extensión ${ext || "sin extensión"} no reconocida`);
    continue;
  }
  const rom = "roms/" + f;
  if (romsRegistrados.has(rom)) continue;
  const codigo = codigoAleatorio(codigos);
  codigos.add(codigo);
  juegos[codigo] = { nombre: nombreBonito(f), rom, core: CORES[ext] };
  console.log(`+ ${codigo}  ${f}  (${CORES[ext]})`);
  nuevos++;
}

// Avisar de entradas cuyo ROM ya no existe.
for (const [c, j] of Object.entries(juegos)) {
  if (!fs.existsSync(path.join(RAIZ, j.rom))) console.warn(`⚠️  ${c}: no existe ${j.rom}`);
}

const cuerpo = Object.entries(juegos)
  .map(([c, j]) =>
    `  ${JSON.stringify(c)}: {\n    nombre: ${JSON.stringify(j.nombre)},\n    rom: ${JSON.stringify(j.rom)},\n    core: ${JSON.stringify(j.core)}\n  }`)
  .join(",\n");
fs.writeFileSync(
  ARCHIVO,
  `// Código (el valor de ?j= en la URL) → juego.\n` +
  `// Las rutas de "rom" son relativas a la raíz del sitio.\n` +
  `// Para agregar juegos: pon el ROM en /roms y ejecuta  node scripts/generar-juegos.js\n` +
  `window.JUEGOS = {\n${cuerpo}\n};\n`
);
console.log(nuevos ? `Listo: ${nuevos} juego(s) nuevo(s).` : "No hay juegos nuevos.");
