import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Category = '전체' | '과일' | '채소'
type StockSymbol = 'AAPL' | 'MSFT'

type StockQuote = {
  c: number
  d: number
  dp: number
}

type QuoteState =
  | { status: 'loading' }
  | { status: 'success'; quote: StockQuote }
  | { status: 'error'; message: string }

type Product = {
  id: number
  name: string
  subtitle: string
  origin: string
  category: Exclude<Category, '전체'>
  price: number
  unit: string
  image: string
  tag: string
}

const products: Product[] = [
  {
    id: 1,
    name: '예산 황토밭 사과',
    subtitle: '한입 베어 물면 아삭, 달콤한 햇사과',
    origin: '충남 예산',
    category: '과일',
    price: 12800,
    unit: '1.5kg · 6~8입',
    image:
      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=900&q=85',
    tag: '오늘 수확',
  },
  {
    id: 2,
    name: '부산 대저 짭짤이 토마토',
    subtitle: '짭조름한 감칠맛이 매력적인 봄 토마토',
    origin: '부산 대저',
    category: '과일',
    price: 15900,
    unit: '2kg · 중과',
    image:
      'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=900&q=85',
    tag: '산지 직송',
  },
  {
    id: 3,
    name: '강릉 초당 찰옥수수',
    subtitle: '달콤하고 촉촉한 강원도 제철 옥수수',
    origin: '강원 강릉',
    category: '채소',
    price: 9900,
    unit: '5개입',
    image:
      'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=900&q=85',
    tag: '제철 한정',
  },
  {
    id: 4,
    name: '강릉 햇감자',
    subtitle: '포슬포슬한 식감, 매일 먹고 싶은 햇감자',
    origin: '강원 강릉',
    category: '채소',
    price: 7900,
    unit: '2kg',
    image:
      'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85',
    tag: '농가 추천',
  },
]

