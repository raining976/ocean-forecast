import { readdir, writeFile } from 'node:fs/promises'

const forecastDir = new URL('../public/forecast/', import.meta.url)
const datePattern = /^\d{4}-\d{2}-\d{2}$/

function isDate(value) {
  if (!datePattern.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

async function readForecast(type, dateForName) {
  const directory = new URL(type + '/', forecastDir)
  const batches = (await readdir(directory, { withFileTypes: true }))
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort().reverse()

  let latest = { issued: null, frames: [] }
  for (const issued of batches) {
    if (!isDate(issued)) throw new Error(`预报批次目录必须使用 YYYY-MM-DD：${type}/${issued}`)
    const files = await readdir(new URL(issued + '/', directory), { withFileTypes: true })
    const frames = []
    const dates = new Set()
    for (const file of files) {
      const { name } = file
      if (name.startsWith('.')) continue
      const match = /^(.+)\.(png|webp)$/.exec(name)
      if (!file.isFile() || !match || !isDate(dateForName(match[1]))) {
        throw new Error(`预报图片名称无效：${type}/${issued}/${name}（参见 README）`)
      }
      const date = match[1]
      if (dates.has(date)) throw new Error(`同一批次有重复的预报日期：${type}/${issued}/${date}`)
      dates.add(date)
      frames.push({ date, path: `${type}/${issued}/${name}` })
    }
    frames.sort((a, b) => a.date.localeCompare(b.date))
    if (!latest.issued && frames.length) latest = { issued, frames }
  }
  return latest
}

const [daily, monthly] = await Promise.all([
  readForecast('daily', name => name),
  readForecast('monthly', name => /^\d{4}-\d{2}$/.test(name) ? name + '-01' : ''),
])

await writeFile(new URL('index.json', forecastDir), JSON.stringify({ daily, monthly }, null, 2) + '\n')
