import { useEffect, useMemo, useState } from 'react'
import { fetchLocalFoodStores, type LocalFoodStore } from './api/mafra'
import pearImage from './assets/pear.png'
import mandarinImage from './assets/mandarin.png'
import './App.css'

type Category = '전체' | '과일' | '채소'

type LocalFoodState =
  | { status: 'loading' }
  | { status: 'success'; stores: LocalFoodStore[] }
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
  originalPrice?: number
}

type CartItem = {
  product: Product
  quantity: number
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
  {
    id: 5,
    name: '김천 샤인머스캣',
    subtitle: '아삭한 식감과 달콤한 머스캣 향',
    origin: '경북 김천',
    category: '과일',
    price: 18900,
    unit: '1kg · 2~3송이',
    image:
      'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=900&q=85',
    tag: '달콤한 제철',
  },
  {
    id: 6,
    name: '나주 신고 배',
    subtitle: '맑고 시원한 과즙, 아삭한 식감',
    origin: '전남 나주',
    category: '과일',
    price: 16900,
    unit: '3kg · 5~7입',
    image: pearImage,
    tag: '산지 직송',
  },
]

const seasonalFruit: Product = {
  id: 7,
  name: '제주 노지 감귤',
  subtitle: '달콤하고 부드러운 겨울 제철 감귤',
  origin: '제주 서귀포',
  category: '과일',
  price: 15000,
  unit: '2kg',
  image: mandarinImage,
  tag: '제철과일',
  originalPrice: 20000,
}

const formatPrice = (price: number) => `${price.toLocaleString('ko-KR')}원`

