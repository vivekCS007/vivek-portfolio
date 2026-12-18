import { baseline } from '../src/features/coding/stats.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { execute, complete } from '../src/features/terminal/commands.js'
import { profile, navigation } from '../src/data/profile.js'
import { allProjects, commits } from '../src/data/projects.js'
import { contests } from '../src/data/contests.js'
import { untied, shared } from '../src/data/explorers.js'

test('Profile assets are present and all user-facing ids are unique', () => {
  for (const file of [profile.photo, profile.resume]) assert.ok(existsSync('public/' + file))
  const ids = [...navigation.map(([id]) => id), ...allProjects.map((p) => p.id)]
  assert.equal(ids.length, new Set(ids).size)
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/)
  for (const p of allProjects) assert.equal(new URL(p.source).hostname, 'github.com')
})
test('Each project can be reached through the shell and links back to the site', () => {
  for (const p of allProjects) {
    const dir = execute('cd ' + p.id).cwd
    assert.equal(dir, '~/projects/' + p.id)
    assert.ok(execute('ls projects').text.includes(p.id))
    assert.equal(execute('cat README.md', dir).links[0][1], '#' + p.id)
    assert.equal(execute('cd ..', dir).cwd, '~/projects')
    assert.equal(execute('cd ~', dir).cwd, '~')
    assert.equal(execute('cd projects/' + p.id).cwd, dir)
  }
})
test('Supported commands only return structured data', () => {
  assert.equal(execute('fastfetch').action, 'fastfetch')
  assert.equal(execute('git log').links.length, commits.length)
  assert.equal(execute('cat resume.pdf').action, 'resume')
  assert.ok(execute('sudo hire vivek').links[0][1].endsWith(profile.email))
  assert.match(execute('history', '~', ['abc', 'xyz']).text, /abc.+\n.*xyz|abc\n.*xyz/)
  assert.match(execute('ls; echo hello').text, /Unknown command/)
  assert.equal(execute('clear').action, 'clear')
  assert.equal(execute('exit').action, 'exit')
})
test('Autocomplete distinguishes unique and shared prefixes', () => {
  assert.equal(complete('cd skil').value, 'cd skillsync')
  assert.equal(complete('cat res').value, 'cat resume.pdf')
  assert.ok(complete('cat ').hints.length > 1)
  assert.equal(complete('xyz').value, 'xyz')
})
test('Each Codeforces change matches the preceding contest and the stated peak', () => {
  contests.forEach(({ rating, delta }, i) =>
    assert.equal(rating - delta, contests[i - 1]?.rating ?? 0),
  )
  assert.equal(Math.max(...contests.map((c) => c.rating)), baseline.codeforces.peak)
})
test('Weight sharing matches the PyTorch notebook', () => {
  assert.equal(untied, 163009536)
  assert.equal(untied - shared, 124412160)
})
