import { storage } from '@/lib/storage'

import { getJson, keptJson } from './get-json'

// The phone's store, stood in for by a map.
const mockValues = new Map<string, string>()

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (key: string) => mockValues.get(key) ?? null,
    setItemSync: (key: string, value: string) => void mockValues.set(key, value),
  },
}))

const answerWith = (status: number, body: string) => {
  globalThis.fetch = jest.fn(async () => new Response(body, { status })) as unknown as typeof fetch
}
const failToConnect = () => {
  globalThis.fetch = jest.fn(async () => {
    throw new TypeError('Network request failed')
  }) as unknown as typeof fetch
}

beforeEach(() => mockValues.clear())

test('a good answer is returned and kept', async () => {
  answerWith(200, '{"a":1}')
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
  expect(storage.get('data:weekly.json')).toBe('{"a":1}')
})

test('it asks the data address for the file, without a cache', async () => {
  answerWith(200, '{}')
  await getJson('weekly.json')
  expect(globalThis.fetch).toHaveBeenCalledWith(
    'https://raw.githubusercontent.com/Parvis123/seoul-crowd/main/data/weekly.json',
    expect.objectContaining({ cache: 'no-store' }),
  )
})

test('with no connection, the kept copy is returned', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  failToConnect()
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
})

test('with a server error, the kept copy is returned', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  answerWith(503, '')
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
})

test('with no connection and nothing kept, it fails', async () => {
  failToConnect()
  await expect(getJson('weekly.json')).rejects.toThrow()
})

test('with a server error and nothing kept, it fails', async () => {
  answerWith(503, '')
  await expect(getJson('weekly.json')).rejects.toThrow('weekly.json returned 503')
})

test('a kept copy that is not whole counts as nothing kept', async () => {
  storage.set('data:weekly.json', '{"a":')
  failToConnect()
  await expect(getJson('weekly.json')).rejects.toThrow()
})

test('an answer that is not JSON is not kept', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  answerWith(200, '<html>')
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
  expect(storage.get('data:weekly.json')).toBe('{"a":1}')
})

test('a cancelled request fails and does not fall back', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  const controller = new AbortController()
  controller.abort()
  globalThis.fetch = jest.fn(async (_url: string, init?: RequestInit) => {
    init?.signal?.throwIfAborted()
    return new Response('{}')
  }) as unknown as typeof fetch
  await expect(getJson('weekly.json', controller.signal)).rejects.toThrow()
})

test('each file is kept under its own name', async () => {
  answerWith(200, '{"s":1}')
  await getJson('stations.json')
  expect(storage.get('data:stations.json')).toBe('{"s":1}')
  expect(storage.get('data:weekly.json')).toBeNull()
})

describe('a request that hangs, as on a weak signal underground', () => {
  // A fetch that never answers until it is called off.
  const hang = () => {
    globalThis.fetch = jest.fn(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('called off')))),
    ) as unknown as typeof fetch
  }

  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  test('after eight seconds the kept copy is returned', async () => {
    storage.set('data:weekly.json', '{"a":1}')
    hang()
    const answer = getJson('weekly.json')
    await jest.advanceTimersByTimeAsync(8000)
    expect(await answer).toEqual({ a: 1 })
  })

  test('before eight seconds it is still waiting', async () => {
    storage.set('data:weekly.json', '{"a":1}')
    hang()
    let settled = false
    const answer = getJson('weekly.json').then(() => (settled = true))
    await jest.advanceTimersByTimeAsync(7900)
    expect(settled).toBe(false)
    await jest.advanceTimersByTimeAsync(200)
    await answer
    expect(settled).toBe(true)
  })

  test('after eight seconds with nothing kept, it fails', async () => {
    hang()
    const answer = getJson('weekly.json')
    const failed = expect(answer).rejects.toThrow()
    await jest.advanceTimersByTimeAsync(8000)
    await failed
  })

  test('called off by the caller while hanging, it fails and does not fall back', async () => {
    storage.set('data:weekly.json', '{"a":1}')
    hang()
    const controller = new AbortController()
    const answer = getJson('weekly.json', controller.signal)
    const failed = expect(answer).rejects.toThrow()
    controller.abort()
    await jest.advanceTimersByTimeAsync(0)
    await failed
  })
})

test('the kept copy can be read at once, with no request', async () => {
  answerWith(200, '{"a":1}')
  await getJson('weekly.json')
  globalThis.fetch = jest.fn() as unknown as typeof fetch
  expect(keptJson('weekly.json')).toEqual({ a: 1 })
  expect(globalThis.fetch).not.toHaveBeenCalled()
})

test('with nothing kept there is no copy to read', () => expect(keptJson('weekly.json')).toBeUndefined())
