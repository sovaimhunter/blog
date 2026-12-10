export const githubUser = 'sovaimhunter'

// 给别人仓库提的、已合并的 PR
export const contributions = [
  {
    repo: 'stablyai/orca',
    title:
      'fix(network): treat the IPv6 benchmarking range 2001:2::/48 as non-public so MCP sign-in works under TUN Fake-IP',
    summary:
      '开着 Clash TUN Fake-IP 时，假 IP 落在 2001:2::/48 被当成公网地址，导致 MCP 登录失败。把这个保留网段归为非公网后修复。',
    url: 'https://github.com/stablyai/orca/pull/62672',
    mergedAt: '2026-12-10',
  },
]

export const projects = [
  {
    title: 'InferAgent · 玄鉴',
    category: 'AI Agent · RAG',
    description:
      '给长篇网文《玄鉴仙族》做的读书 Agent：自动抽取笔记、撰写人物与势力词条，在线问答每条结论都标出处，另有道论推理 Agent 和评测集。',
    tech: ['Python', 'LangGraph', 'PostgreSQL', 'Milvus', 'Langfuse', 'React'],
    imgSrc: '/static/images/projects/inferagent.jpg',
    demo: 'https://xuanjian.wentaoqi.cn',
  },
  {
    title: 'midCut',
    category: '桌面工具',
    description: 'YouTube 视频搬运 + 中文字幕 + B 站投稿的 macOS 桌面工具。',
    motivation:
      '我做 midCut 的一个想法是「中间产物化」。从视频素材、字幕初稿到投稿信息，每一步都留下可以查看和修改的结果。字幕有问题，就回到字幕这一步改好再继续。这样每一步做了什么、产出了什么，都看得见。',
    tech: ['Electron', 'React', 'TypeScript', 'ffmpeg'],
    repo: 'https://github.com/sovaimhunter/midCut',
  },
]
