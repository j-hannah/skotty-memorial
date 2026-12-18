import { createError, defineEventHandler, getQuery } from 'h3'
import { socialPosts, type SocialFeedFilter, type SocialSource } from '~/utils/socialPosts'

const pageSize = 24
const isSocialSource = (value: string): value is SocialSource =>
  value === 'facebook' || value === 'instagram-sqwa' || value === 'instagram-films'
const isSocialFeedFilter = (value: string): value is SocialFeedFilter =>
  value === 'all' || value === 'scott' || value === 'facebook-scott' || value === 'facebook-timeline' || isSocialSource(value)

const matchesFilter = (post: (typeof socialPosts)[number], filter: SocialFeedFilter) => {
  if (filter === 'all') return true
  if (filter === 'scott') return post.source !== 'facebook' || post.facebookAuthorship === 'scott'
  if (filter === 'facebook-scott') return post.source === 'facebook' && post.facebookAuthorship === 'scott'
  if (filter === 'facebook-timeline') return post.source === 'facebook' && post.facebookAuthorship === 'timeline'
  return post.source === filter
}

const parseDate = (value: unknown, label: string): string | null => {
  if (value === undefined || value === '') return null
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw createError({ statusCode: 400, statusMessage: `${label} must be a valid YYYY-MM-DD date.` })
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw createError({ statusCode: 400, statusMessage: `${label} is not a valid calendar date.` })
  }
  return value
}

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const sourceValue = query.source ?? 'scott'
  const sortValue = query.sort ?? 'newest'
  const pageValue = query.page ?? '1'

  if (typeof sourceValue !== 'string' || !isSocialFeedFilter(sourceValue)) {
    throw createError({ statusCode: 400, statusMessage: 'A valid social feed filter is required.' })
  }
  if (sortValue !== 'newest' && sortValue !== 'oldest') {
    throw createError({ statusCode: 400, statusMessage: 'Sort must be newest or oldest.' })
  }
  if (typeof pageValue !== 'string' || !/^[1-9]\d*$/.test(pageValue) || !Number.isSafeInteger(Number(pageValue))) {
    throw createError({ statusCode: 400, statusMessage: 'Page must be a positive integer.' })
  }

  const from = parseDate(query.from, 'From')
  const to = parseDate(query.to, 'To')
  const filtered = socialPosts
    .filter(post => {
      if (!matchesFilter(post, sourceValue)) return false
      if (from && (!post.dateIso || post.dateIso.slice(0, 10) < from)) return false
      if (to && (!post.dateIso || post.dateIso.slice(0, 10) > to)) return false
      return true
    })
    .sort((a, b) => {
      if (!a.dateIso) return b.dateIso ? 1 : 0
      if (!b.dateIso) return -1
      return sortValue === 'newest'
        ? b.dateIso.localeCompare(a.dateIso)
        : a.dateIso.localeCompare(b.dateIso)
    })

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const page = Math.min(Number(pageValue), pageCount)
  const start = (page - 1) * pageSize

  return {
    posts: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
  }
})
