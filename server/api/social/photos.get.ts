import { createError, defineEventHandler, getQuery } from 'h3'
import { socialPhotos, type SocialPhotoFilter, type SocialPhotoSource } from '~/utils/socialPhotos'

const pageSize = 48
const isSocialPhotoSource = (value: string): value is SocialPhotoSource =>
  value === 'facebook-posted' ||
  value === 'facebook-tagged' ||
  value === 'facebook-scott' ||
  value === 'facebook-timeline' ||
  value === 'instagram-sqwa' ||
  value === 'instagram-films'
const isSocialPhotoFilter = (value: string): value is SocialPhotoFilter =>
  value === 'all' || isSocialPhotoSource(value)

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
  const sourceValue = query.source ?? 'all'
  const sortValue = query.sort ?? 'newest'
  const pageValue = query.page ?? '1'

  if (typeof sourceValue !== 'string' || !isSocialPhotoFilter(sourceValue)) {
    throw createError({ statusCode: 400, statusMessage: 'A valid photo source is required.' })
  }
  if (sortValue !== 'newest' && sortValue !== 'oldest') {
    throw createError({ statusCode: 400, statusMessage: 'Sort must be newest or oldest.' })
  }
  if (typeof pageValue !== 'string' || !/^[1-9]\d*$/.test(pageValue) || !Number.isSafeInteger(Number(pageValue))) {
    throw createError({ statusCode: 400, statusMessage: 'Page must be a positive integer.' })
  }

  const from = parseDate(query.from, 'From')
  const to = parseDate(query.to, 'To')
  const filtered = socialPhotos
    .filter(photo => {
      if (sourceValue !== 'all' && photo.source !== sourceValue) return false
      if (from && (!photo.dateIso || photo.dateIso.slice(0, 10) < from)) return false
      if (to && (!photo.dateIso || photo.dateIso.slice(0, 10) > to)) return false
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
    photos: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
  }
})
