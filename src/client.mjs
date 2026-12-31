import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { basename } from 'node:path'

export class Failure extends Error {
  constructor(message, code = 2) {
    super(message)
    this.code = code
  }
}

export function client(endpoint, token) {
  let id = 0
  async function rpc(method, params = {}) {
    if (!token) throw new Failure('Set WARMR_TOKEN first.', 3)
    const response = await fetch(endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json', accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
    })
    if (response.status === 401 || response.status === 403) {
      throw new Failure(`MCP HTTP ${response.status}: Check your connector token and verify that your license is active.`, 4)
    }
    if (!response.ok) throw new Failure(`MCP HTTP ${response.status}`, 5)
    const { result, error } = await response.json()
    if (error || !result) throw new Failure('Invalid or unsuccessful MCP response.', 5)
    return result
  }
  async function list() {
    const { tools } = await rpc('tools/list')
    if (!Array.isArray(tools) || tools.some(tool => typeof tool?.name !== 'string')) {
      throw new Failure('Invalid tool list.', 5)
    }
    return tools
  }
  async function call(name, args) {
    const result = await rpc('tools/call', { name, arguments: args })
    const text = result.content?.[0]?.text
    if (result.isError) throw new Failure(text || 'Tool call failed.', 1)
    if (result.structuredContent != null) return result.structuredContent
    try { return JSON.parse(text) } catch { return text ?? result }
  }
  async function connect() {
    await rpc('initialize', {
      protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'warmr-cli', version: '0.1.0' },
    })
    return list()
  }
  return { connect, list, call }
}

export async function upload(call, file, account_id) {
  if (!/\.(mp4|mov)$/i.test(file)) throw new Failure('Choose an MP4 or MOV file.')
  const hash = createHash('sha256')
  let size_bytes = 0
  try {
    for await (const chunk of createReadStream(file)) {
      hash.update(chunk)
      size_bytes += chunk.length
    }
  } catch { throw new Failure('Cannot read clip.') }
  if (!size_bytes) throw new Failure('Empty clip.')
  const { upload_id, put_url, content_type } = await call('warmr.clips.prepare', {
    account_id, filename: basename(file), size_bytes, checksum_sha256: hash.digest('hex'),
  })
  if (!upload_id || !put_url || !content_type) throw new Failure('Incomplete upload instructions.', 5)
  const response = await fetch(put_url, {
    method: 'PUT', redirect: 'error', body: createReadStream(file), duplex: 'half',
    headers: { 'content-type': content_type, 'content-length': String(size_bytes) },
  })
  if (!response.ok) throw new Failure(`Upload failed (HTTP ${response.status}).`, 5)
  return call('warmr.clips.confirm', { upload_id })
}
