// Only _site is uploaded by Pages. Preview output must never share this directory.
export const preview = process.env.BLOG_PREVIEW === '1'
export const outputDir = preview ? '.cache/preview' : '_site'

export function publishable({draft, page}, now = new Date()) {
  return !draft && page.date <= now
}
