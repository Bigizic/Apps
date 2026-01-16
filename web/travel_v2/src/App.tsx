import { AnimatePresence, motion } from 'framer-motion'
import html2canvas from 'html2canvas'
import L from 'leaflet'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMapEvents } from 'react-leaflet'
import CCapture from 'ccapture.js'
import './App.css'

type CityStop = {
  id: string
  name: string
  lat: number
  lng: number
  photoUrl?: string
}

type SearchResult = {
  display_name: string
  lat: string
  lon: string
}

type LatLngLiteral = { lat: number; lng: number }

const stopIcon = new L.DivIcon({
  className: 'stop-icon',
  html: '<span></span>',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
})

const activeStopIcon = new L.DivIcon({
  className: 'stop-icon active',
  html: '<span></span>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
})

const planeIcon = new L.DivIcon({
  className: 'plane-icon',
  html: '✈️',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

const defaultCenter: LatLngLiteral = { lat: 20, lng: 0 }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const useDebouncedValue = (value: string, delay = 350) => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(id)
  }, [value, delay])
  return debounced
}

const formatPlaceName = (value: string) =>
  value.split(',').slice(0, 2).join(', ').trim()

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function MapClickHandler({
  enabled,
  onSelect,
}: {
  enabled: boolean
  onSelect: (latlng: LatLngLiteral) => void
}) {
  useMapEvents({
    click: (event) => {
      if (!enabled) return
      onSelect({ lat: event.latlng.lat, lng: event.latlng.lng })
    },
  })
  return null
}

