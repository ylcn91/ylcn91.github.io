// Use the same Person identity on articles and on the visible author profile.
function author(site) {
  const url = site.url + '/whoami/'
  return {'@type':'Person', '@id':url+'#author', name:site.author, url}
}

function jsonLD(data) {
  return JSON.stringify({'@context':'https://schema.org', ...data}).replaceAll('<','\\u003c')
}

export function profileSchema(site) {
  return jsonLD({'@type':'ProfilePage', url:site.url+'/whoami/', mainEntity:author(site)})
}

export const imageSizes = [[960,540], [800,600], [640,640]]

export function articleSchema(page, title, description, site, model) {
  const url = site.url + page.url
  const path = site.url + '/media/' + page.fileSlug
  return jsonLD({
    '@type':'BlogPosting', '@id':url+'#article', url, mainEntityOfPage:url,
    headline:title, description, datePublished:page.date, inLanguage:'en',
    author:author(site),
    image:model ? imageSizes.map(([w,h])=>path+'-'+w+'x'+h+'.webp') : path+'.png'
  })
}
