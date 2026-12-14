// The two inserts and their count triggers are one atomic statement.
export const insert = "INSERT OR IGNORE INTO seen(scope,token) VALUES (?,?), ('/',?)"
export const totals = 'SELECT scope, readers FROM totals'

export async function handle(request, origin, paths, store) {
  const headers = {
    'Cache-Control':'no-store',
    'Access-Control-Allow-Origin':origin,
    'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type',
    'Vary':'Origin'
  }
  const error = status => new Response(null,{status,headers})
  if (new URL(request.url).pathname !== '/api/readers') return error(404)
  const caller = request.headers.get('origin')
  if (caller && caller !== origin) return error(403)
  if (request.method === 'OPTIONS') return error(204)
  if (request.method === 'POST') {
    if (caller !== origin) return error(403)
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return error(415)
    if (+request.headers.get('content-length') > 512) return error(413)
    const raw = await request.text()
    if (raw.length > 512) return error(413)
    let data
    try { data=JSON.parse(raw) } catch { return error(400) }
    const valid = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)
    if (!paths.includes(data?.path) || !valid(data.article) || !valid(data.blog)) return error(400)
    await store.record(data.path, data.article, data.blog)
  } else if (request.method !== 'GET') return error(405)
  const rows = await store.read()
  const result = Object.fromEntries(['/',...paths].map(path=>[path,0]))
  for (const {scope,readers} of rows) if(Object.hasOwn(result,scope)) result[scope]=readers
  return Response.json(result,{headers})
}
