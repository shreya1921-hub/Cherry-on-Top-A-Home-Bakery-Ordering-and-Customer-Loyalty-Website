import '@testing-library/jest-dom'
import { TextEncoder, TextDecoder } from 'util'

// jsdom (the fake browser used by Jest) has no TextEncoder, but real browsers do and the qrcode library needs it
global.TextEncoder = global.TextEncoder ?? TextEncoder
global.TextDecoder = global.TextDecoder ?? TextDecoder

// Every test starts with clean browser storage
afterEach(() => localStorage.clear())
