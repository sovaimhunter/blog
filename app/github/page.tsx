import Image from '@/components/Image'
import Link from '@/components/Link'
import { genPageMetadata } from 'app/seo'
import { githubUser, contributionExclude, contributionNotes, projects } from '@/data/githubData'
import { fetchCalendar, fetchContributions, fetchStars, type Day } from './fetchGithub'

export const metadata = genPageMetadata({ title: 'GitHub' })
export const revalidate = 86400

const LEVEL_CLASS = [
  'bg-gray-100 dark:bg-gray-800',
  'bg-primary-200 dark:bg-primary-900',
  'bg-primary-300 dark:bg-primary-700',
  'bg-primary-500 dark:bg-primary-500',
  'bg-primary-700 dark:bg-primary-300',
]

function formatStars(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n)
}

function Heatmap({ weeks }: { weeks: Day[][] }) {
  const days = weeks.flat().filter(Boolean)
  const total = days.reduce((s, d) => s + d.count, 0)
  const months = weeks.map((w, i) => {
    const first = w.find(Boolean)
    const prev = weeks[i - 1]?.find(Boolean)
    if (!first || (prev && prev.date.slice(5, 7) === first.date.slice(5, 7))) return null
    return { col: i + 1, label: `${Number(first.date.slice(5, 7))}月` }
  })

  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <div className="overflow-x-auto">
        <div
          className="grid w-max gap-[3px] text-[10px] text-gray-500 dark:text-gray-400"
          style={{ gridTemplateColumns: `repeat(${weeks.length}, 11px)` }}
        >
          {months.map(
            (m) =>
              m && (
                <div key={m.col} style={{ gridColumn: `${m.col} / span 3`, gridRow: 1 }}>
                  {m.label}
                </div>
              )
          )}
          {weeks.map((w, col) =>
            w.map(
              (d, row) =>
                d && (
                  <div
                    key={d.date}
                    title={`${d.date}：${d.count} 次贡献`}
                    className={`h-[11px] w-[11px] rounded-sm ${LEVEL_CLASS[d.level]}`}
                    style={{ gridColumn: col + 1, gridRow: row + 2 }}
                  />
                )
            )
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>过去一年 {total} 次贡献</span>
        <span className="flex items-center gap-1">
          少
          {LEVEL_CLASS.map((c) => (
            <span key={c} className={`inline-block h-[11px] w-[11px] rounded-sm ${c}`} />
          ))}
          多
        </span>
      </div>
    </div>
  )
}

export default async function GithubPage() {
  const [weeks, contributions] = await Promise.all([
    fetchCalendar(githubUser),
    fetchContributions(githubUser, contributionExclude),
  ])
  const repos = [...new Set((contributions ?? []).map((c) => c.repo))]
  const starList = await Promise.all(repos.map((r) => fetchStars(r)))
  const stars = Object.fromEntries(repos.map((r, i) => [r, starList[i]]))

  return (
    <div className="space-y-14 pb-8 pt-6">
      <section className="flex items-center gap-5">
        <Image
          src={`https://avatars.githubusercontent.com/${githubUser}`}
          alt={githubUser}
          width={72}
          height={72}
          className="h-[72px] w-[72px] rounded-full"
        />
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">GitHub</h1>
          <Link
            href={`https://github.com/${githubUser}`}
            className="text-gray-500 hover:text-primary-500 dark:text-gray-400"
          >
            @{githubUser} ↗
          </Link>
        </div>
      </section>

      {weeks && (
        <section>
          <h2 className="mb-4 text-xl font-bold">贡献</h2>
          <Heatmap weeks={weeks} />
        </section>
      )}

      {contributions && contributions.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold">开源贡献</h2>
          <ul className="space-y-4">
            {contributions.map((c) => {
              const badge =
                c.kind === 'pr'
                  ? [
                      'Merged PR',
                      'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300',
                    ]
                  : c.state === 'open'
                    ? [
                        'Issue · Open',
                        'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
                      ]
                    : [
                        'Issue · Closed',
                        'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
                      ]
              const star = stars[c.repo]
              return (
                <li key={c.key}>
                  <Link
                    href={c.url}
                    className="block rounded-lg border border-gray-200 p-5 transition hover:border-primary-500 dark:border-gray-700 dark:hover:border-primary-400"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-semibold">
                        {c.repo}#{c.number}
                      </span>
                      {star != null && (
                        <span className="text-gray-500 dark:text-gray-400">
                          ★ {formatStars(star)}
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge[1]}`}>
                        {badge[0]}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">{c.date}</span>
                    </div>
                    <p className="mt-2 break-words font-mono text-sm">{c.title}</p>
                    {contributionNotes[c.key] && (
                      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {contributionNotes[c.key]}
                      </p>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-bold">项目</h2>
          <Link
            href={`https://github.com/${githubUser}?tab=repositories`}
            className="text-sm text-gray-500 hover:text-primary-500 dark:text-gray-400"
          >
            全部仓库 ↗
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <article
              key={p.title}
              className="flex flex-col overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700"
            >
              {p.imgSrc && (
                <Image
                  src={p.imgSrc}
                  alt={p.title}
                  width={980}
                  height={410}
                  className="aspect-[980/410] w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-primary-400">
                  {p.category}
                </span>
                <h3 className="mt-1 text-lg font-bold">{p.title}</h3>
                <div className="mt-2 flex-1 text-sm text-gray-600 dark:text-gray-300">
                  <p>{p.description}</p>
                  {p.motivation && (
                    <div className="mt-4 border-t border-gray-100 pt-3 dark:border-gray-800">
                      <h4 className="font-semibold text-gray-800 dark:text-gray-100">为什么做它</h4>
                      <p className="mt-1 leading-6">{p.motivation}</p>
                    </div>
                  )}
                </div>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {p.tech.map((t) => (
                    <li
                      key={t}
                      className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex gap-4 text-sm font-medium">
                  {p.demo && (
                    <Link
                      href={p.demo}
                      className="text-primary-600 hover:underline dark:text-primary-400"
                    >
                      在线体验 ↗
                    </Link>
                  )}
                  {p.repo && (
                    <Link
                      href={p.repo}
                      className="text-primary-600 hover:underline dark:text-primary-400"
                    >
                      源码 ↗
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
