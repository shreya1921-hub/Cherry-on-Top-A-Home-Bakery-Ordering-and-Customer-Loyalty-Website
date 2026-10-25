import axios from 'axios'
import { API_URL } from './config.js'

// axios instance used for create / update / delete (CRUD) calls
export const api = axios.create({ baseURL: API_URL, timeout: 15000 })

export const errorMessage = (err) => {
  if (err?.code === 'ERR_NETWORK') return 'Cannot reach the server. Start the project with: npm run dev'
  if (err?.response) return 'Something went wrong on the server. Please try again.'
  return err?.message || 'Something went wrong.'
}
