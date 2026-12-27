// Writes content/docs/enchantments/index.mdx from the definition files and lang/en.yml of the Glintwork
// repository.
//
//   node scripts/generate-enchantments.mjs [--source <Glintwork checkout>] [--check]
//
// The checkout is --source, then the GLINTWORK_DIR environment variable, then ../Glintwork. With --check the
// page is not written: the script exits 1 when the page on disk differs from what it would write.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const check = args.includes('--check');
const sourceArg = args.includes('--source') ? args[args.indexOf('--source') + 1] : undefined;
const source = resolve(root, sourceArg ?? process.env.GLINTWORK_DIR ?? '../Glintwork');
const resources = join(source, 'src', 'main', 'resources');
const definitionDir = join(resources, 'enchantments');
const output = join(root, 'content', 'docs', 'enchantments', 'index.mdx');

if (!existsSync(definitionDir)) {
  console.error(`No definition files under ${definitionDir}. Pass --source <Glintwork checkout>.`);
  process.exit(1);
}

const readYaml = (path) => parse(readFileSync(path, 'utf8'));
const lang = readYaml(join(resources, 'lang', 'en.yml'));
// The order of groups.yml is the order of the sections of the page.
const groupOrder = Object.keys(readYaml(join(resources, 'groups.yml')).groups);
const categoryOrder = Object.keys(readYaml(join(resources, 'categories.yml')).categories);

// The enchantments of the definition files that the public release does not have yet, by id, with the version that
// brings them, which marks their rows. Empty when the public release has every one.
const arrivals = {
  allure: '0.6.0',
  cure: '0.6.0',
  double_catch: '0.6.0',
  ender_bane: '0.6.0',
  extinguish: '0.6.0',
  glass_breaker: '0.6.0',
  iron_stance: '0.6.0',
  nether_bane: '0.6.0',
  nightfall: '0.6.0',
};

const problems = [];

const enchantments = readdirSync(definitionDir)
  .filter((name) => name.endsWith('.yml'))
  .sort()
  .map((file) => {
    const id = file.slice(0, -'.yml'.length);
    const definition = readYaml(join(definitionDir, file));
    const text = lang.enchant?.[id];
    if (!text?.name) problems.push(`${file}: lang/en.yml has no enchant.${id}.name`);
    if (!text?.description) problems.push(`${file}: lang/en.yml has no enchant.${id}.description`);
    for (const group of definition.groups ?? []) {
      if (!groupOrder.includes(group)) problems.push(`${file}: groups.yml has no item group ${group}`);
    }
    for (const category of definition.categories ?? []) {
      if (!categoryOrder.includes(category)) problems.push(`${file}: categories.yml has no category ${category}`);
    }
    return {
      id,
      name: text?.name ?? id,
      description: text?.description ?? '',
      // A definition without the key is enabled.
      enabled: definition.enabled !== false,
      maxLevel: definition['max-level'],
      groups: definition.groups ?? [],
      categories: definition.categories ?? [],
      conflicts: definition.conflicts ?? [],
    };
  });

for (const id of Object.keys(arrivals)) {
  if (!enchantments.some((enchantment) => enchantment.id === id)) {
    problems.push(`arrivals names ${id}, which has no definition file`);
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

// The enchantments that are Glintwork's own are those of this category.
const originals = { category: 'glintwork', page: '/docs/enchantments/originals' };

const byId = new Map(enchantments.map((enchantment) => [enchantment.id, enchantment]));
const groupName = (id) => lang.group?.[id]?.name ?? id;
const categoryName = (id) => lang.category?.[id]?.name ?? id;
const isOriginal = (enchantment) => enchantment.categories.includes(originals.category);

/** Text for a table cell of an MDX page. */
function cell(text) {
  return String(text)
    .replaceAll('\\', '\\\\')
    .replaceAll('|', '\\|')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('{', '&#123;')
    .replaceAll('}', '&#125;')
    .replace(/\s+/g, ' ')
    .trim();
}

function describe(enchantment) {
  const conflicts = enchantment.conflicts.map((id) => byId.get(id)?.name ?? id);
  const suffix = conflicts.length > 0 ? ` Conflicts with ${conflicts.join(', ')}.` : '';
  const since = Object.hasOwn(arrivals, enchantment.id) ? ` From ${arrivals[enchantment.id]}.` : '';
  return cell(enchantment.description + suffix + since);
}

function table(rows) {
  return [
    '| Enchantment | Id | Max level | Categories | What it does |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(
      (enchantment) =>
        `| ${cell(enchantment.name)} | \`${enchantment.id}\` | ${enchantment.maxLevel} | ${enchantment.categories
          .map(categoryName)
          .map(cell)
          .join(', ')} | ${describe(enchantment)} |`,
    ),
  ].join('\n');
}

const enabled = enchantments.filter((enchantment) => enchantment.enabled);
const disabled = enchantments.filter((enchantment) => !enchantment.enabled);

// One section for each distinct groups list, in the order of the first group of the list in groups.yml.
const sections = new Map();
for (const enchantment of enabled) {
  const key = enchantment.groups.join(',');
  if (!sections.has(key)) sections.set(key, { groups: enchantment.groups, rows: [] });
  sections.get(key).rows.push(enchantment);
}
const position = (section) => section.groups.map((group) => groupOrder.indexOf(group));
const ordered = [...sections.values()].sort((a, b) => {
  const left = position(a);
  const right = position(b);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] ?? -1) - (right[i] ?? -1);
    if (difference !== 0) return difference;
  }
  return 0;
});
const byName = (a, b) => a.name.localeCompare(b.name, 'en');

