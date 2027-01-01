// Writes the REST API v2 reference pages from api/openapi.json: api/api-reference-front and api/api-reference-admin in Vietnamese,
// English and Japanese. Plain Markdown, no HTML.
//
// The English text comes from the description itself; the others from api/reference-i18n/{vi,ja}.json, a map "English" -> "translation".
//
//   node tools/openapi-to-markdown.mjs                 writes the pages
//   node tools/openapi-to-markdown.mjs --check         writes nothing; fails when a page is out of date or a translation is missing
//   node tools/openapi-to-markdown.mjs --lang=vi       only these languages (comma-separated)
//
// api/openapi.json is a copy of docs/api/openapi.json of the source code. No package is needed.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = join(dirname(fileURLToPath(import.meta.url)), '..', 'api');
const PREFIX = { 'api-reference-front': '/api/v2/front/', 'api-reference-admin': '/api/v2/core/' };
const TAGS = { 'api-reference-front': 'Front · ', 'api-reference-admin': 'Admin · ' };
const LANGUAGES = {
    vi: ['_vi', '🇻🇳 Tiếng Việt', ' (hiện tại)', 'Ngôn ngữ', '📅 **Cập nhật lần cuối:** %s · ✍️ **Tác giả (Author):** GP247'],
    en: ['', '🇬🇧 English', ' (current)', 'Language', '📅 **Last updated:** %s · ✍️ **Author:** GP247'],
    ja: ['_ja', '🇯🇵 日本語', '（現在）', '言語', '📅 **最終更新:** %s · ✍️ **作成者 (Author):** GP247'],
};
/** Schemas that wrap a record; never shown as one. */
const ENVELOPES = ['ListEnvelope', 'ListMeta', 'ListLinks', 'Error'];
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
/** The admin screen an account needs, by its path. */
const SCREENS = {
    product: 'Products', category: 'Categories', brand: 'Brands', supplier: 'Suppliers', customer: 'Customers', order: 'Orders',
    banner: 'Banners', page: 'Pages',
};

const spec = JSON.parse(readFileSync(join(API, 'openapi.json'), 'utf8'));
const schemas = spec.components.schemas;
let lang = 'en';
let suffix = '';
const dictionary = { vi: {}, ja: {} };
const used = { vi: new Set(), ja: new Set() };
const missing = { vi: new Set(), ja: new Set() };

/** `text` in the language of the page. */
function t(text) {
    if (lang === 'en' || !text) return text ?? '';
    used[lang].add(text);
    if (!(text in dictionary[lang])) {
        missing[lang].add(text);
        return text;
    }
    return dictionary[lang][text];
}

