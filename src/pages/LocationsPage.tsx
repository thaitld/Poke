import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { NAV_ITEMS } from '../config/navigation'
import { extractId, formatName } from '../utils/pokemon'
import SiteFooter from '../components/SiteFooter'
import './LocationsPage.css'

const LOCATION_ENDPOINT = 'https://pokeapi.co/api/v2/location/'
const LOCATION_LIST_ENDPOINT = 'https://pokeapi.co/api/v2/location?limit=24'
const PREVIEW_LIMIT = 24

const PRESET_LOCATIONS = [
  { query: 'canalave-city', label: 'Canalave City' },
  { query: 'eterna-forest', label: 'Eterna Forest' },
  { query: 'pallet-town', label: 'Pallet Town' },
  { query: 'cerulean-city', label: 'Cerulean City' },
  { query: 'goldenrod-city', label: 'Goldenrod City' },
  { query: 'sootopolis-city', label: 'Sootopolis City' },
  { query: 'lumiose-city', label: 'Lumiose City' },
]

const LANGUAGE_VI: Record<string, string> = {
  'ja-hrkt': 'Tiếng Nhật (Kana)',
  'ja-Hrkt': 'Tiếng Nhật (Kana)',
  ko: 'Tiếng Hàn',
  'zh-hant': 'Tiếng Trung (Phồn thể)',
  'zh-Hant': 'Tiếng Trung (Phồn thể)',
  fr: 'Tiếng Pháp',
  de: 'Tiếng Đức',
  es: 'Tiếng Tây Ban Nha',
  'es-419': 'Tiếng Tây Ban Nha (Mỹ Latinh)',
  it: 'Tiếng Ý',
  en: 'Tiếng Anh',
  ja: 'Tiếng Nhật',
  'zh-hans': 'Tiếng Trung (Giản thể)',
  'zh-Hans': 'Tiếng Trung (Giản thể)',
}

const GENERATION_VI: Record<string, string> = {
  'generation-i': 'Thế hệ I · Kanto',
  'generation-ii': 'Thế hệ II · Johto',
  'generation-iii': 'Thế hệ III · Hoenn',
  'generation-iv': 'Thế hệ IV · Sinnoh',
  'generation-v': 'Thế hệ V · Unova',
  'generation-vi': 'Thế hệ VI · Kalos',
  'generation-vii': 'Thế hệ VII · Alola',
  'generation-viii': 'Thế hệ VIII · Galar',
  'generation-ix': 'Thế hệ IX · Paldea',
}

type NamedResource = {
  name?: string
  url?: string
}

type LocalizedName = {
  name?: string
  language?: NamedResource
}

type GameIndexEntry = {
  game_index?: number
  generation?: NamedResource
}

type LocationResponse = {
  id: number
  name: string
  region?: NamedResource
  names?: LocalizedName[]
  game_indices?: GameIndexEntry[]
  areas?: NamedResource[]
}

type LocationListResponse = {
  count?: number
  next?: string | null
  previous?: string | null
  results?: NamedResource[]
}

const s = (vars: Record<string, string | number>): CSSProperties => vars as unknown as CSSProperties

