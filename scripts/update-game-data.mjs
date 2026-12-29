// Régénère src/data/game.json (recettes, objets, machines) avec les noms français du jeu,
// et télécharge les images des objets et des machines dans public/icons.
// Usage : npm run update-game-data
// Source : données extraites de Satisfactory par https://github.com/Albis0/ficsit_planner
import { mkdir, writeFile } from "node:fs/promises";

const SOURCE = "https://raw.githubusercontent.com/Albis0/ficsit_planner/HEAD";
const ICONS_DIR = new URL("../public/icons/", import.meta.url);

async function download(path) {
  const response = await fetch(`${SOURCE}/${path}`);
  if (!response.ok) throw new Error(`${path} : HTTP ${response.status}`);
  return response;
}

async function getJson(name) {
  return (await download(`src/data/${name}`)).json();
}

async function downloadIcon(id) {
  const response = await download(`public/icons/${id}.webp`);
  const image = Buffer.from(await response.arrayBuffer());
  await writeFile(new URL(`${id}.webp`, ICONS_DIR), image);
}

const [game, meta, french] = await Promise.all([
  getJson("gamedata.json"),
  getJson("meta.json"),
  getJson("names/fr.json"),
]);

const untranslated = new Set();
function translate(name) {
  if (!french[name]) untranslated.add(name);
  return french[name] ?? name;
}

function itemKind(item) {
  if (item.raw) return "raw";
  return /Ingot_C$/.test(item.id) ? "ingot" : "product";
}

const flows = (list) => list.map(({ item, rate }) => ({ item, rate }));

const recipes = game.recipes
  .map((recipe) => ({
    id: recipe.id,
    name: translate(recipe.name),
    alternate: recipe.kind === "alternate",
    machine: recipe.machine,
    power: recipe.power,
    inputs: flows(recipe.inputs),
    outputs: flows(recipe.outputs),
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "fr"));

const usedItems = new Set(
  recipes.flatMap((r) => [...r.inputs, ...r.outputs].map((f) => f.item)),
);
const usedMachines = new Set(recipes.map((r) => r.machine));

const items = {};
for (const id of [...usedItems].sort()) {
  const item = game.items[id];
  if (!item) throw new Error(`Objet inconnu : ${id}`);
  items[id] = {
    name: translate(item.name),
    imageUrl: `/icons/${id}.webp`,
    kind: itemKind(item),
    fluid: item.form !== "solid",
  };
}

const machines = {};
for (const id of [...usedMachines].sort()) {
  const machine = game.machines[id];
  if (!machine) throw new Error(`Machine inconnue : ${id}`);
  machines[id] = {
    name: translate(machine.name),
    imageUrl: `/icons/${id}.webp`,
    powerExp: machine.powerExp,
  };
}

// Images d'abord : si un téléchargement échoue, game.json n'est pas modifié.
await mkdir(ICONS_DIR, { recursive: true });
const pending = [...Object.keys(items), ...Object.keys(machines)];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (pending.length) await downloadIcon(pending.pop());
  }),
);

const output = { gameVersion: meta.gameVersion, items, machines, recipes };
await writeFile(
  new URL("../src/data/game.json", import.meta.url),
  JSON.stringify(output) + "\n",
);

console.log(
  `Satisfactory ${meta.gameVersion} : ${recipes.length} recettes, ` +
    `${usedItems.size} objets, ${usedMachines.size} machines.`,
);
if (untranslated.size) {
  console.log("Sans traduction :", [...untranslated].join(", "));
}
