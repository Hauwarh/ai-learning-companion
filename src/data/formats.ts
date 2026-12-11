/**
 * What kind of thing a link is, judged from the address itself.
 * The lesson still uses video / alternative / reading / practice as the
 * teaching slot. This is the label on the Resources screen.
 */
export type ResourceFormat = 'video' | 'article' | 'docs' | 'course' | 'book' | 'repo' | 'kaggle'

export const formatLabels: Record<ResourceFormat, string> = {
  video: 'Video',
  article: 'Article',
  docs: 'Docs',
  course: 'Course',
  book: 'Book',
  repo: 'Repo',
  kaggle: 'Kaggle',
}

export const formatOrder: ResourceFormat[] = ['video', 'article', 'docs', 'course', 'book', 'repo', 'kaggle']

const DOC_HOSTS = new Set([
  'docs.python.org',
  'numpy.org',
  'pandas.pydata.org',
  'scikit-learn.org',
  'matplotlib.org',
  'seaborn.pydata.org',
  'docs.github.com',
  'developer.mozilla.org',
])

/**
 * Colab links in the curriculum open chapters of the Python Data Science Handbook.
 * The handbook site itself is the book. There is no separate "notebook" label.
 */
const BOOK_HOSTS = new Set(['mml-book.github.io', 'jakevdp.github.io', 'colab.research.google.com'])

export function resourceFormat(url: string): ResourceFormat {
  let host = ''
  let path = ''
  try {
    const parsed = new URL(url)
    host = parsed.hostname.replace(/^www\./, '')
    path = parsed.pathname
  } catch {
    return 'article'
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    return 'video'
  }
  if (host === 'kaggle.com') return 'kaggle'
  if (DOC_HOSTS.has(host) || host.endsWith('readthedocs.io')) return 'docs'
  if (BOOK_HOSTS.has(host)) return 'book'
  if (host === 'github.com') return 'repo'
  if (host === 'khanacademy.org' || host === 'learngitbranching.js.org' || host === 'developers.google.com') {
    return 'course'
  }
  if (host === 'freecodecamp.org' && path.startsWith('/learn')) return 'course'
  return 'article'
}