/** Anchor of a heading as GitHub makes it. */
function anchor(heading) {
    return heading.replace(/[`*]/g, '').trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replaceAll(' ', '-');
}

/** `text` for a table cell or a line: no HTML can form and no cell breaks. */
function cell(text) {
    return (text ?? '').trim().replaceAll('|', '\\|').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/\r?\n/g, ' ');
}

const linked = (name) => `[${name}](#${anchor(name)})`;
const refs = (node) => [...JSON.stringify(node).matchAll(/"#\/components\/schemas\/([A-Za-z0-9]+)"/g)].map((found) => found[1]);
const kindOf = (node) => [node.type ?? 'object'].flat();

/** Kind of a value, for people. */
function typeOf(node = {}) {
    if (node.$ref) return linked(basename(node.$ref));
    if (kindOf(node).includes('array')) return `${t('list of')} ${typeOf(node.items)}`;
    return `\`${kindOf(node).join(' \\| ')}\`${node.format ? ` (${node.format})` : ''}`;
}

/** An example of `node`. */
function example(node = {}, depth = 0) {
    if ('example' in node) return node.example;
    if (node.$ref) return depth > 3 ? {} : example(schemas[basename(node.$ref)], depth + 1);
    if (node.allOf && !node.properties) return Object.assign({}, ...node.allOf.map((part) => example(part, depth)));
    const kind = kindOf(node)[0];
    if (kind === 'array') return [example(node.items, depth + 1)];
    if (kind === 'object' || node.properties) {
        const fields = Object.entries(node.properties ?? {}).filter(([, child]) => !child['x-gp247-include']);
        return Object.fromEntries(fields.map(([name, child]) => [name, example(child, depth + 1)]));
    }
    return { integer: 0, number: 0, boolean: false }[kind] ?? '';
}

/** Status and body schema of the answer that means success. */
function success(operation) {
    const found = Object.entries(operation.responses).find(([status]) => status.startsWith('2'));
    return found ? [found[0], found[1].content?.['application/json']?.schema] : ['200', undefined];
}

/** What the body of a success holds. */
function told(schema) {
    const parts = schema?.allOf ?? (schema ? [schema] : []);
    const list = parts.some((part) => part.$ref === '#/components/schemas/ListEnvelope');
    for (const part of parts) {
        const data = part.properties?.data;
        if (data?.items?.$ref) {
            const of = `\`data\`: ${t('list of')} ${linked(basename(data.items.$ref))}`;
            return list ? `${of} — ${t('with `meta` (paging) and `links`.')}` : of;
        }
        if (data?.$ref) return `\`data\`: ${linked(basename(data.$ref))}`;
    }
    return t('See the example.');
}

/** Who may call `operation`. */
function signIn(operation, core) {
    const ways = (operation.security ?? []).map((way) => Object.keys(way));
    const bearer = ways.flat().includes('bearerAuth');
    const nobody = ways.length === 0 || ways.some((way) => !way.includes('bearerAuth') && !way.includes('cartToken'));
    if (core) return bearer ? t('Admin token (Bearer).') : t('None — this call signs in.');
    if (ways.flat().includes('cartToken')) return t('Customer token (Bearer), or the cart token of a guest cart.');
    if (bearer && !nobody) return t('Customer token (Bearer).');
    return bearer ? t("Optional — a customer token (Bearer) adds the customer's own data.") : t('None — public.');
}

/** The right an administrator needs for `operation`. */
function permission(method, path, operation) {
    const screen = operation['x-gp247-screen'] ?? /core\/(\w+)\/(list|detail)/.exec(path)?.[1];
    if (path.endsWith('/core/events')) return t('A screen of at least one kind of event; only events of those screens are returned.');
    if (!screen) return t('None beyond a valid admin token.');
    const right = method === 'get' ? 'Open the admin screen' : 'Change something on the admin screen';
    return `${t(right)} **${t(SCREENS[screen] ?? screen)}**`;
}

function fieldTable(schema) {
    const rows = Object.entries(schema.properties ?? {}).map(([name, node]) => {
        const notes = [
            node['x-gp247-admin-only'] && t('admin only'),
            node['x-gp247-detail-only'] && t('detail only'),
            node['x-gp247-include'] && `${t('only with include')} \`${name}\``,
            schema.required?.includes(name) && t('required'),
        ].filter(Boolean);
        return `| \`${name}\` | ${typeOf(node)} | ${cell(t(node.description))}${notes.length ? ` *(${notes.join(', ')})*` : ''} |`;
    });
    return [`| ${t('Field')} | ${t('Type')} | ${t('Meaning')} |`, '|---|---|---|', ...rows];
}

function parameterTable(operation) {
    if (!operation.parameters?.length) return [];
    const rows = operation.parameters
        .map((parameter) => (parameter.$ref ? spec.components.parameters[basename(parameter.$ref)] : parameter))
        .map((parameter) => {
            const name = `\`${parameter.name}\`${parameter.required ? ` *(${t('required')})*` : ''}`;
            return `| ${name} | ${t(parameter.in)} | ${typeOf(parameter.schema)} | ${cell(t(parameter.description))} |`;
        });
    const head = `| ${t('Name')} | ${t('In')} | ${t('Type')} | ${t('Meaning')} |`;
    return [`**${t('Parameters')}**`, '', head, '|---|---|---|---|', ...rows, ''];
}

function command(method, path, operation, core) {
    const parts = [`curl${method === 'get' ? '' : ` -X ${method.toUpperCase()}`} "https://shop.example.com${path.replace(/\{[^}]+\}/g, '123')}"`];
    parts.push('  -H "Accept: application/json"');
    if ((operation.security ?? []).some((way) => 'bearerAuth' in way)) {
        parts.push(`  -H "Authorization: Bearer <${core ? 'admin-token' : 'customer-token'}>"`);
    }
    const key = (operation.parameters ?? []).some((parameter) => parameter.name === 'Idempotency-Key');
    if (key) parts.push('  -H "Idempotency-Key: 5f0c1f4e-0001"');
    const body = operation.requestBody?.content?.['application/json']?.schema;
    if (body) parts.push('  -H "Content-Type: application/json"', `  -d '${JSON.stringify(example(body))}'`);
    return ['```bash', parts.join(' \\\n'), '```', ''];
}

function operationSection(method, path, operation, core) {
    const facts = [[t('Sign-in'), signIn(operation, core)]];
    if (core) facts.push([t('Permission'), permission(method, path, operation)]);
    if (method === 'get' && operation.responses['304']) {
        facts.push([t('Caching'), t('`ETag` — send `If-None-Match` to get `304` when nothing changed.')]);
    }
    const lines = [`### ${t(operation.summary)} — \`${method.toUpperCase()} ${path}\``, '', cell(t(operation.description)), ''];
    lines.push('| | |', '|---|---|', ...facts.map(([label, value]) => `| ${label} | ${value} |`), '', ...parameterTable(operation));
    const body = operation.requestBody?.content?.['application/json']?.schema;
    if (body?.$ref) lines.push(`**${t('Request body')}**: ${linked(basename(body.$ref))}`, '');
    lines.push(`**${t('Example request')}**`, '', ...command(method, path, operation, core));
    const [status, schema] = success(operation);
    lines.push(`**${t('Response')}** \`${status}\` — ${told(schema)}`, '');
    lines.push('```json', JSON.stringify(example(schema ?? {}), null, 2), '```', '');
    const codes = [...new Set(operation['x-gp247-error-codes'] ?? [])];
    if (codes.length) {
        const links = codes.map((code) => `[\`${code}\`](./api-troubleshooting${suffix}.md#${anchor(code)})`);
        lines.push(`**${t('Errors')}**: ${links.join(' · ')}`, '');
    }
    return lines;
}

/** Records the operations use, in the order they come up, with those inside them. */
function usedSchemas(operations) {
    const seen = new Set();
    const queue = operations.flatMap((operation) => refs(operation));
    while (queue.length) {
        const name = queue.shift();
        if (seen.has(name) || ENVELOPES.includes(name) || !schemas[name]) continue;
        seen.add(name);
        queue.push(...refs(schemas[name]));
    }
    return [...seen];
}

function page(name) {
    const [, , current, language, footer] = LANGUAGES[lang];
    const core = name === 'api-reference-admin';
    const bar = Object.entries(LANGUAGES).map(([code, [end, label]]) => (code === lang ? label + current : `[${label}](./${name}${end}.md)`));
    const lines = [`> 🌐 **${language}:** ${bar.join(' · ')}`, ''];
    lines.push(`# ${core ? t('API v2 reference — Admin (Core)') : t('API v2 reference — Storefront (Front)')}`, '');
    lines.push(`## ${t('Introduction')}`);
    lines.push(
        t(
            core
                ? 'Every endpoint under `api/v2/core` — data for administrators and back-office systems (ERP, CRM, warehouse) — with the admin permission it needs, its parameters, an example call and what it returns.'
                : 'Every endpoint under `api/v2/front` — the storefront, customer accounts, cart and checkout — with who may call it, its parameters, an example call and what it returns.',
        ),
        '',
    );
    const start = t('New to the API? Start with {quickstart}. Each error code is explained in {troubleshooting}.')
        .replace('{quickstart}', `[${t('Quick start')}](./api-quickstart${suffix}.md)`)
        .replace('{troubleshooting}', `[${t('Troubleshooting')}](./api-troubleshooting${suffix}.md)`);
    lines.push(start, '', `> ℹ️ ${t('This page is generated from openapi.json by tools/openapi-to-markdown.mjs — do not edit it by hand.')}`, '');

    const groups = spec.tags
        .filter((tag) => tag.name.startsWith(TAGS[name]))
        .map((tag) => ({
            tag,
            operations: Object.entries(spec.paths)
                .filter(([path]) => path.startsWith(PREFIX[name]))
                .flatMap(([path, item]) => METHODS.filter((method) => item[method]).map((method) => [method, path, item[method]]))
                .filter(([, , operation]) => operation.tags[0] === tag.name),
        }))
        .filter((group) => group.operations.length);
    lines.push(`## ${t('Contents')}`, '');
    for (const { tag } of groups) lines.push(`- [${t(tag.name)}](#${anchor(t(tag.name))}) — ${cell(t(tag.description))}`);
    lines.push(`- [${t('Data objects')}](#${anchor(t('Data objects'))})`, '');
    for (const { tag, operations } of groups) {
        lines.push(`## ${t(tag.name)}`, '', cell(t(tag.description)), '');
        for (const [method, path, operation] of operations) lines.push(...operationSection(method, path, operation, core));
    }
    lines.push(`## ${t('Data objects')}`, '');
    lines.push(t('Fields of the objects the endpoints above send and return. Money is a number in the currency of the record.'), '');
    for (const record of usedSchemas(groups.flatMap((group) => group.operations.map(([, , operation]) => operation)))) {
        lines.push(`### ${record}`, '');
        if (schemas[record].description) lines.push(cell(t(schemas[record].description)), '');
        lines.push(...fieldTable(schemas[record]), '');
    }
    // WHY a date of the description and not today: the check must find the same page on any day.
    lines.push('---', '', `<sub>${footer.replace('%s', spec.info['x-gp247-last-updated'])}</sub>`);
    return `${lines.join('\n')}\n`;
}

const check = process.argv.includes('--check');
const asked = process.argv.find((argument) => argument.startsWith('--lang='))?.slice(7).split(',') ?? Object.keys(LANGUAGES);
let problems = 0;
for (const code of ['vi', 'ja']) {
    const file = join(API, 'reference-i18n', `${code}.json`);
    if (existsSync(file)) dictionary[code] = JSON.parse(readFileSync(file, 'utf8'));
}
for (const name of Object.keys(PREFIX)) {
    for (const code of asked) {
        lang = code;
        [suffix] = LANGUAGES[code];
        const target = join(API, `${name}${suffix}.md`);
        const text = page(name);
        // WHY: a Windows checkout may have turned the line ends around.
        const now = existsSync(target) ? readFileSync(target, 'utf8').replaceAll('\r\n', '\n') : undefined;
        if (now === text) continue;
        console.log(`${check ? 'out of date' : 'written'}: ${basename(target)}`);
        if (check) problems += 1;
        else writeFileSync(target, text);
    }
}
for (const code of asked.filter((code) => code !== 'en')) {
    for (const text of missing[code]) console.error(`missing ${code}: ${text}`);
    const unused = Object.keys(dictionary[code]).filter((text) => !used[code].has(text));
    for (const text of unused) console.error(`unused ${code}: ${text}`);
    problems += missing[code].size + unused.length;
}
process.exitCode = problems ? 1 : 0;