function LocationsPage() {
  const navigate = useNavigate()
  const { idOrName } = useParams<{ idOrName?: string }>()
  const initialQuery = (idOrName ?? '1').trim().toLowerCase() || '1'

  const [input, setInput] = useState(initialQuery)
  const [activeQuery, setActiveQuery] = useState(initialQuery)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [location, setLocation] = useState<LocationResponse | null>(null)

  const [listUrl, setListUrl] = useState(LOCATION_LIST_ENDPOINT)
  const [listStatus, setListStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [listError, setListError] = useState('')
  const [locationList, setLocationList] = useState<NamedResource[]>([])
  const [listMeta, setListMeta] = useState<{
    count?: number
    next?: string | null
    previous?: string | null
  }>({})

  useEffect(() => {
    const nextQuery = (idOrName ?? '1').trim().toLowerCase() || '1'
    setInput(nextQuery)
    setActiveQuery(nextQuery)
  }, [idOrName])

  useEffect(() => {
    let isActive = true
    const clean = activeQuery.trim().toLowerCase()
    if (!clean) return

    const load = async () => {
      setStatus('loading')
      setErrorMessage('')

      try {
        const response = await fetch(`${LOCATION_ENDPOINT}${clean}/`)
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = (await response.json()) as LocationResponse
        if (!isActive) return

        setLocation(data)
        setStatus('success')
      } catch (error) {
        if (!isActive) return
        setStatus('error')
        setLocation(null)
        setErrorMessage(
          error instanceof Error ? error.message : 'Không thể tải dữ liệu địa danh.'
        )
      }
    }

    load()

    return () => {
      isActive = false
    }
  }, [activeQuery])

  useEffect(() => {
    let isActive = true

    const loadList = async () => {
      setListStatus('loading')
      setListError('')

      try {
        const response = await fetch(listUrl)
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data = (await response.json()) as LocationListResponse
        if (!isActive) return

        setLocationList(data.results ?? [])
        setListMeta({
          count: data.count,
          next: data.next ?? null,
          previous: data.previous ?? null,
        })
        setListStatus('success')
      } catch (error) {
        if (!isActive) return
        setListStatus('error')
        setLocationList([])
        setListError(
          error instanceof Error ? error.message : 'Không thể tải danh sách địa danh.'
        )
      }
    }

    loadList()

    return () => {
      isActive = false
    }
  }, [listUrl])

  const englishName = useMemo(() => {
    return location?.names?.find((entry) => entry.language?.name === 'en')?.name
  }, [location])

  const names = location?.names ?? []
  const gameIndices = location?.game_indices ?? []
  const areas = location?.areas ?? []

  const statusLabel =
    status === 'loading' ? 'Đang tải' : status === 'error' ? 'Lỗi kết nối' : 'Sẵn sàng'

  const handleSelectLocation = (query: string) => {
    setInput(query)
    setActiveQuery(query)
    navigate(`/locations/${query}`)
  }

  return (
    <div className="lc-page">
      {/* Synchronized Top Header */}
      <header className="lc-header">
        <nav className="lc-nav" aria-label="Điều hướng chính">
          <Link to="/" className="lc-wordmark">
            <img src="/assets/logo.jpg" alt="Poke Hub Logo" className="lc-wordmark-logo" />
            <span>Poke Hub</span>
          </Link>

          <ul className="lc-nav-links">
            {NAV_ITEMS.filter((item) => !item.isAction).map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`lc-link${item.path === '/locations' ? ' is-active' : ''}`}
                  title={item.labelVi}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link to="/battle" className="lc-btn">
            Battle Sim
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero Stage */}
        <section className="lc-hero" aria-label="Tra cứu địa danh thế giới Pokémon">
          <div className="lc-hero-card">
            <h1 className="lc-title">
              <span className="lc-line">
                <span data-line style={s({ '--i': 0 })}>
                  Bản đồ Địa danh
                </span>
              </span>
              <span className="lc-line">
                <span data-line style={s({ '--i': 1 })}>
                  Thế giới Pokémon
                </span>
              </span>
            </h1>

            <p className="lc-lead" data-load style={s({ '--d': '160ms' })}>
              Khám phá các thành phố, khu rừng, tuyến đường và hang động trên khắp các vùng đất.
              Tra cứu theo mã số hoặc chọn trực tiếp từ danh sách để xem vùng, tên đa ngôn ngữ và
              khu vực con.
            </p>

            <form
              className="lc-search-form"
              data-load
              style={s({ '--d': '220ms' })}
              onSubmit={(event) => {
                event.preventDefault()
                const clean = input.trim().toLowerCase()
                if (!clean) return
                handleSelectLocation(clean)
              }}
            >
              <label className="lc-input-wrap">
                <span className="lc-input-label">Mã số hoặc tên địa danh</span>
                <input
                  className="lc-input"
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ví dụ: 1, canalave-city, eterna-forest..."
                />
              </label>

              <div className="lc-form-actions">
                <button className="lc-btn" type="submit">
                  Tra cứu
                </button>
                <button
                  className="lc-btn lc-btn-ghost"
                  type="button"
                  onClick={() => handleSelectLocation('1')}
                >
                  Mặc định
                </button>
              </div>
            </form>

            <div className="lc-presets" data-load style={s({ '--d': '280ms' })}>
              <span className="lc-presets-label">Địa danh nổi bật:</span>
              {PRESET_LOCATIONS.map((preset) => {
                const isSelected =
                  activeQuery === preset.query || location?.name === preset.query
                return (
                  <button
                    key={preset.query}
                    type="button"
                    className={`lc-chip${isSelected ? ' is-active' : ''}`}
                    onClick={() => handleSelectLocation(preset.query)}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          </div>

          <aside
            className="lc-telemetry-stage"
            data-ui
            data-load
            style={s({ '--d': '200ms' })}
            aria-label="Hồ sơ địa danh đang soi"
          >
            <div className="lc-telemetry-head">
              <h2 className="lc-telemetry-title">Hồ sơ Địa danh đang soi</h2>
              <span className="lc-status-pill" data-state={status}>
                <span className="lc-pulse-beacon" aria-hidden="true" />
                {statusLabel}
              </span>
            </div>

            <div className="lc-telemetry-metrics">
              <div className="lc-metric-cell">
                <span className="lc-metric-lbl">Mã địa danh</span>
                <span className="lc-metric-val">
                  {location ? `#${location.id.toString().padStart(3, '0')}` : '---'}
                </span>
              </div>
              <div className="lc-metric-cell">
                <span className="lc-metric-lbl">Vùng đất</span>
                <span className="lc-metric-val">
                  {location?.region?.name ? formatName(location.region.name) : '---'}
                </span>
              </div>
              <div className="lc-metric-cell">
                <span className="lc-metric-lbl">Tổng địa danh</span>
                <span className="lc-metric-val">{listMeta.count ?? 0}</span>
              </div>
              <div className="lc-metric-cell">
                <span className="lc-metric-lbl">Khu vực con</span>
                <span className="lc-metric-val">{areas.length} khu vực</span>
              </div>
            </div>
          </aside>
        </section>

        {/* Main Explorer */}
        <section className="lc-content" aria-label="Danh sách và chi tiết địa danh">
          <div className="lc-explorer">
            {/* Left Directory Panel */}
            <aside className="lc-directory">
              <div className="lc-dir-head">
                <h2>Danh sách Địa danh</h2>
                <p>
                  Hiển thị {locationList.length} địa danh trên trang hiện tại (tổng{' '}
                  {listMeta.count ?? 0}).
                </p>
              </div>

              {listStatus === 'error' ? <p className="lc-empty-dark">{listError}</p> : null}

              <div className="lc-dir-list">
                {locationList.map((item) => {
                  const itemId = extractId(item.url)
                  const isActive = item.name === location?.name
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`lc-dir-item${isActive ? ' is-active' : ''}`}
                      onClick={() => handleSelectLocation(item.name ?? '1')}
                    >
                      <span>{formatName(item.name)}</span>
                      <span className="lc-dir-id">
                        {itemId ? `#${itemId.toString().padStart(3, '0')}` : ''}
                      </span>
                    </button>
                  )
                })}
                {listStatus === 'success' && locationList.length === 0 ? (
                  <p className="lc-empty-dark">Không có địa danh nào.</p>
                ) : null}
              </div>

              <div className="lc-dir-pager">
                <button
                  className="lc-btn lc-btn-dark"
                  type="button"
                  disabled={!listMeta.previous}
                  onClick={() => setListUrl(listMeta.previous ?? LOCATION_LIST_ENDPOINT)}
                >
                  Trang trước
                </button>
                <button
                  className="lc-btn"
                  type="button"
                  disabled={!listMeta.next}
                  onClick={() => setListUrl(listMeta.next ?? LOCATION_LIST_ENDPOINT)}
                >
                  Trang sau
                </button>
              </div>
            </aside>

            {/* Right Detail Cards */}
            <div className="lc-details">
              {status === 'error' ? (
                <div className="lc-notice">
                  <h3>Không thể tải dữ liệu địa danh</h3>
                  <p>
                    {errorMessage ||
                      'Vui lòng kiểm tra lại mã số hoặc tên địa danh (ví dụ: canalave-city).'}
                  </p>
                </div>
              ) : null}

              {status === 'success' && location ? (
                <>
                  {/* Overview */}
                  <article className="lc-glass-card">
                    <div className="lc-overview-top">
                      <div>
                        <span className="lc-tag">Địa danh trong game</span>
                        <h2 className="lc-loc-title">{formatName(englishName ?? location.name)}</h2>
                      </div>
                      <span className="lc-loc-id">#{location.id.toString().padStart(3, '0')}</span>
                    </div>

                    <div className="lc-summary-grid">
                      <div className="lc-summary-box">
                        <span className="lc-summary-lbl">Tên gốc API</span>
                        <span className="lc-summary-val">{formatName(location.name)}</span>
                      </div>
                      <div className="lc-summary-box">
                        <span className="lc-summary-lbl">Vùng đất</span>
                        <span className="lc-summary-val">
                          {location.region?.name ? formatName(location.region.name) : 'Chưa rõ'}
                        </span>
                      </div>
                      <div className="lc-summary-box">
                        <span className="lc-summary-lbl">Tên đa ngôn ngữ</span>
                        <span className="lc-summary-val">{names.length} ngôn ngữ</span>
                      </div>
                      <div className="lc-summary-box">
                        <span className="lc-summary-lbl">Chỉ số phiên bản</span>
                        <span className="lc-summary-val">{gameIndices.length} mục</span>
                      </div>
                      <div className="lc-summary-box">
                        <span className="lc-summary-lbl">Khu vực con (Areas)</span>
                        <span className="lc-summary-val">{areas.length} khu vực</span>
                      </div>
                    </div>
                  </article>

                  {/* Localized Names */}
                  <article className="lc-glass-card is-tinted">
                    <div className="lc-section-head">
                      <h3>Tên gọi đa ngôn ngữ ({names.length})</h3>
                      <p>Tên hiển thị của địa danh tại các thị trường phát hành khác nhau.</p>
                    </div>

                    <div className="lc-cards-grid">
                      {names.slice(0, PREVIEW_LIMIT).map((entry, idx) => {
                        const lang = entry.language?.name ?? 'unknown'
                        return (
                          <div key={`${lang}-${idx}`} className="lc-sub-card">
                            <span className="lc-sub-lbl">{LANGUAGE_VI[lang] ?? lang}</span>
                            <strong className="lc-sub-val">{entry.name}</strong>
                          </div>
                        )
                      })}
                      {names.length === 0 ? (
                        <p className="lc-empty">Không có dữ liệu tên đa ngôn ngữ.</p>
                      ) : null}
                    </div>
                  </article>

                  {/* Game Indices */}
                  <article className="lc-glass-card">
                    <div className="lc-section-head">
                      <h3>Thế hệ & Chỉ số Game ({gameIndices.length})</h3>
                      <p>Các thế hệ game có sự xuất hiện của địa danh này.</p>
                    </div>

                    <div className="lc-cards-grid">
                      {gameIndices.slice(0, PREVIEW_LIMIT).map((entry, index) => {
                        const genKey = entry.generation?.name ?? ''
                        return (
                          <div
                            key={`${genKey}-${entry.game_index}-${index}`}
                            className="lc-sub-card"
                          >
                            <span className="lc-sub-lbl">
                              {GENERATION_VI[genKey] ?? formatName(genKey)}
                            </span>
                            <strong className="lc-sub-val">
                              Mã trong game: #{entry.game_index}
                            </strong>
                          </div>
                        )
                      })}
                      {gameIndices.length === 0 ? (
                        <p className="lc-empty">Không có dữ liệu chỉ số game.</p>
                      ) : null}
                    </div>
                  </article>

                  {/* Areas */}
                  <article className="lc-glass-card">
                    <div className="lc-section-head">
                      <h3>Khu vực con trực thuộc ({areas.length})</h3>
                      <p>Danh sách các phân khu (Location Areas) nằm trong địa danh này.</p>
                    </div>

                    <div className="lc-pill-grid">
                      {areas.slice(0, PREVIEW_LIMIT).map((entry) => (
                        <span key={entry.name} className="lc-area-pill">
                          {formatName(entry.name)}
                        </span>
                      ))}
                      {areas.length === 0 ? (
                        <p className="lc-empty">Địa danh này chưa có khu vực con.</p>
                      ) : null}
                    </div>
                  </article>
                </>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

export default LocationsPage
