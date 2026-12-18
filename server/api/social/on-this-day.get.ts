import { getQuery, createError, defineEventHandler } from 'h3'
import { socialPosts } from '~/utils/socialPosts'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const monthDay = query.monthDay
  const year = Number(query.year)

  if (typeof monthDay !== 'string' || !/^\d{2}-\d{2}$/.test(monthDay)) {
    throw createError({ statusCode: 400, statusMessage: 'A valid monthDay is required.' })
  }

  const [monthPart, dayPart] = monthDay.split('-')
  const month = Number(monthPart)
  const day = Number(dayPart)
  if (!Number.isInteger(month) || !Number.isInteger(day)) {
    throw createError({ statusCode: 400, statusMessage: 'monthDay is not a valid calendar date.' })
  }
  const validationDate = new Date(Date.UTC(2020, month - 1, day))
  if (validationDate.getUTCMonth() !== month - 1 || validationDate.getUTCDate() !== day) {
    throw createError({ statusCode: 400, statusMessage: 'monthDay is not a valid calendar date.' })
  }

  if (!Number.isInteger(year) || year < 1900 || year > 9999) {
    throw createError({ statusCode: 400, statusMessage: 'A valid year is required.' })
  }

  return socialPosts
    .filter(post =>
      post.monthDay === monthDay &&
      post.year !== null &&
      post.year < year &&
      (post.source !== 'facebook' || post.facebookAuthorship === 'scott')
    )
    .sort((a, b) => {
      if (!a.dateIso) return b.dateIso ? 1 : 0
      if (!b.dateIso) return -1
      return b.dateIso.localeCompare(a.dateIso)
    })
    .slice(0, 3)
    .map(post => ({ ...post, yearsAgo: year - (post.year ?? year) }))
})
