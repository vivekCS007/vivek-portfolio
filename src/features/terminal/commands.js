import { achievementLines, baseline } from '../coding/stats.js'
import { profile, coding, setup } from '../../data/profile.js'
import { allProjects, commits } from '../../data/projects.js'

const shortcuts = [
  'whoami',
  'fastfetch',
  'ls',
  'ls projects',
  'pwd',
  'cd ..',
  'cd ~',
  'cat about.txt',
  'cat skills.txt',
  'cat achievements.txt',
  'cat resume.pdf',
  'cat contact.txt',
  'cat README.md',
  'git log',
  'history',
  'help',
  'clear',
  'exit',
  'sudo hire vivek',
]
const folders = allProjects.map((p) => p.id)
const choices = [
  ...shortcuts,
  'cd projects',
  ...folders.flatMap((id) => ['cd ' + id, 'cd projects/' + id]),
]
const readme = (p) => ({
  text: p.title + '\n' + p.description,
  links: [
    ['View project', '#' + p.id],
    ['Source code', p.source],
  ],
})
export function complete(value) {
  const matches = choices.filter((command) => command.startsWith(value.toLowerCase().trimStart()))
  const common = matches.reduce((prefix, next) => {
    while (!next.startsWith(prefix)) prefix = prefix.slice(0, -1)
    return prefix
  }, matches[0] || '')
  return { value: common || value, hints: matches.length > 1 ? matches : [] }
}

// Parse a small, fixed vocabulary. Never pass visitor input to a real shell.
export function execute(input, cwd = '~', history = [], stats = baseline) {
  const command = input.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^\$ /, '')
  const project = allProjects.find((p) => cwd === '~/projects/' + p.id)
  if (command === 'cd' || command.startsWith('cd ')) {
    const path = command.slice(3).replace(/^\.\//, '').replace(/\/$/, '')
    if (['', '~', '/'].includes(path)) return { cwd: '~' }
    if (path === '.') return { cwd }
    if (path === '..') return { cwd: project ? '~/projects' : '~' }
    if (['projects', '~/projects', '/projects'].includes(path))
      return { cwd: '~/projects', text: folders.join('  ') }
    const found = allProjects.find((p) => p.id === path.replace(/^(~?\/)?projects\//, ''))
    if (found) return { cwd: '~/projects/' + found.id, ...readme(found) }
    return { text: 'Unknown folder. Try ls projects.' }
  }
  switch (command) {
    case 'help':
      return {
        text: 'Browse   whoami · fastfetch · ls · pwd · ls projects\nExplore  cd skillsync · cat README.md · cd .. · cd ~\nRead     cat about.txt · cat skills.txt · cat achievements.txt\n         cat contact.txt · cat resume.pdf\nMore     git log · history · clear · exit\nTip      Tab completes a command. Up and Down recall history.',
      }
    case 'whoami':
      return { text: [profile.name, profile.role, profile.school, profile.city].join('\n') }
    case 'pwd':
      return { text: cwd.replace('~', '/home/' + profile.username) }
    case 'ls':
    case 'ls -la':
      if (project) return { text: 'README.md' }
      if (cwd === '~')
        return {
          text: 'about.txt  projects/  skills.txt  achievements.txt  resume.pdf  contact.txt',
        }
      return { text: folders.join('  ') }
    case 'ls projects':
    case 'ls projects/':
      return { text: folders.join('  '), links: allProjects.map((p) => [p.title, '#' + p.id]) }
    case 'cat readme.md':
      return project ? readme(project) : { text: 'Open a project first. Try cd skillsync.' }
    case 'cat about.txt':
      return { text: profile.about.join('\n\n') }
    case 'cat skills.txt':
      return { text: setup.map(([k, v]) => k + '  ' + v).join('\n') }
    case 'cat achievements.txt':
      return {
        text: [...achievementLines(stats), ...coding.awards].join('\n'),
      }
    case 'cat resume.pdf':
      return { action: 'resume', text: 'resume PDF', links: [['Download resume', 'resume']] }
    case 'cat contact.txt':
    case 'sudo hire vivek':
      return {
        text: command.startsWith('sudo') ? 'Permission granted. Let’s talk.' : 'Contact Vivek',
        links: [
          [profile.email, 'mailto:' + profile.email],
          ['LinkedIn', profile.linkedin],
        ],
      }
    case 'fastfetch':
      return { action: 'fastfetch' }
    case 'git log':
      return {
        text: 'Selected public commits',
        links: commits.map((c) => [c.hash + '  ' + c.summary, c.url]),
      }
    case 'history':
      return { text: history.map((line, i) => String(i + 1).padStart(3) + '  ' + line).join('\n') }
    case 'clear':
    case 'exit':
      return { action: command }
    default:
      return { text: 'Unknown command. Type help to see supported commands.' }
  }
}
