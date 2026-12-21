import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const dir = join(process.env.CARGO_TARGET_DIR || 'src-tauri/target', 'release')
const installers = join(dir, 'bundle', 'nsis')
const setup = readdirSync(installers)
  .filter((f) => f.endsWith('-setup.exe'))
  .map((f) => join(installers, f))
  .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0]
assert(setup, 'Missing NSIS installer')
for (const path of [join(dir, 'zero-hour.exe'), setup]) {
  const bytes = statSync(path).size
  assert(bytes > 0 && bytes < 500_000_000, path + ' exceeds the size budget or is empty')
  const data = readFileSync(path)
  const offset = data.readUInt32LE(60)
  assert(data.readUInt16LE() === 0x5a4d && data.readUInt32LE(offset) === 0x4550, 'Invalid Windows image')
  if (path !== setup) assert.equal(data.readUInt16LE(offset + 4), 0x8664, 'Expected x64')
  console.log(path, (bytes / 1e6).toFixed(2), 'MB')
}

