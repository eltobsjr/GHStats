const DNA_MAP = {
  backend:  ['Python', 'Go', 'Java', 'C#', 'Ruby', 'PHP', 'Rust', 'Elixir', 'Kotlin', 'Scala', 'Dart'],
  frontend: ['JavaScript', 'TypeScript', 'CSS', 'HTML', 'Vue', 'Svelte', 'CoffeeScript'],
  infra:    ['Shell', 'Dockerfile', 'HCL', 'Makefile', 'Nix', 'Batchfile', 'PowerShell'],
  data:     ['Jupyter Notebook', 'R', 'MATLAB', 'Julia', 'SAS'],
  systems:  ['C', 'C++', 'Assembly', 'Zig', 'Fortran', 'VHDL'],
}

function classifyLangs(langs) {
  const profile = Object.fromEntries(Object.keys(DNA_MAP).map(k => [k, 0]))
  for (const { name, bytes } of langs) {
    for (const [cat, list] of Object.entries(DNA_MAP)) {
      if (list.includes(name)) { profile[cat] += bytes; break }
    }
  }
  const total = Object.values(profile).reduce((s, v) => s + v, 0) || 1
  return Object.fromEntries(Object.entries(profile).map(([k, v]) => [k, Math.round((v / total) * 100)]))
}

async function fetchData(gh, username) {
  const repos = await gh.getRepos(username)
  const nonFork = repos.filter(r => !r.fork).slice(0, 20)
  const langsPerRepo = await Promise.all(
    nonFork.map(r => gh.getRepoLanguages(username, r.name).catch(() => ({})))
  )
  const totals = {}
  for (const langs of langsPerRepo) {
    for (const [name, bytes] of Object.entries(langs)) {
      totals[name] = (totals[name] || 0) + bytes
    }
  }
  return classifyLangs(Object.entries(totals).map(([name, bytes]) => ({ name, bytes })))
}

module.exports.classifyLangs = classifyLangs
module.exports.fetchData = fetchData
