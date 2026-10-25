import useFetch from '../hooks/useFetch.js'
import { Loader, ErrorBox } from './StatusMessage.jsx'

// Free Open-Meteo API (third-party, no key). Pehowa coordinates.
const URL = 'https://api.open-meteo.com/v1/forecast?latitude=29.98&longitude=76.58&current=temperature_2m,weather_code&timezone=auto'

const describe = (code) => {
  if (code === 0) return 'Clear sky ☀️'
  if (code <= 3) return 'Partly cloudy ⛅'
  if (code <= 48) return 'Foggy 🌫️'
  if (code <= 67 || (code >= 80 && code <= 82)) return 'Rain 🌧️'
  if (code <= 77) return 'Snow ❄️'
  return 'Thunderstorm ⛈️'
}

export default function WeatherWidget() {
  const { data, loading, error, retry } = useFetch(URL)
  if (loading) return <Loader text="Checking the weather..." />
  if (error) return <ErrorBox message="Could not load the weather right now." onRetry={retry} />
  const { temperature_2m: temp, weather_code: code } = data.current
  return <p className="weather"><strong>{Math.round(temp)}°C</strong> in Pehowa · {describe(code)}</p>
}
