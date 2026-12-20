import facebookPostsData from '~/data/facebook-posts-merged.json'
import facebookPostedData from '~/data/facebook-photos-posted.json'
import facebookTaggedData from '~/data/facebook-photos-tagged.json'
import instagramSqwaData from '~/data/instagram-skottysqua-posts.json'
import instagramFilmsData from '~/data/instagram-scottyfilmsmedia-posts.json'

export type SocialPhotoSource =
  | 'facebook-posted'
  | 'facebook-tagged'
  | 'facebook-scott'
  | 'facebook-timeline'
  | 'instagram-sqwa'
  | 'instagram-films'
export type SocialPhotoFilter = SocialPhotoSource | 'all'

export interface SocialPhoto {
  id: string
  source: SocialPhotoSource
  sourceLabel: string
  author: string
  dateIso: string | null
  image: string
  alt: string
  caption: string
  postUrl: string | null
  reactionsCount: number | null
  likesCount: number | null
  commentsCount: number | null
  sharesCount: number | null
  viewsCount: number | null
}

const isString = (value: unknown): value is string => typeof value === 'string'
const isCount = (value: unknown): value is number => typeof value === 'number'
const isFacebookCaptionBoilerplate = (line: string) =>
  /^(?:this photo is from a post\.?|view post|be the first to comment\.?)$/i.test(line.trim())

const cleanFacebookCaption = (caption: unknown): string =>
  isString(caption)
    ? caption
      .split(/\r?\n/)
      .filter(line => !isFacebookCaptionBoilerplate(line))
      .join('\n')
      .trim()
    : ''

const usableUrl = (value: unknown): string | null => {
  if (!isString(value) || !value.startsWith('https://')) return null
  if (/facebook\.com\/photo\/?$/.test(value)) return null
  return value
}

const isScottFacebookAuthor = (author: string) =>
  /^Scott(?:\s+(?:P\.?|Patrick))?\s+Hannah(?:\b|via)/i.test(author.trim())

const facebookPhotoRecords = (
  photos: Array<(typeof facebookPostedData.photos)[number] | (typeof facebookTaggedData.photos)[number]>,
  source: 'facebook-posted' | 'facebook-tagged',
  sourceLabel: string,
): SocialPhoto[] => photos.flatMap(photo => {
  if (!isString(photo.image) || !photo.image.startsWith('/photos/')) return []
  return [{
    id: `${source}-${photo.fbid}`,
    source,
    sourceLabel,
    author: photo.author ?? 'Unknown author',
    dateIso: isString(photo.date_iso) ? photo.date_iso : null,
    image: photo.image,
    alt: isString(photo.image_alt) ? photo.image_alt : '',
    caption: cleanFacebookCaption(photo.caption),
    postUrl: usableUrl(photo.viewer_url) ?? usableUrl(photo.photo_url),
    reactionsCount: isCount(photo.reactions_total) ? photo.reactions_total : null,
    likesCount: null,
    commentsCount: isCount(photo.comments_count) ? photo.comments_count : null,
    sharesCount: isCount(photo.shares_count) ? photo.shares_count : null,
    viewsCount: null,
  }]
})

const facebookPostPhotos: SocialPhoto[] = facebookPostsData.posts.flatMap(post => {
  const author = isString(post.author) ? post.author : ''
  const isScott = isScottFacebookAuthor(author)
  const source: SocialPhotoSource = isScott ? 'facebook-scott' : 'facebook-timeline'
  const sourceLabel = isScott ? 'Facebook · Scott’s post' : 'Facebook · On Scott’s timeline'

  return post.images.filter((image): image is string => isString(image) && image.startsWith('/photos/')).map((image, index) => ({
    id: `facebook-post-${post.position}-${index}`,
    source,
    sourceLabel,
    author: author || 'Unknown author',
    dateIso: isString(post.date_iso) ? post.date_iso : null,
    image,
    alt: '',
    caption: cleanFacebookCaption(post.caption),
    postUrl: usableUrl(post.post_url),
    reactionsCount: isCount(post.reactions_total) ? post.reactions_total : null,
    likesCount: null,
    commentsCount: isCount(post.comments_count) ? post.comments_count : null,
    sharesCount: isCount(post.shares_count) ? post.shares_count : null,
    viewsCount: null,
  }))
})

const instagramPhotos = (
  posts: Array<(typeof instagramSqwaData.posts)[number] | (typeof instagramFilmsData.posts)[number]>,
  source: Extract<SocialPhotoSource, 'instagram-sqwa' | 'instagram-films'>,
  sourceLabel: string,
): SocialPhoto[] => posts.flatMap(post => {
  const postImages = post.images.filter(isString)
  const fallbackImage = [post.video_poster, post.grid_thumbnail].find(isString)
  const images = postImages.length ? postImages : fallbackImage ? [fallbackImage] : []

  return images.map((image, index) => ({
    id: `${source}-${post.shortcode}-${index}`,
    source,
    sourceLabel,
    author: post.author ?? sourceLabel,
    dateIso: isString(post.date_iso) ? post.date_iso : null,
    image,
    alt: isString(post.image_alts[index]) ? post.image_alts[index] : '',
    caption: post.caption ?? '',
    postUrl: usableUrl(post.post_url),
    reactionsCount: null,
    likesCount: isCount(post.likes_count) ? post.likes_count : null,
    commentsCount: null,
    sharesCount: null,
    viewsCount: isCount(post.views_count) ? post.views_count : null,
  }))
})

export const socialPhotos: SocialPhoto[] = [
  ...facebookPhotoRecords(facebookPostedData.photos, 'facebook-posted', 'Facebook · Posted'),
  ...facebookPhotoRecords(facebookTaggedData.photos, 'facebook-tagged', 'Facebook · Tagged'),
  ...facebookPostPhotos,
  ...instagramPhotos(instagramSqwaData.posts, 'instagram-sqwa', 'Instagram · @scottysqwa'),
  ...instagramPhotos(instagramFilmsData.posts, 'instagram-films', 'Instagram · @scottyfilmsmedia'),
]