const formatPrice = (price: number) => `${price.toLocaleString('ko-KR')}원`
const formatUsd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function App() {
  const [category, setCategory] = useState<Category>('전체')
  const [search, setSearch] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [favorites, setFavorites] = useState<number[]>([])
  const [notice, setNotice] = useState('')
  const [quotes, setQuotes] = useState<Record<StockSymbol, QuoteState>>(() => {
    const initialQuote: QuoteState = import.meta.env.VITE_FINNHUB_API_KEY
      ? { status: 'loading' }
      : { status: 'error', message: 'Finnhub API 키를 설정해 주세요.' }
    return { AAPL: initialQuote, MSFT: initialQuote }
  })

  useEffect(() => {
    const apiKey = import.meta.env.VITE_FINNHUB_API_KEY
    const controller = new AbortController()
    const symbols: StockSymbol[] = ['AAPL', 'MSFT']

    if (!apiKey) {
      return () => controller.abort()
    }

    symbols.forEach(async (symbol) => {
      try {
        const params = new URLSearchParams({ symbol, token: apiKey })
        const response = await fetch(`https://finnhub.io/api/v1/quote?${params}`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Finnhub 요청 실패 (${response.status})`)
        }

        const quote: StockQuote = await response.json()
        if (![quote.c, quote.d, quote.dp].every(Number.isFinite)) {
          throw new Error('Finnhub 응답에 유효한 시세가 없습니다.')
        }

        setQuotes((current) => ({ ...current, [symbol]: { status: 'success', quote } }))
      } catch (error) {
        if (!controller.signal.aborted) {
          setQuotes((current) => ({
            ...current,
            [symbol]: {
              status: 'error',
              message: error instanceof Error
                ? `시세 조회 실패: ${error.message}`
                : '시세 조회 중 알 수 없는 오류가 발생했습니다.',
            },
          }))
        }
      }
    })

    return () => controller.abort()
  }, [])

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesCategory = category === '전체' || product.category === category
      const matchesSearch =
        !query ||
        `${product.name} ${product.origin} ${product.subtitle}`
          .toLowerCase()
          .includes(query)
      return matchesCategory && matchesSearch
    })
  }, [category, search])

  const addToCart = (product: Product) => {
    setCartCount((count) => count + 1)
    setNotice(`${product.name}을(를) 장바구니에 담았어요.`)
    window.setTimeout(() => setNotice(''), 2400)
  }

  const toggleFavorite = (id: number) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  return (
    <div className="site-shell">
      <div className="announcement">
        <span>산지에서 식탁까지, 가장 신선한 하루</span>
        <span className="announcement-extra">첫 구매 시 무료배송 · 40,000원 이상</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#home" aria-label="오늘의 밭 홈">
          <span className="brand-mark" aria-hidden="true">밭</span>
          <span className="brand-name">오늘의 밭<span>.</span></span>
        </a>
        <nav className="main-nav" aria-label="주요 메뉴">
          <a className="active" href="#products">제철마켓</a>
          <a href="#story">산지 이야기</a>
          <a href="#promise">우리의 약속</a>
        </nav>
        <div className="header-actions">
          <label className="search-box">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
            <input
              aria-label="상품 검색"
              placeholder="무엇을 찾으세요?"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <button className="cart-button" type="button" aria-label={`장바구니 ${cartCount}개`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
            <span>장바구니</span>
            <b>{cartCount}</b>
          </button>
        </div>
      </header>

      <section className="market-today" aria-labelledby="market-today-title">
        <div className="market-today-heading">
          <div className="eyebrow"><span className="eyebrow-dot" /> MARKET UPDATE</div>
          <h2 id="market-today-title">MarketToday</h2>
          <p>미국 주식 실시간 시세</p>
        </div>
        <div className="market-today-quotes">
          {(['AAPL', 'MSFT'] as StockSymbol[]).map((symbol) => {
            const quoteState = quotes[symbol]
            const companyName = symbol === 'AAPL' ? 'Apple' : 'Microsoft'

            return (
              <article className="market-quote" key={symbol} aria-label={`${companyName} (${symbol})`}>
                <div className="market-quote-company">
                  <strong>{symbol}</strong>
                  <span>{companyName}</span>
                </div>
                {quoteState.status === 'loading' ? (
                  <p className="market-quote-message" role="status">시세 불러오는 중…</p>
                ) : quoteState.status === 'error' ? (
                  <p className="market-quote-message market-quote-error" role="status">{quoteState.message}</p>
                ) : (
                  <div className="market-quote-price">
                    <strong>{formatUsd.format(quoteState.quote.c)}</strong>
                    <span className={quoteState.quote.d >= 0 ? 'market-positive' : 'market-negative'}>
                      {quoteState.quote.d >= 0 ? '+' : ''}{formatUsd.format(quoteState.quote.d)}
                      {' '}({quoteState.quote.dp >= 0 ? '+' : ''}{quoteState.quote.dp.toFixed(2)}%)
                    </span>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>

      <main id="home">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> FRESH FROM OUR FARM</div>
            <h1 id="hero-title">좋은 땅에서 온<br /><em>좋은 한 끼</em></h1>
            <p>제철의 맛을 가장 신선하게.<br />농부의 정성이 담긴 식재료를 오늘의 식탁으로 전해요.</p>
            <a className="hero-link" href="#products">이번 주 제철 상품 보기 <span aria-hidden="true">↗</span></a>
            <div className="hero-note">
              <span className="note-icon" aria-hidden="true">✳</span>
              <span><strong>새벽 수확 · 당일 발송</strong><small>산지의 신선함을 그대로 보내드려요</small></span>
            </div>
          </div>
          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1500&q=90"
              alt="갓 수확한 제철 채소와 과일"
            />
            <div className="hero-sticker"><span>FRESH</span><strong>매일 아침<br />산지에서</strong><i>✳</i></div>
            <div className="hero-caption"><span>이번 주의 산지</span><strong>예산 · 부산 · 강릉</strong></div>
          </div>
          <div className="hero-scribble" aria-hidden="true">good food, good day</div>
        </section>

        <section className="promise-strip" id="promise" aria-label="오늘의 밭 약속">
          <div><span className="promise-icon">01</span><span><strong>산지 직송</strong><small>중간 유통 없이 신선하게</small></span></div>
          <div><span className="promise-icon">02</span><span><strong>제철의 맛</strong><small>가장 맛있는 시기에 수확</small></span></div>
          <div><span className="promise-icon">03</span><span><strong>정직한 원산지</strong><small>농가와 산지를 투명하게</small></span></div>
          <span className="promise-side">FROM FARM TO TABLE</span>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> PICKED FOR YOU</div>
              <h2>이번 주 <em>시그니처</em></h2>
              <p>산지의 계절을 담아, 지금 가장 맛있는 네 가지</p>
            </div>
            <a className="all-products-link" href="#products">전체 상품 보기 <span aria-hidden="true">→</span></a>
          </div>
          <div className="product-toolbar">
            <div className="category-tabs" role="group" aria-label="상품 카테고리">
              {(['전체', '과일', '채소'] as Category[]).map((item) => (
                <button
                  key={item}
                  className={category === item ? 'selected' : ''}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <span className="product-count">SIGNATURE <b>{filteredProducts.length.toString().padStart(2, '0')}</b></span>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product, index) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image-wrap">
                    <img src={product.image} alt={product.name} loading="lazy" />
                    <span className={`product-tag tag-${index % 4}`}>{product.tag}</span>
                    <button
                      className={`favorite-button ${favorites.includes(product.id) ? 'is-favorite' : ''}`}
                      type="button"
                      aria-label={favorites.includes(product.id) ? `${product.name} 찜 취소` : `${product.name} 찜하기`}
                      aria-pressed={favorites.includes(product.id)}
                      onClick={() => toggleFavorite(product.id)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" /></svg>
                    </button>
                  </div>
                  <div className="product-info">
                    <div className="product-origin"><span aria-hidden="true">⌖</span> {product.origin} 산지 직송</div>
                    <h3>{product.name}</h3>
                    <p className="product-subtitle">{product.subtitle}</p>
                    <div className="product-bottom">
                      <div><strong>{formatPrice(product.price)}</strong><span>{product.unit}</span></div>
                      <button className="add-button" type="button" onClick={() => addToCart(product)} aria-label={`${product.name} 장바구니에 담기`}>+</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span aria-hidden="true">⌕</span>
              <strong>찾으시는 상품이 없어요</strong>
              <p>검색어를 바꾸거나 다른 카테고리를 선택해 주세요.</p>
              <button type="button" onClick={() => { setSearch(''); setCategory('전체') }}>전체 상품 보기</button>
            </div>
          )}
        </section>

        <section className="story-banner" id="story">
          <div className="story-image">
            <img src="https://images.unsplash.com/photo-1592982537447-6f2a6a0a5d18?auto=format&fit=crop&w=1100&q=85" alt="햇살을 받으며 자라는 신선한 채소" loading="lazy" />
          </div>
          <div className="story-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> OUR FARM STORY</div>
            <h2>땅의 시간을<br />기다리는 마음</h2>
            <p>예산의 과수원부터 부산의 토마토밭, 강릉의 너른 들까지. 좋은 먹거리를 위해 오늘도 땅을 돌보는 농부들의 이야기를 전합니다.</p>
            <a href="#products">산지 이야기 읽어보기 <span aria-hidden="true">↗</span></a>
          </div>
          <span className="story-stamp" aria-hidden="true">GROWN<br />WITH CARE</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home"><span className="brand-mark" aria-hidden="true">밭</span><span className="brand-name">오늘의 밭<span>.</span></span></a>
        <p>좋은 땅에서 온 좋은 한 끼. 오늘의 밭이 전해요.</p>
        <span>© 2026 오늘의 밭. FRESH EVERY DAY.</span>
      </footer>
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  )
}

export default App