function App() {
  const [category, setCategory] = useState<Category>('전체')
  const [search, setSearch] = useState('')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [favorites, setFavorites] = useState<number[]>([])
  const [notice, setNotice] = useState('')
  const [localFood, setLocalFood] = useState<LocalFoodState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetchLocalFoodStores(controller.signal)
      .then((stores) => {
        setLocalFood({ status: 'success', stores })
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLocalFood({
            status: 'error',
            message: error instanceof Error
              ? error.message
              : '로컬푸드 직매장 정보를 불러오지 못했습니다.',
          })
        }
      })

    return () => controller.abort()
  }, [])

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const searchableProducts = query ? [...products, seasonalFruit] : products

    return searchableProducts.filter((product) => {
      const matchesCategory =
        query.length > 0 || category === '전체' || product.category === category
      const matchesSearch =
        !query ||
        `${product.name} ${product.origin} ${product.subtitle} ${product.category} ${product.tag}`
          .toLowerCase()
          .includes(query)
      return matchesCategory && matchesSearch
    })
  }, [category, search])

  const addToCart = (product: Product) => {
    setCartItems((items) => {
      const current = items.find((item) => item.product.id === product.id)
      if (current) {
        return items.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }
      return [...items, { product, quantity: 1 }]
    })
    setNotice(`${product.name}을(를) 장바구니에 담았어요.`)
    window.setTimeout(() => setNotice(''), 2400)
  }

  const changeCartQuantity = (productId: number, amount: number) => {
    setCartItems((items) =>
      items
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + amount }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  )
  const deliveryFee = cartTotal >= 40000 ? 0 : 4000
  const orderTotal = cartTotal + deliveryFee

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
          <button
            className="cart-button"
            type="button"
            aria-label={`장바구니 ${cartCount}개`}
            aria-expanded={cartOpen}
            onClick={() => setCartOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
            <span>장바구니</span>
            <b>{cartCount}</b>
          </button>
        </div>
      </header>

      {cartOpen && (
        <section className="cart-panel" role="dialog" aria-label="장바구니">
          <div className="cart-panel-heading">
            <h2>장바구니</h2>
            <button type="button" aria-label="장바구니 닫기" onClick={() => setCartOpen(false)}>×</button>
          </div>

          {cartItems.length === 0 ? (
            <p className="cart-empty">장바구니가 비어 있어요.</p>
          ) : (
            <>
              <div className="cart-items">
                {cartItems.map(({ product, quantity }) => (
                  <article className="cart-item" key={product.id}>
                    <img src={product.image} alt="" />
                    <div className="cart-item-info">
                      <strong>{product.name}</strong>
                      <span>{formatPrice(product.price)} · {product.unit}</span>
                      <div className="cart-quantity">
                        <button type="button" aria-label={`${product.name} 수량 줄이기`} onClick={() => changeCartQuantity(product.id, -1)}>−</button>
                        <b>{quantity}</b>
                        <button type="button" aria-label={`${product.name} 수량 늘리기`} onClick={() => changeCartQuantity(product.id, 1)}>+</button>
                      </div>
                    </div>
                    <strong>{formatPrice(product.price * quantity)}</strong>
                  </article>
                ))}
              </div>
              <div className="cart-total">
                <span>상품 금액</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>
              <div className="cart-delivery">
                <span>배달비</span>
                {deliveryFee === 0 ? (
                  <strong><s>{formatPrice(4000)}</s> 배달비 할인</strong>
                ) : (
                  <strong>{formatPrice(deliveryFee)}</strong>
                )}
              </div>
              <div className="cart-total cart-grand-total">
                <span>총 가격</span>
                <strong>{formatPrice(orderTotal)}</strong>
              </div>
            </>
          )}
        </section>
      )}

      <main id="home">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> FRESH FROM OUR FARM</div>
            <h1 id="hero-title">좋은 땅에서 온<br /><em>좋은 한 끼</em></h1>
            <p>제철의 맛을 가장 신선하게.<br />농부의 정성이 담긴 식재료를 오늘의 식탁으로 전해요.</p>
            <a className="hero-link" href="#seasonal-fruit">이번 주 제철 상품 보기 <span aria-hidden="true">↗</span></a>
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

        <section className="local-food-section" aria-labelledby="local-food-title">
          <div className="local-food-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> LOCAL FOOD</div>
              <h2 id="local-food-title">로컬푸드 직매장 현황</h2>
            </div>
            <p>공공데이터로 확인한 지역 직매장 정보를 보여드려요.</p>
          </div>

          {localFood.status === 'loading' ? (
            <p className="local-food-message" role="status">직매장 정보를 불러오는 중…</p>
          ) : localFood.status === 'error' ? (
            <p className="local-food-message local-food-error" role="alert">{localFood.message}</p>
          ) : (
            <div className="local-food-grid">
              {localFood.stores.map((store) => (
                <article className="local-food-card" key={`${store.rowNumber}-${store.name}`}>
                  <div className="local-food-card-top">
                    <span>{store.province} {store.district}</span>
                    <small>{store.registrationDate}</small>
                  </div>
                  <h3>{store.name}</h3>
                  <p>{store.roadAddress || store.address}</p>
                  {store.phone && <a href={`tel:${store.phone}`}>{store.phone}</a>}
                </article>
              ))}
            </div>
          )}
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
              <h2><em>지역 식품</em></h2>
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

        <section className="seasonal-fruit-section" id="seasonal-fruit" aria-labelledby="seasonal-fruit-title">
          <div className="seasonal-fruit-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> SEASONAL FRUIT</div>
            <h2 id="seasonal-fruit-title">제철과일 <em>귤</em></h2>
            <p>{seasonalFruit.subtitle}. {seasonalFruit.origin}에서 오늘 수확한 신선한 귤을 전해요.</p>
            <div className="seasonal-fruit-price">
              {seasonalFruit.originalPrice && (
                <s>{formatPrice(seasonalFruit.originalPrice)}</s>
              )}
              <strong>{formatPrice(seasonalFruit.price)}</strong>
              <span>{seasonalFruit.unit}</span>
              {seasonalFruit.originalPrice && (
                <small>{formatPrice(seasonalFruit.originalPrice - seasonalFruit.price)} 할인</small>
              )}
            </div>
            <button type="button" onClick={() => addToCart(seasonalFruit)}>
              장바구니 담기
            </button>
          </div>
          <div className="seasonal-fruit-image">
            <img src={seasonalFruit.image} alt={seasonalFruit.name} loading="lazy" />
            <span>{seasonalFruit.tag}</span>
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home"><span className="brand-mark" aria-hidden="true">밭</span><span className="brand-name">오늘의 밭<span>.</span></span></a>
        <p>좋은 땅에서 온 좋은 한 끼. 오늘의 밭이 전해요.</p>
        <span>© 2026 오늘의 밭. FRESH EVERY DAY.</span>
        <div className="footer-details">
          <span>데이터 출처: 농림축산식품부 공공데이터</span>
          <span>사업자명: 송연수</span>
          <span>운영시간: 평일 09:00~18:00</span>
          <span>주소: 대전광역시 대덕구 한남로 70 (오정동)</span>
        </div>
      </footer>
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  )
}

export default App
