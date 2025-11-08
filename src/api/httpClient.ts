import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export const httpClient = axios.create({
  baseURL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response) {
      const message =
        error.response.data?.message || `Request failed with status ${error.response.status}`
      return Promise.reject(new Error(message))
    }

    if (error?.request) {
      return Promise.reject(new Error('Network error: Unable to reach the server'))
    }

    return Promise.reject(error)
  },
)

export default httpClient

