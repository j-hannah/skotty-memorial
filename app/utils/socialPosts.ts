import facebookData from '~/data/facebook-posts-merged.json'
import instagramSqwaData from '~/data/instagram-skottysqua-posts.json'
import instagramFilmsData from '~/data/instagram-scottyfilmsmedia-posts.json'

export type SocialSource = 'facebook' | 'instagram-sqwa' | 'instagram-films'
export type SocialFeedFilter = SocialSource | 'all' | 'scott' | 'facebook-scott' | 'facebook-timeline'

export interface SocialPost {
  id: string
  source: SocialSource
  sourceLabel: string
  facebookAuthorship?: 'scott' | 'timeline'
  author: string
  dateIso: string | null
  monthDay: string | null
  year: number | null
  caption: string
  type: string | null
  postUrl: string | null
  images: string[]
  imageAlts: string[]
  likeCount: number | null
  commentCount: number | null
  shareCount: number | null
  viewsCount: number | null
  yearsAgo?: number
}

const isString = (value: unknown): value is string => typeof value === 'string'
const isCount = (value: unknown): value is number => typeof value === 'number'
const usablePostUrl = (value: unknown): string | null => {
  if (!isString(value) || !value.startsWith('https://')) return null
  if (/facebook\.com\/photo\/?$/.test(value)) return null
  return value
}

const isScottFacebookAuthor = (author: string) =>
  /^Scott(?:\s+(?:P\.?|Patrick))?\s+Hannah(?:\b|via)/i.test(author.trim())

const facebookPosts: SocialPost[] = facebookData.posts.map(post => {
  const author = isString(post.author) ? post.author : ''
  const facebookAuthorship = isScottFacebookAuthor(author) ? 'scott' : 'timeline'

  return {
    id: `facebook-${post.position}`,
    source: 'facebook',
    sourceLabel: facebookAuthorship === 'scott' ? 'Facebook · Scott' : 'Facebook · On Scott’s timeline',
    facebookAuthorship,
    author: author || 'Unknown author',
    dateIso: isString(post.date_iso) ? post.date_iso : null,
    monthDay: isString(post.month_day) ? post.month_day : null,
    year: isCount(post.year) ? post.year : null,
    caption: post.caption ?? '',
    type: null,
    postUrl: usablePostUrl(post.post_url),
    images: post.images.filter(isString),
    imageAlts: [],
    likeCount: isCount(post.reactions_total) ? post.reactions_total : null,
    commentCount: isCount(post.comments_count) ? post.comments_count : null,
    shareCount: isCount(post.shares_count) ? post.shares_count : null,
    viewsCount: null,
  }
})

const instagramPosts = (
  posts: Array<(typeof instagramSqwaData.posts)[number] | (typeof instagramFilmsData.posts)[number]>,
  source: Extract<SocialSource, 'instagram-sqwa' | 'instagram-films'>,
  sourceLabel: string,
): SocialPost[] => posts.map(post => {
  const imagePaths = post.images.filter(isString)
  const poster = isString(post.video_poster) ? post.video_poster : null
  const gridThumbnail = isString(post.grid_thumbnail) ? post.grid_thumbnail : null
  const images = imagePaths.length ? imagePaths : [poster ?? gridThumbnail].filter(isString)

  return {
    id: `${source}-${post.shortcode}`,
    source,
    sourceLabel,
    author: post.author ?? sourceLabel,
    dateIso: isString(post.date_iso) ? post.date_iso : null,
    monthDay: isString(post.month_day) ? post.month_day : null,
    year: isCount(post.year) ? post.year : null,
    caption: post.caption ?? '',
    type: isString(post.type) ? post.type : null,
    postUrl: usablePostUrl(post.post_url),
    images,
    imageAlts: post.image_alts.filter(isString),
    likeCount: isCount(post.likes_count) ? post.likes_count : null,
    commentCount: null,
    shareCount: null,
    viewsCount: isCount(post.views_count) ? post.views_count : null,
  }
})

export const socialPosts: SocialPost[] = [
  ...facebookPosts,
  ...instagramPosts(instagramSqwaData.posts, 'instagram-sqwa', 'Instagram · @scottysqwa'),
  ...instagramPosts(instagramFilmsData.posts, 'instagram-films', 'Instagram · @scottyfilmsmedia'),
]
