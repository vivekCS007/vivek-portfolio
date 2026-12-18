// Edit handles here only. The site, terminal, and server all share this file.
const handles = { leetcode: 'vivek_sharma_007', codeforces: 'KyokaSuiGetsu', codechef: 'arrancar' }
export const platforms = [
  ['leetcode', 'LeetCode', 'https://leetcode.com/u/'],
  ['codeforces', 'Codeforces', 'https://codeforces.com/profile/'],
  ['codechef', 'CodeChef', 'https://www.codechef.com/users/'],
].map(([id, name, base]) => {
  const handle = handles[id]
  const url = base + encodeURIComponent(handle) + (id === 'leetcode' ? '/' : '')
  return {
    id,
    name,
    handle,
    url,
    historyUrl:
      id === 'codeforces'
        ? 'https://codeforces.com/contests/with/' + encodeURIComponent(handle)
        : url,
  }
})
