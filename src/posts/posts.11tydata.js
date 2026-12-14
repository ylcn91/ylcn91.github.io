export default {
  permalink: data => '/' + data.page.fileSlug + '.html',
  eleventyComputed: {
    minutes: ({ page }) => Math.max(1, Math.round(page.rawInput.split(/\s+/).length / 220))
  }
}
