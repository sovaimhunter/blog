const DAY = 60 * 60 * 24

export type Day = { date: string; level: number; count: number }

// GitHub 个人主页的贡献格子页面，不需要 token；失败时返回 null，页面隐藏热力图
export async function fetchCalendar(user: string): Promise<Day[][] | null> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      next: { revalidate: DAY },
    })
    if (!res.ok) return null
    const html = await res.text()

    const counts = new Map<string, number>()
    for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      const n = m[2].match(/^(\d[\d,]*) contribution/)
      counts.set(m[1], n ? Number(n[1].replace(/,/g, '')) : 0)
    }

    const weeks: Day[][] = []
    for (const m of html.matchAll(/<td[^>]*class="ContributionCalendar-day"[^>]*>/g)) {
      const td = m[0]
      const id = td.match(/id="contribution-day-component-(\d+)-(\d+)"/)
      const date = td.match(/data-date="([^"]+)"/)
      const level = td.match(/data-level="(\d)"/)
      if (!id || !date || !level) continue
      const [row, col] = [Number(id[1]), Number(id[2])]
      ;(weeks[col] ??= [])[row] = {
        date: date[1],
        level: Number(level[1]),
        count: counts.get(`contribution-day-component-${row}-${col}`) ?? 0,
      }
    }
    return weeks.length ? weeks : null
  } catch {
    return null
  }
}

export async function fetchStars(repo: string): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      next: { revalidate: DAY },
      headers: process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : undefined,
    })
    if (!res.ok) return null
    return (await res.json()).stargazers_count ?? null
  } catch {
    return null
  }
}