// The paragraph on the enchantments that are Glintwork's own. Empty when none of them is enabled.
const own = enabled.filter(isOriginal);
const ownLines = [];
if (own.length > 0) {
  ownLines.push(
    `Of these, ${own.length} are Glintwork's own, which CrazyEnchantments does not have. They are in the category`,
    `\`${originals.category}\` and are described on [Glintwork originals](${originals.page}).`,
  );
  ownLines.push('');
}

/** The order of two versions such as 0.6.0: below 0 when a comes first. */
function compareVersions(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const difference = (left[i] ?? 0) - (right[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

/** Names joined as in a sentence: A, B and C. */
function sentenceList(names) {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

// One paragraph for each version that brings enabled enchantments the public release does not have yet.
const arrivalLines = [];
for (const version of [...new Set(Object.values(arrivals))].sort(compareVersions)) {
  const arriving = enabled.filter((enchantment) => arrivals[enchantment.id] === version).sort(byName);
  if (arriving.length === 0) continue;
  const earlier = enabled.filter(
    (enchantment) => !Object.hasOwn(arrivals, enchantment.id) || compareVersions(arrivals[enchantment.id], version) < 0,
  ).length;
  const one = arriving.length === 1;
  arrivalLines.push(
    `${sentenceList(arriving.map((enchantment) => enchantment.name))} ${one ? 'arrives' : 'arrive'} in Glintwork ${version}: a server on an earlier version has the other ${earlier},`,
    `and ${one ? 'its row' : 'each of their rows'} below ends with "From ${version}".`,
    '',
  );
}

const lines = [
  '---',
  'title: Enchantment list',
  `description: Every enchantment Glintwork ships, with the items it goes on, its highest level, its categories and what it does.`,
  '---',
  '',
  '{/* Generated by scripts/generate-enchantments.mjs from the Glintwork definition files and lang/en.yml. Do not edit. */}',
  '',
  `Glintwork ships ${enabled.length} enchantments that are switched on, listed here by the items they go on. Each`,
  'one is a file in `plugins/Glintwork/enchantments`, named after its id, and its name and description come from',
  '`enchant.<id>` in `lang/en.yml`. The id is what commands such as `/glintwork add` and `/glintwork info` take.',
  '',
  ...ownLines,
  ...arrivalLines,
  'A category is the tier a book of the enchantment is sold in, set in',
  '[categories.yml](/docs/configuration/categories-yml). An item group is a list of items in',
  '[groups.yml](/docs/configuration/groups-yml). To change an enchantment, edit its file and run',
  '`/glintwork reload`. To switch one off, set `enabled: false` in its file. The format is described in',
  '[Writing an enchantment](/docs/writing-enchantments).',
  '',
];

for (const section of ordered) {
  const rows = section.rows.sort(byName);
  lines.push(`## ${section.groups.map(groupName).join(', ')}`, '');
  lines.push(
    `Item ${section.groups.length === 1 ? 'group' : 'groups'}: ${section.groups.map((group) => `\`${group}\``).join(', ')}. ` +
      `${rows.length} ${rows.length === 1 ? 'enchantment' : 'enchantments'}.`,
    '',
  );
  lines.push(table(rows), '');
}

if (disabled.length > 0) {
  lines.push('## Switched off as shipped', '');
  lines.push(
    'These files ship with `enabled: false`. Set `enabled: true` and run `/glintwork reload` to try one.',
    '',
  );
  lines.push(
    [
      '| Enchantment | Id | Item groups | Max level | Categories | What it does |',
      '| --- | --- | --- | --- | --- | --- |',
      ...disabled
        .sort(byName)
        .map(
          (enchantment) =>
            `| ${cell(enchantment.name)} | \`${enchantment.id}\` | ${enchantment.groups
              .map((group) => `\`${group}\``)
              .join(', ')} | ${enchantment.maxLevel} | ${enchantment.categories
              .map(categoryName)
              .map(cell)
              .join(', ')} | ${describe(enchantment)} |`,
        ),
    ].join('\n'),
    '',
  );
}

// The entry of the page on the enchantments that are Glintwork's own. None when none of them is enabled.
const ownEntry = own.length > 0 ? [`- [Glintwork originals](${originals.page})`] : [];

lines.push('## How groups of enchantments behave', '');
lines.push(
  'These pages describe the rules the enchantments of one kind share: who they reach, their limits, their',
  'settings and what `/glintwork explain` shows for them.',
  '',
  ...ownEntry,
  '- [Mining and drop enchantments](/docs/enchantments/mining-and-drops)',
  '- [Farming enchantments](/docs/enchantments/farming)',
  '- [Projectile enchantments](/docs/enchantments/projectiles)',
  '- [Combat enchantments](/docs/enchantments/combat)',
  '- [Movement and aura enchantments](/docs/enchantments/movement-and-auras)',
  '- [Ally summons](/docs/enchantments/ally-summons)',
  '- [Wings](/docs/enchantments/wings)',
  '',
);

const page = lines.join('\n');

if (check) {
  const current = existsSync(output) ? readFileSync(output, 'utf8') : '';
  if (current !== page) {
    console.error(`${output} is out of date. Run "npm run enchantments:generate".`);
    process.exit(1);
  }
  console.log(`${output} matches ${enabled.length} enabled and ${disabled.length} disabled definitions.`);
} else {
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, page);
  console.log(`Wrote ${enabled.length} enabled and ${disabled.length} disabled enchantments to ${output}.`);
}
