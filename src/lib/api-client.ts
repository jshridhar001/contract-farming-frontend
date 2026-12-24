import axios, { isAxiosError, type AxiosRequestConfig } from 'axios'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export class ApiError extends Error {
  readonly status: number
  readonly code: string | undefined

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

type Envelope<T> = {
  success: true
  data: T
  message?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(source: unknown, key: string): string | undefined {
  if (!isRecord(source)) return undefined
  const value = source[key]
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

/** Reads the message and code from Better Auth (`{ message, code }`) and REST (`{ error }`) bodies. */
function toApiError(error: unknown): ApiError {
  if (!isAxiosError(error)) {
    return new ApiError(error instanceof Error ? error.message : 'Something went wrong', 0)
  }
  if (!error.response) {
    return new ApiError('Cannot reach the server. Check your connection and try again.', 0)
  }

  const { status, data } = error.response
  const nested = isRecord(data) ? data.error : undefined
  // Validation errors carry per-field `details`; the first one says more than the summary.
  const details = isRecord(nested) && Array.isArray(nested.details) ? nested.details : []
  const message =
    details.map((detail) => readString(detail, 'message')).find(Boolean) ??
    readString(nested, 'message') ??
    (typeof nested === 'string' ? nested : undefined) ??
    readString(data, 'message') ??
    error.message
  const code = readString(nested, 'code') ?? readString(data, 'code')

  return new ApiError(message, status, code)
}

let unauthorizedHandler: (() => void) | undefined

/** Called when a non-auth request returns 401, i.e. the session expired or was revoked. */
export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
}

api.interceptors.response.use(undefined, (error: unknown) => {
  const apiError = toApiError(error)
  const url = isAxiosError(error) ? (error.config?.url ?? '') : ''
  if (apiError.status === 401 && !url.startsWith('/api/auth/')) {
    unauthorizedHandler?.()
  }
  return Promise.reject(apiError)
})

export async function getData<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await api.get<Envelope<T>>(url, config)
  return response.data.data
}

export type Pagination = { page: number; pageSize: number; total: number; totalPages: number }

/** For lists the server returns a page at a time. */
export async function getPage<T>(url: string, config?: AxiosRequestConfig) {
  const response = await api.get<Envelope<T[]> & { pagination: Pagination }>(url, config)
  return { items: response.data.data, pagination: response.data.pagination }
}

export async function postData<T>(url: string, body: unknown, config?: AxiosRequestConfig) {
  const response = await api.post<Envelope<T>>(url, body, config)
  return response.data.data
}

export async function putData<T>(url: string, body: unknown, config?: AxiosRequestConfig) {
  const response = await api.put<Envelope<T>>(url, body, config)
  return response.data.data
}

export async function patchData<T>(url: string, body: unknown, config?: AxiosRequestConfig) {
  const response = await api.patch<Envelope<T>>(url, body, config)
  return response.data.data
}

export async function deleteData<T = unknown>(url: string, config?: AxiosRequestConfig) {
  const response = await api.delete<Envelope<T>>(url, config)
  return response.data
}
