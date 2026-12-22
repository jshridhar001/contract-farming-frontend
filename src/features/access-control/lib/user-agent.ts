const BROWSERS: ReadonlyArray<[RegExp, string]> = [
  [/Edg\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/SamsungBrowser/, 'Samsung Internet'],
  [/Firefox\/|FxiOS/, 'Firefox'],
  [/Chrome\/|CriOS/, 'Chrome'],
  [/Safari\//, 'Safari'],
  [/PostmanRuntime/, 'Postman'],
  [/curl\//, 'curl'],
]

const SYSTEMS: ReadonlyArray<[RegExp, string]> = [
  [/Android/, 'Android'],
  [/iPhone|iPad|iPod/, 'iOS'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Windows/, 'Windows'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
]

function match(userAgent: string, patterns: ReadonlyArray<[RegExp, string]>) {
  return patterns.find(([pattern]) => pattern.test(userAgent))?.[1]
}

/** A short, human label for a user agent, e.g. "Chrome on macOS". */
export function describeUserAgent(userAgent: string | null): string {
  if (!userAgent) return 'Unknown device'
  const browser = match(userAgent, BROWSERS)
  const system = match(userAgent, SYSTEMS)
  if (browser && system) return `${browser} on ${system}`
  return browser ?? system ?? 'Unknown device'
}

export function isMobileUserAgent(userAgent: string | null): boolean {
  return userAgent !== null && /Android|iPhone|iPad|iPod|Mobile/.test(userAgent)
}
