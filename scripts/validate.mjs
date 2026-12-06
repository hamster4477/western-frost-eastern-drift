#!/usr/bin/env node
/**
 * Repository self-check for dsh-frost-snow.
 *
 * The plugin ships a browser module that the DSH Loader resolves by package
 * name, so three places must agree on that name: package.json, cordis.patch.yml
 * and client.js. Everything else here guards the display and packaging contract
 * (locale metadata, detail documents, icon/image limits) and the JS syntax.
 *
 * Run with: npm test
 */
import { spawnSync } from 'node:child_process'
import { readFile, stat, readdir } from 'node:fs/promises'
import { dirname, join, resolve, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ICON_LIMIT = 256 * 1024
const IMAGE_LIMIT = 5 * 1024 * 1024

const failures = []
let passed = 0

function check(condition, message) {
  if (condition) {
    passed += 1
  } else {
    failures.push(message)
  }
}

const abs = (rel) => join(ROOT, rel)

async function exists(rel) {
  try {
    await stat(abs(rel))
    return true
  } catch {
    return false
  }
}

async function readText(rel) {
  return readFile(abs(rel), 'utf8')
}

async function readJSON(rel) {
  return JSON.parse(await readText(rel))
}

async function sizeOf(rel) {
  return (await stat(abs(rel))).size
}

const pkg = await readJSON('package.json')

// ---- manifest -------------------------------------------------------------
const NAME = pkg.name
check(typeof NAME === 'string' && /^[a-z0-9][a-z0-9._-]*$/.test(NAME), `package.json name "${NAME}" is not a lowercase npm name`)
check(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(pkg.version ?? ''), 'package.json version is not valid semver')
check(typeof pkg.description === 'string' && pkg.description.length > 20, 'package.json description is missing or too short')
check(typeof pkg.license === 'string' && pkg.license.length > 0, 'package.json license is missing')
check(pkg.private !== true, 'package.json must not be private when the package is meant to be published')
check(pkg.type === 'module', 'package.json must declare "type": "module"')

const patchPath = pkg.dsh?.bundle?.patch
check(typeof patchPath === 'string' && patchPath.endsWith('.yml'), 'dsh.bundle.patch is missing')
check(pkg.dsh?.client?.platform === 'web', 'dsh.client.platform must be "web"')
check(Array.isArray(pkg.dsh?.client?.inject) && pkg.dsh.client.inject.length > 0, 'dsh.client.inject must list the renderer dependency')

const exported = Object.values(pkg.exports ?? {}).filter((v) => typeof v === 'string' && !v.includes('*'))
for (const rel of exported) {
  check(await exists(rel), `exports target ${rel} does not exist`)
}
for (const required of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/*.json', 'docs']) {
  check((pkg.files ?? []).includes(required), `package.json files is missing "${required}"`)
}

// ---- plugin id consistency ------------------------------------------------
const clientSource = await readText('client.js')
check(clientSource.includes(`id: '${NAME}'`) || clientSource.includes(`id: "${NAME}"`), `client.js module loader id does not match package name "${NAME}"`)
check(clientSource.includes(`PLUGIN_ID = '${NAME}'`) || clientSource.includes(`PLUGIN_ID = "${NAME}"`), `client.js PLUGIN_ID does not match package name "${NAME}"`)

const patchSource = await readText(patchPath)
const patchName = patchSource.match(/name:\s*['"]?([^'"\s]+)['"]?/)
check(patchName?.[1] === NAME, `${patchPath} row name does not match package name "${NAME}"`)

const hostSource = await readText('index.js')
check(new RegExp(`export const name = ['"]${NAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`).test(hostSource), 'index.js exported name does not match the package name')

// ---- locales and detail documents ----------------------------------------
const localeFiles = (await readdir(abs('locale'))).filter((f) => f.endsWith('.json')).sort()
check(localeFiles.length >= 2, 'expected at least two locale files (en.json and the user language)')

async function imageKind(buf) {
  if (buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'png'
  if (buf[0] === 0xff && buf[1] === 0xd8) return 'jpeg'
  if (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp'
  const head = buf.subarray(0, 512).toString('utf8').trimStart()
  if (head.startsWith('<svg') || head.startsWith('<?xml')) return 'svg'
  return null
}

const detailDocs = new Set()
for (const file of localeFiles) {
  const locale = await readJSON(join('locale', file))
  const meta = locale.meta ?? {}
  check(typeof meta.title === 'string' && meta.title.length > 0, `locale/${file} is missing meta.title`)
  check(typeof meta.description === 'string' && meta.description.length > 40, `locale/${file} meta.description is missing or too short`)

  const doc = meta.detail
  if (!doc) continue
  check(typeof doc === 'string' && doc.endsWith('.md'), `locale/${file} meta.detail must point to a .md file`)
  if (typeof doc !== 'string') continue
  check(await exists(doc), `locale/${file} meta.detail "${doc}" does not exist`)
  detailDocs.add(doc)
}

for (const doc of detailDocs) {
  const text = await readText(doc)
  const images = [...text.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1])
  check(images.length === 1, `${doc} must contain exactly one image (found ${images.length})`)
  for (const image of images) {
    const imagePath = join(dirname(doc), image)
    check(await exists(imagePath), `${doc} references missing image ${imagePath}`)
    if (!(await exists(imagePath))) continue
    const buf = await readFile(abs(imagePath))
    check((await imageKind(buf)) !== null, `${imagePath} is not a decodable SVG/PNG/JPEG/WebP image`)
    check(buf.length <= IMAGE_LIMIT, `${imagePath} exceeds the 5 MiB detail-image limit`)
  }
}

// ---- icon -----------------------------------------------------------------
check(await exists('icon.svg'), 'icon.svg is missing')
if (await exists('icon.svg')) {
  const icon = await readFile(abs('icon.svg'))
  check((await imageKind(icon)) === 'svg', 'icon.svg is not a valid SVG file')
  check(icon.length <= ICON_LIMIT, 'icon.svg exceeds the 256 KiB icon limit')
}

// ---- syntax ---------------------------------------------------------------
for (const file of ['index.js', 'client.js', 'scripts/validate.mjs']) {
  const result = spawnSync(process.execPath, ['--check', file], { cwd: ROOT, stdio: 'ignore' })
  check(result.status === 0, `${file} failed the Node syntax check`)
}

// ---- accidental secrets ---------------------------------------------------
const textFiles = [
  'package.json',
  'index.js',
  'client.js',
  'cordis.patch.yml',
  'README.md',
  'README.en.md',
  'CHANGELOG.md',
  'LICENSE',
  ...localeFiles.map((f) => join('locale', f)),
]
const secretPatterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bsk-[A-Za-z0-9]{16,}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
]
for (const file of textFiles) {
  if (!(await exists(file))) continue
  const text = await readText(file)
  for (const pattern of secretPatterns) {
    check(!pattern.test(text), `${file} looks like it contains a credential (${pattern})`)
  }
}

// ---- runtime UI dictionaries ----------------------------------------------
function extractObjectLiteral(source, marker) {
  const start = source.indexOf(marker)
  if (start < 0) return null
  const open = source.indexOf('{', start)
  if (open < 0) return null
  let depth = 0
  for (let i = open; i < source.length; i += 1) {
    const ch = source[i]
    if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) return source.slice(open, i + 1)
    }
  }
  return null
}

const stringsLiteral = extractObjectLiteral(clientSource, 'const STRINGS =')
const strings = stringsLiteral ? vm.runInNewContext(`(${stringsLiteral})`) : null
check(strings !== null, 'client.js is missing the STRINGS dictionary')
if (strings) {
  const zhKeys = Object.keys(strings.zh ?? {})
  const enKeys = Object.keys(strings.en ?? {})
  check(zhKeys.length > 0 && enKeys.length > 0, 'STRINGS must define both zh and en dictionaries')
  check(zhKeys.length === enKeys.length, `STRINGS zh/en key counts differ (${zhKeys.length} vs ${enKeys.length})`)
  for (const key of zhKeys) check(enKeys.includes(key), `STRINGS.en is missing "${key}"`)
  const usedKeys = new Set([...clientSource.matchAll(/\btr\('([^']+)'\)/g)].map((m) => m[1]))
  check(usedKeys.size > 0, 'client.js does not reference any dictionary key')
  for (const key of usedKeys) check(zhKeys.includes(key), `client.js references missing dictionary key "${key}"`)
}

// ---- report ---------------------------------------------------------------
if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed:\n`)
  for (const failure of failures) console.error(`  ✗ ${failure}`)
  console.error('')
  process.exit(1)
}

console.log(`✓ ${passed} checks passed (${NAME}@${pkg.version})`)
console.log(`  locales: ${localeFiles.join(', ')}`)
console.log(`  detail docs: ${[...detailDocs].join(', ')}`)