function App() {
  const [stops, setStops] = useState<CityStop[]>([])
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [mapAddEnabled, setMapAddEnabled] = useState(false)
  const [pendingLatLng, setPendingLatLng] = useState<LatLngLiteral | null>(null)
  const [pendingName, setPendingName] = useState('')
  const [pendingPhoto, setPendingPhoto] = useState<string | undefined>()
  const [activeIndex, setActiveIndex] = useState(0)
  const [planePosition, setPlanePosition] = useState<LatLngLiteral | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [durationSec, setDurationSec] = useState(60)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioName, setAudioName] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [exportFormat, setExportFormat] = useState<'webm' | 'mp4'>('webm')
  const [exportProgress, setExportProgress] = useState(0)

  const mapRef = useRef<L.Map | null>(null)
  const previewRef = useRef<HTMLDivElement | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const debouncedQuery = useDebouncedValue(query)

  const totalDurationMs = durationSec * 1000
  const segments = Math.max(1, stops.length - 1)
  const holdMs = 1200
  const travelBudget = Math.max(
    segments * 1500,
    totalDurationMs - holdMs * stops.length,
  )
  const segmentDuration = Math.max(1500, Math.floor(travelBudget / segments))
  const supportsMp4 = useMemo(
    () =>
      typeof MediaRecorder !== 'undefined' &&
      MediaRecorder.isTypeSupported('video/mp4;codecs=avc1'),
    [],
  )

  const segmentsList = useMemo(() => {
    return stops.slice(1).map((stop, index) => ({
      from: stops[index],
      to: stop,
    }))
  }, [stops])

  const addStop = useCallback((stop: CityStop) => {
    setStops((prev) => [...prev, stop])
    setQuery('')
    setResults([])
  }, [])

  const removeStop = (id: string) => {
    setStops((prev) => prev.filter((stop) => stop.id !== id))
  }

  const moveStop = (id: string, direction: 'up' | 'down') => {
    setStops((prev) => {
      const index = prev.findIndex((stop) => stop.id === id)
      if (index === -1) return prev
      const nextIndex = direction === 'up' ? index - 1 : index + 1
      if (nextIndex < 0 || nextIndex >= prev.length) return prev
      const updated = [...prev]
      const [item] = updated.splice(index, 1)
      updated.splice(nextIndex, 0, item)
      return updated
    })
  }

  const fitToStops = useCallback(() => {
    if (!mapRef.current || stops.length === 0) return
    if (stops.length === 1) {
      mapRef.current.flyTo([stops[0].lat, stops[0].lng], 5, { duration: 1 })
      return
    }
    const bounds = L.latLngBounds(stops.map((stop) => [stop.lat, stop.lng]))
    mapRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 6 })
  }, [stops])

  const reverseGeocode = async (latlng: LatLngLiteral) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latlng.lat}&lon=${latlng.lng}`
    const response = await fetch(url, { headers: { 'Accept-Language': 'en' } })
    if (!response.ok) return null
    const data = await response.json()
    return data?.name || data?.display_name || ''
  }

  const animateSegment = (from: LatLngLiteral, to: LatLngLiteral, duration: number) =>
    new Promise<void>((resolve) => {
      const start = performance.now()
      const frame = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        setPlanePosition({
          lat: from.lat + (to.lat - from.lat) * t,
          lng: from.lng + (to.lng - from.lng) * t,
        })
        if (t < 1) {
          requestAnimationFrame(frame)
        } else {
          resolve()
        }
      }
      requestAnimationFrame(frame)
    })

  const playJourney = useCallback(async () => {
    if (stops.length < 2) return
    setIsPlaying(true)
    setActiveIndex(0)
    setPlanePosition({ lat: stops[0].lat, lng: stops[0].lng })
    if (audioRef.current && audioUrl) {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => undefined)
    }
    await wait(holdMs)
    for (let index = 1; index < stops.length; index += 1) {
      const from = stops[index - 1]
      const to = stops[index]
      setActiveIndex(index)
      mapRef.current?.flyTo([to.lat, to.lng], 5, {
        duration: segmentDuration / 1000,
      })
      await animateSegment(from, to, segmentDuration)
      await wait(holdMs)
    }
    if (audioRef.current) {
      audioRef.current.pause()
    }
    setIsPlaying(false)
  }, [audioUrl, segmentDuration, stops])

  const handleExport = useCallback(async () => {
    if (!previewRef.current || isPlaying || isExporting || stops.length < 2) return
    setIsExporting(true)
    setExportProgress(0)
    const fps = 30
    const totalFrames = Math.ceil(totalDurationMs / (1000 / fps))
    const captureTarget = previewRef.current
    const exportCanvas = document.createElement('canvas')
    const exportCtx = exportCanvas.getContext('2d')
    if (!exportCtx) {
      setIsExporting(false)
      return
    }
    const shouldUseMp4 = exportFormat === 'mp4' && supportsMp4
    let recorder: MediaRecorder | null = null
    const chunks: Blob[] = []
    if (shouldUseMp4) {
      const stream = exportCanvas.captureStream(fps)
      recorder = new MediaRecorder(stream, {
        mimeType: 'video/mp4;codecs=avc1',
      })
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.start()
    }
    const capturer = !shouldUseMp4
      ? new CCapture({ format: 'webm', framerate: fps })
      : null
    capturer?.start()

    await Promise.all([
      playJourney(),
      (async () => {
        for (let frame = 0; frame < totalFrames; frame += 1) {
          const snapshot = await html2canvas(captureTarget, {
            backgroundColor: null,
            scale: 2,
            useCORS: true,
          })
          if (exportCanvas.width !== snapshot.width) {
            exportCanvas.width = snapshot.width
            exportCanvas.height = snapshot.height
          }
          exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height)
          exportCtx.drawImage(snapshot, 0, 0)
          if (capturer) capturer.capture(exportCanvas)
          setExportProgress(Math.round(((frame + 1) / totalFrames) * 100))
          await wait(1000 / fps)
        }
      })(),
    ])

    capturer?.stop()
    capturer?.save()
    if (recorder) {
      await new Promise<void>((resolve) => {
        recorder!.onstop = () => resolve()
        recorder!.stop()
      })
      if (chunks.length > 0) {
        const blob = new Blob(chunks, { type: recorder.mimeType })
        downloadBlob(blob, 'journey.mp4')
      }
    }
    setIsExporting(false)
  }, [
    exportFormat,
    isExporting,
    isPlaying,
    playJourney,
    stops.length,
    supportsMp4,
    totalDurationMs,
  ])

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([])
      return
    }
    const controller = new AbortController()
    const run = async () => {
      setIsSearching(true)
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(
          debouncedQuery,
        )}`
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { 'Accept-Language': 'en' },
        })
        if (!response.ok) return
        const data = (await response.json()) as SearchResult[]
        setResults(data)
      } catch (error) {
        if ((error as { name?: string }).name !== 'AbortError') {
          setResults([])
        }
      } finally {
        setIsSearching(false)
      }
    }
    void run()
    return () => controller.abort()
  }, [debouncedQuery])

  useEffect(() => {
    fitToStops()
  }, [fitToStops, stops.length])

  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.loop = true
  }, [audioUrl])

  const handleAddSearchResult = (result: SearchResult) => {
    const name = formatPlaceName(result.display_name)
    addStop({
      id: crypto.randomUUID(),
      name,
      lat: Number(result.lat),
      lng: Number(result.lon),
    })
  }

  const handleMapAdd = async () => {
    if (!pendingLatLng || !pendingName) return
    addStop({
      id: crypto.randomUUID(),
      name: pendingName.trim(),
      lat: pendingLatLng.lat,
      lng: pendingLatLng.lng,
      photoUrl: pendingPhoto,
    })
    setPendingLatLng(null)
    setPendingName('')
    setPendingPhoto(undefined)
    setMapAddEnabled(false)
  }

  const handleMapPhoto = (file: File | null) => {
    if (!file) {
      setPendingPhoto(undefined)
      return
    }
    const reader = new FileReader()
    reader.onload = () => setPendingPhoto(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleMusicUpload = (file: File | null) => {
    if (!file) return
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    const nextUrl = URL.createObjectURL(file)
    setAudioUrl(nextUrl)
    setAudioName(file.name)
  }

  const visibleCards = stops.filter((_, index) => index <= activeIndex).slice(-3)

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">Travel Recap Creator</p>
          <h1>Journey Clips</h1>
          <p className="subhead">
            Build a vertical travel map animation with routes, photos, and music.
          </p>
        </div>
        <div className="header-actions">
          <button
            className="primary"
            onClick={() => void playJourney()}
            disabled={isPlaying || isExporting || stops.length < 2}
          >
            {isPlaying ? 'Playing…' : 'Preview Animation'}
          </button>
          <button
            className="ghost"
            onClick={() => void handleExport()}
            disabled={isPlaying || isExporting || stops.length < 2}
          >
            {isExporting ? `Exporting ${exportProgress}%` : 'Export Video'}
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="panel">
          <h2>Add Cities</h2>
          <div className="field">
            <label htmlFor="search">Search city</label>
            <input
              id="search"
              value={query}
              placeholder="Tokyo, Paris, Nairobi…"
              onChange={(event) => setQuery(event.target.value)}
            />
            {isSearching && <span className="hint">Searching…</span>}
            {results.length > 0 && (
              <div className="results">
                {results.map((result) => (
                  <button
                    key={`${result.lat}-${result.lon}`}
                    type="button"
                    onClick={() => handleAddSearchResult(result)}
                  >
                    {formatPlaceName(result.display_name)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="field">
            <label>Or drop a pin</label>
            <div className="row">
              <button
                type="button"
                className={mapAddEnabled ? 'primary' : 'ghost'}
                onClick={() => setMapAddEnabled((prev) => !prev)}
              >
                {mapAddEnabled ? 'Click the map to pick' : 'Enable map click'}
              </button>
              {pendingLatLng && (
                <button
                  type="button"
                  className="ghost"
                  onClick={async () => {
                    const name = await reverseGeocode(pendingLatLng)
                    setPendingName(name || pendingName)
                  }}
                >
                  Auto name
                </button>
              )}
            </div>
            {pendingLatLng && (
              <div className="inline-form">
                <input
                  value={pendingName}
                  placeholder="City name"
                  onChange={(event) => setPendingName(event.target.value)}
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => handleMapPhoto(event.target.files?.[0] ?? null)}
                />
                <button type="button" className="primary" onClick={handleMapAdd}>
                  Add city
                </button>
              </div>
            )}
          </div>

          <div className="field">
            <label>Stops</label>
            {stops.length === 0 && <span className="hint">No stops yet.</span>}
            <div className="stops">
              {stops.map((stop, index) => (
                <div className="stop-row" key={stop.id}>
      <div>
                    <p className="stop-name">{stop.name}</p>
                    <span className="hint">
                      {stop.lat.toFixed(2)}, {stop.lng.toFixed(2)}
                    </span>
                  </div>
                  <div className="stop-actions">
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => moveStop(stop.id, 'up')}
                      disabled={index === 0}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => moveStop(stop.id, 'down')}
                      disabled={index === stops.length - 1}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => removeStop(stop.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="field">
            <label>Animation length</label>
            <input
              type="range"
              min={45}
              max={90}
              value={durationSec}
              onChange={(event) => setDurationSec(Number(event.target.value))}
            />
            <span className="hint">{durationSec}s total</span>
      </div>

          <div className="field">
            <label>Background music</label>
            <input
              type="file"
              accept="audio/*"
              onChange={(event) => handleMusicUpload(event.target.files?.[0] ?? null)}
            />
            {audioUrl && (
              <div className="row">
                <button
                  type="button"
                  className="ghost"
                  onClick={() => audioRef.current?.play()}
                >
                  Play
                </button>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => audioRef.current?.pause()}
                >
                  Pause
        </button>
                <span className="hint">{audioName}</span>
              </div>
            )}
            <audio ref={audioRef} src={audioUrl ?? undefined} />
          </div>

          <div className="field">
            <label>Export format</label>
            <div className="row">
              <select
                value={exportFormat}
                onChange={(event) =>
                  setExportFormat(event.target.value as 'webm' | 'mp4')
                }
              >
                <option value="webm">WebM (recommended)</option>
                <option value="mp4" disabled={!supportsMp4}>
                  MP4 (browser support required)
                </option>
              </select>
              <span className="hint">{segmentDuration / 1000}s per leg</span>
            </div>
          </div>
        </section>

        <section className="preview">
          <div className="preview-frame" ref={previewRef}>
            <div className="preview-overlay">
              <motion.div
                className="journey-title"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span>My Journey</span>
                <p>
                  {stops.length > 0
                    ? stops.map((stop) => stop.name).join(' → ')
                    : 'Add cities to start'}
                </p>
              </motion.div>
              <div className="city-cards">
                <AnimatePresence mode="popLayout">
                  {visibleCards.map((stop) => (
                    <motion.div
                      key={stop.id}
                      className="city-card"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: 0.4 }}
                    >
                      <div
                        className="city-thumb"
                        style={{
                          backgroundImage: stop.photoUrl
                            ? `url(${stop.photoUrl})`
                            : 'linear-gradient(135deg, #1e2a38, #0d111a)',
                        }}
                      />
                      <div>
                        <p>{stop.name}</p>
                        <span className="hint">
                          {stop.lat.toFixed(1)}, {stop.lng.toFixed(1)}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            <MapContainer
              center={[defaultCenter.lat, defaultCenter.lng]}
              zoom={2}
              minZoom={2}
              className="map"
              zoomControl={false}
              whenCreated={(mapInstance) => {
                mapRef.current = mapInstance
              }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                crossOrigin="anonymous"
              />
              <MapClickHandler
                enabled={mapAddEnabled}
                onSelect={(latlng) => {
                  setPendingLatLng(latlng)
                  setPendingName('')
                  setPendingPhoto(undefined)
                }}
              />
              {segmentsList.map((segment, index) => (
                <Polyline
                  key={`${segment.from.id}-${segment.to.id}`}
                  positions={[
                    [segment.from.lat, segment.from.lng],
                    [segment.to.lat, segment.to.lng],
                  ]}
                  pathOptions={{
                    className:
                      index === activeIndex - 1 ? 'route-line active' : 'route-line',
                    color: '#7cc4ff',
                    weight: 3,
                  }}
                />
              ))}
              {stops.map((stop, index) => (
                <Marker
                  key={stop.id}
                  position={[stop.lat, stop.lng]}
                  icon={index === activeIndex ? activeStopIcon : stopIcon}
                />
              ))}
              {planePosition && (
                <Marker
                  position={[planePosition.lat, planePosition.lng]}
                  icon={planeIcon}
                />
              )}
            </MapContainer>
          </div>
        </section>
      </main>
      </div>
  )
}

export default App
