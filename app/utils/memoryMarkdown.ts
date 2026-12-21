import MarkdownIt from 'markdown-it'

const markdown = new MarkdownIt({
  html: false,
  linkify: false,
  typographer: false,
  breaks: true,
})

markdown.disable([
  'image',
  'autolink',
  'backticks',
  'strikethrough',
  'code',
  'fence',
  'table',
  'reference',
])

export function renderMemoryMarkdown(value: string) {
  return markdown.render(value).replace(/&lt;(\/?)u&gt;/g, (_, closing: string) => closing ? '</u>' : '<u>')
}
