import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react'
import GalleryFilters from '../components/gallery/GalleryFilters'
import GalleryHero from '../components/gallery/GalleryHero'
import GalleryLightbox from '../components/gallery/GalleryLightbox'
import { layoutPhotos } from '../components/gallery/photoLayout'
import { blurOf } from '../data/galleryBlur'
import { photoRatios } from '../components/gallery/photoRatios'
import { useIsMobile } from '../hooks/useIsMobile'
import './Gallery.css'

/* ================================================================
   IMAGE DATA — real photos from /Gallery/
   Categories: flagship | workshops | celebrations | team
   ================================================================ */
const FILTERS = [
  { key: 'all', label: 'All Moments' },
  { key: 'moments', label: 'Moments' },
  { key: 'fun-moments', label: 'Fun Moments' },
  { key: 'elysium', label: 'Elysium' },
  { key: 'cc-summit', label: 'CC Summit' },
  { key: 'group-photo', label: 'Group Photo' },
  { key: 'reeti-riwaz', label: 'Reeti Riwaz' },
]
export const galleryPhotos = [
  { id: 1, src: '/Gallery/IMG-1.webp', cat: 'elysium', caption: 'Elysium Family', description: 'Elysium Day 2' },
  { id: 2, src: '/Gallery/IMG-2.webp', cat: 'reeti-riwaz', caption: 'Tradition Together', description: 'Reeti Riwaz 2025' },
  { id: 3, src: '/Gallery/IMG-3.webp', cat: 'fun-moments', caption: 'Making Memories', description: 'eepy  (* ´ ﹃｀*)ᶻ' },
  { id: 4, src: '/Gallery/IMG-4.webp', cat: 'group-photo', caption: 'Panel Perspectives', description: 'Confluence panel group photo' },
  { id: 5, src: '/Gallery/IMG-5.webp', cat: 'moments', caption: 'The Final Night', description: 'Last night desk of the tenure' },
  { id: 6, src: '/Gallery/IMG-6.webp', cat: 'elysium', caption: 'The Beginning', description: 'Elysium 1.0' },
  { id: 7, src: '/Gallery/IMG-7.webp', cat: 'cc-summit', caption: 'Summit Success', description: 'CC Summit of 2025' },
  { id: 8, src: '/Gallery/IMG-8.webp', cat: 'fun-moments', caption: 'Pure Joy', description: 'A burst of laughter shared between the team' },
  { id: 9, src: '/Gallery/IMG-9.webp', cat: 'elysium', caption: 'Night Vibes', description: 'The last night perm of Elysium 2.0' },
  { id: 10, src: '/Gallery/IMG-10.webp', cat: 'elysium', caption: 'Ideas in Motion', description: "Elysium's Confluence panel" },
  { id: 11, src: '/Gallery/IMG-11.webp', cat: 'fun-moments', caption: 'Picture Perfect', description: 'A quick pause for a picture-perfect frame' },
  { id: 12, src: '/Gallery/IMG-12.webp', cat: 'moments', caption: 'A Warm Farewell', description: "Confluence's panel send-off" },
  { id: 13, src: '/Gallery/IMG-13.webp', cat: 'moments', caption: 'Together We Learn', description: 'An Indulge participant' },
  { id: 14, src: '/Gallery/IMG-14.webp', cat: 'fun-moments', caption: 'Smiles All Around', description: 'A moment full of smiles from the team' },
  { id: 15, src: '/Gallery/IMG-15.webp', cat: 'elysium', caption: 'Her Verdict', description: 'Spirit of the event' },
  { id: 16, src: '/Gallery/IMG-16.webp', cat: 'fun-moments', caption: 'Beyond the Event', description: 'Sweet memories' },
  { id: 17, src: '/Gallery/IMG-17.webp', cat: 'moments', caption: 'Event Highlights', description: 'A memorable moment captured during Her Verdict' },
  { id: 18, src: '/Gallery/IMG-18.webp', cat: 'fun-moments', caption: 'Captured Moments', description: 'Light-hearted fun caught candidly on camera' },
  { id: 19, src: '/Gallery/IMG-19.webp', cat: 'moments', caption: 'Celebrating Together', description: 'Spirit of the participants' },
  { id: 20, src: '/Gallery/IMG-20.webp', cat: 'elysium', caption: 'Center Stage', description: "Elysium's flex drop" },
  { id: 21, src: '/Gallery/IMG-21.webp', cat: 'fun-moments', caption: 'Goofing Around', description: 'Bringing the spirit of the event to life, one interaction at a time' },
  { id: 22, src: '/Gallery/IMG-22.webp', cat: 'moments', caption: '(,,>﹏<,,)👉👈', description: 'Fun moments (uwu)' },
  { id: 23, src: '/Gallery/IMG-23.webp', cat: 'moments', caption: 'A Sweet Memory', description: 'A quiet, sweet moment worth holding onto' },
  { id: 24, src: '/Gallery/IMG-24.webp', cat: 'reeti-riwaz', caption: 'Glimpse of Tradition', description: 'Reeti Riwaz 2025 closing group photo' },
  { id: 25, src: '/Gallery/IMG-25.webp', cat: 'cc-summit', caption: 'Moments That Matter', description: 'CC Summit group photo' },
  { id: 26, src: '/Gallery/IMG-26.webp', cat: 'fun-moments', caption: 'Forever Together', description: 'A fun moment shared among close friends' },
  { id: 27, src: '/Gallery/IMG-27.webp', cat: 'cc-summit', caption: 'WIE at CC Summit', description: 'The WIE team representing at the CC Summit' },
  { id: 28, src: '/Gallery/IMG-28.webp', cat: 'cc-summit', caption: 'Through the Lens', description: 'The WIE team together at the CC Summit' },
  { id: 29, src: '/Gallery/IMG-29.webp', cat: 'cc-summit', caption: 'Friends Forever', description: 'A candid moment between friends at the summit' },
  { id: 30, src: '/Gallery/IMG-30.webp', cat: 'fun-moments', caption: 'Synphere Nights', description: 'Fun moments from the Synphere night' },
  { id: 31, src: '/Gallery/IMG-31.webp', cat: 'moments', caption: 'NWW Family', description: 'WIE group photo, Synphere Night' },
  { id: 32, src: '/Gallery/IMG-32.webp', cat: 'group-photo', caption: 'Shared Smiles', description: 'NWW group photo' },
  { id: 33, src: '/Gallery/IMG-33.webp', cat: 'group-photo', caption: 'Innovation Together', description: 'The team coming together over shared ideas' },
  { id: 34, src: '/Gallery/IMG-34.webp', cat: 'group-photo', caption: 'One More Memory', description: 'NWW' },
  { id: 35, src: '/Gallery/IMG-35.webp', cat: 'reeti-riwaz', caption: 'Snapshots of Joy', description: 'Joyful snapshots from Reeti Riwaz' },
  { id: 36, src: '/Gallery/IMG-36.webp', cat: 'reeti-riwaz', caption: 'A Sweet Memory', description: 'A warm memory from Reeti Riwaz' },
  { id: 37, src: '/Gallery/IMG-37.webp', cat: 'fun-moments', caption: 'Just WIE Things', description: 'Crown Conquest' },
  { id: 38, src: '/Gallery/IMG-38.webp', cat: 'moments', caption: 'The Last Desk for the Tenure', description: "Crown Conquest's desk" },
  { id: 39, src: '/Gallery/IMG-39.webp', cat: 'group-photo', caption: 'Memories of CoD', description: 'Circle of Destruction' },
  { id: 40, src: '/Gallery/IMG-40.webp', cat: 'fun-moments', caption: 'Unscripted', description: 'Celebrating the event beyond the stage' },
  { id: 41, src: '/Gallery/IMG-41.webp', cat: 'fun-moments', caption: 'Living the Moment', description: 'Soaking in a lighthearted moment with the team' },
  { id: 42, src: '/Gallery/IMG-42.webp', cat: 'fun-moments', caption: 'Some Nights Become Memories', description: 'A night that turned into a memory worth keeping' },
  { id: 43, src: '/Gallery/IMG-43.webp', cat: 'moments', caption: 'Committee Connect', description: 'CC meet' },
  { id: 44, src: '/Gallery/IMG-44.webp', cat: 'group-photo', caption: 'Group Photo', description: "Night perm for Promptopia✨" },
  { id: 45, src: '/Gallery/IMG-45.webp', cat: 'group-photo', caption: 'The WIE Family', description: "Promptopia's group photo" },
  { id: 46, src: '/Gallery/IMG-46.webp', cat: 'moments', caption: 'Together Always', description: 'A reminder of the bond shared by the team' },
  { id: 47, src: '/Gallery/IMG-47.webp', cat: 'fun-moments', caption: 'Candid Moments', description: "A candid frame that reflects the teamwork, friendship, and joy" },
  { id: 48, src: '/Gallery/IMG-48.webp', cat: 'group-photo', caption: 'Confluence Crew', description: "Confluence's group photo" },
  { id: 49, src: '/Gallery/IMG-49.webp', cat: 'moments', caption: 'Every Smile Counts', description: 'Every smile in this frame tells its own story' },
  { id: 50, src: '/Gallery/IMG-50.webp', cat: 'moments', caption: 'Creating Memories', description: 'A moment made while creating memories together' },
  { id: 51, src: '/Gallery/IMG-51.webp', cat: 'moments', caption: 'Executive Excellence', description: 'A snapshot celebrating the team\'s hard work' },
  { id: 52, src: '/Gallery/IMG-52.webp', cat: 'moments', caption: 'A Moment to Remember', description: "EC's group photo" },
  { id: 53, src: '/Gallery/IMG-53.webp', cat: 'elysium', caption: 'Voices That Matter', description: "Elysium's closing" },
  { id: 54, src: '/Gallery/IMG-54.webp', cat: 'group-photo', caption: 'Together Again', description: "Her Verdict group photo" },
  { id: 55, src: '/Gallery/IMG-55.webp', cat: 'elysium', caption: 'Opening the Dialogue', description: 'A moment from the start of the conversation' },
  { id: 56, src: '/Gallery/IMG-56.webp', cat: 'elysium', caption: 'The Journey Begins', description: 'Confluence opening ceremony' },
  { id: 57, src: '/Gallery/IMG-57.webp', cat: 'moments', caption: 'Golden Memories', description: "Elysium's opening ceremony" },
  { id: 58, src: '/Gallery/IMG-58.webp', cat: 'fun-moments', caption: 'Laugh Out Loud', description: 'A moment of shared laughter with the team' },
  { id: 59, src: '/Gallery/IMG-59.webp', cat: 'elysium', caption: 'Inspiring Voice', description: 'Moments that spark joy' },
  { id: 60, src: '/Gallery/IMG-60.webp', cat: 'elysium', caption: 'Honouring Excellence', description: "Felicitation at Confluence, Raghav Gaerg" },
  { id: 61, src: '/Gallery/IMG-61.webp', cat: 'elysium', caption: 'Picture This', description: "Confluence, Aishwarya's speech" },
  { id: 62, src: '/Gallery/IMG-62.webp', cat: 'moments', caption: 'Lighting Up the Night', description: 'A moment lit up by the evening\'s energy' },
  { id: 63, src: '/Gallery/IMG-63.webp', cat: 'moments', caption: 'The Journey Continues', description: "Elysium's night perm" },
  { id: 64, src: '/Gallery/IMG-64.webp', cat: 'moments', caption: 'One More Click', description: 'One more frame to add to the collection' },
  { id: 65, src: '/Gallery/IMG-65.webp', cat: 'moments', caption: 'Standing Tall', description: 'A moment of pride captured together' },
  { id: 66, src: '/Gallery/IMG-66.webp', cat: 'group-photo', caption: 'Good Times', description: 'Crown Conquest group photo' },
  { id: 67, src: '/Gallery/IMG-67.webp', cat: 'moments', caption: 'Captured Forever', description: 'A fun memory frozen in frame' },
  { id: 68, src: '/Gallery/IMG-68.webp', cat: 'fun-moments', caption: 'Endless Smiles', description: 'Smiles that lasted the whole evening' },
  { id: 69, src: '/Gallery/IMG-69.webp', cat: 'fun-moments', caption: 'Simply Unforgettable', description: 'Oneiros Night' },
  { id: 70, src: '/Gallery/IMG-70.webp', cat: 'moments', caption: 'A Happiness in Frame', description: 'A fun memory captured in the moment' },
  { id: 71, src: '/Gallery/IMG-71.webp', cat: 'moments', caption: 'Happiness in Frame', description: "EC Farewell Cake Cutting" },
  { id: 72, src: '/Gallery/IMG-72.webp', cat: 'fun-moments', caption: 'A Moment to Remember', description: "The Farewell" },
  { id: 73, src: '/Gallery/IMG-73.webp', cat: 'group-photo', caption: 'Late Night Memories', description: 'A Farewell group photo' },
  { id: 74, src: '/Gallery/IMG-74.webp', cat: 'moments', caption: 'One Team, One Journey', description: 'The newly appointed Executive Committee, ready to embark on a new journey together.' },
  { id: 75, src: '/Gallery/IMG-75.webp', cat: 'moments', caption: 'The Final Page, But Never the End of the Memories', description: 'Last day of the tenure' },
  { id: 76, src: '/Gallery/img-76.webp', cat: 'group-photo', caption: 'What Began With Introductions Ends With Unforgettable Memories', description: 'Last group photo of the tenure' },
  { id: 77, src: '/Gallery/img-77.webp', cat: 'reeti-riwaz', caption: 'A Glimpse of Tradition', description: 'Team photo of Reeti-Riwaz' },
  { id: 78, src: '/Gallery/IMG-78.webp', cat: 'moments', caption: 'Ideas in the Room', description: 'Brandit' },
  { id: 79, src: '/Gallery/IMG-79.webp', cat: 'moments', caption: 'Pitch Perfect', description: 'Brandit' },
  { id: 80, src: '/Gallery/IMG-80.webp', cat: 'fun-moments', caption: 'Cheers to Us', description: 'Brandit' },
  { id: 81, src: '/Gallery/IMG-81.webp', cat: 'group-photo', caption: 'The Brandit Family', description: 'Brandit' },
  { id: 82, src: '/Gallery/IMG-82.webp', cat: 'group-photo', caption: 'The Genesis Crew', description: 'Genesis' },
  { id: 83, src: '/Gallery/IMG-83.webp', cat: 'moments', caption: 'Genesis Begins', description: 'Genesis' },
  { id: 84, src: '/Gallery/IMG-84.webp', cat: 'moments', caption: 'A Full House', description: 'Genesis' },
  { id: 85, src: '/Gallery/IMG-85.webp', cat: 'moments', caption: 'Sharing Knowledge', description: 'Educational drive' },
  { id: 86, src: '/Gallery/IMG-86.webp', cat: 'moments', caption: 'Little Learners', description: 'Educational drive' },
  { id: 87, src: '/Gallery/IMG-87.webp', cat: 'moments', caption: 'Future Engineers', description: 'Educational drive' },
  { id: 88, src: '/Gallery/IMG-88.webp', cat: 'group-photo', caption: 'Purple Pride', description: 'Brandit' },
  { id: 89, src: '/Gallery/IMG-89.webp', cat: 'group-photo', caption: 'Merch Day Smiles', description: 'Merch distribution' },
  { id: 90, src: '/Gallery/IMG-90.webp', cat: 'group-photo', caption: 'Summit Family', description: 'CC Summit' },
  { id: 91, src: '/Gallery/IMG-91.webp', cat: 'fun-moments', caption: 'Golden Hour Gang', description: 'Techrace' },
  { id: 92, src: '/Gallery/IMG-92.webp', cat: 'group-photo', caption: 'Race Day Ready', description: 'Techrace' },
  { id: 93, src: '/Gallery/IMG-93.webp', cat: 'reeti-riwaz', caption: 'Dandiya Nights', description: 'Dandiya' },
  { id: 94, src: '/Gallery/IMG-94.webp', cat: 'reeti-riwaz', caption: 'Twirl Together', description: 'Dandiya' },
  { id: 95, src: '/Gallery/IMG-95.webp', cat: 'moments', caption: 'Lights IEEE Action', description: 'Flex drop' },
  { id: 96, src: '/Gallery/IMG-96.webp', cat: 'moments', caption: 'The Flex Drop', description: 'Flex drop' },
  { id: 97, src: '/Gallery/IMG-97.webp', cat: 'fun-moments', caption: 'Behind the Scenes', description: 'Bts n fun' },
  { id: 98, src: '/Gallery/IMG-98.webp', cat: 'fun-moments', caption: 'Midnight Memories', description: 'Bts n fun' },
  { id: 99, src: '/Gallery/IMG-99.webp', cat: 'cc-summit', caption: 'Andaaz-e-IEEE', description: 'CC Summit' },
  { id: 100, src: '/Gallery/IMG-100.webp', cat: 'cc-summit', caption: 'Spotlight Smiles', description: 'CC Summit' }
];


// Small copies for grids and the home marquee
export const thumbSrc = (src) => src.replace('/Gallery/', '/Gallery/thumbs/')

// Screen-sized copies for the full-screen viewer; the originals are several MB
export const viewSrc = (src) => src.replace('/Gallery/', '/Gallery/view/')

const ratioOf = (photo) => photoRatios[photo.id]

// A mix of events, group shots and candids for the wall behind the title
const WALL_IDS = [
  1, 8, 24, 7, 14, 32, 16, 5, 9, 58, 27, 21, 35, 44, 11,
  12, 30, 53, 2, 37, 26, 48, 18, 60, 39, 40, 15, 74, 69, 28,
]
const wallPhotos = WALL_IDS
  .map((id) => galleryPhotos.find((p) => p.id === id))
  .filter(Boolean)
  .map((p) => ({ id: p.id, src: thumbSrc(p.src), ratio: ratioOf(p) ?? 4 / 3 }))

// Shown two columns wide. Each needs a 1400px copy in /Gallery/thumbs/large/
const FEATURED_IDS = new Set([1, 9, 24, 28, 37, 44, 48, 57, 67, 73, 81, 82, 96])
const largeSrc = (src) => src.replace('/Gallery/', '/Gallery/thumbs/large/')

const onScreen = (box) => box.bottom > 0 && box.top < window.innerHeight
const GLIDE = { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }

function Gallery() {
  const isMobile = useIsMobile()
  const [activeFilter, setActiveFilter] = useState('all')
  const [lightboxIndex, setLightboxIndex] = useState(null) // index into visiblePhotos
  const cards = useRef(new Map()) // photo id -> card element
  const previousBoxes = useRef(null) // where the cards were before a filter change

  const gridRef = useRef(null)
  const [gridWidth, setGridWidth] = useState(() => document.documentElement.clientWidth * 0.88)
  const [loadedRatios, setLoadedRatios] = useState({}) // for photos missing from photoRatios

  const visiblePhotos = activeFilter === 'all'
    ? galleryPhotos
    : galleryPhotos.filter(p => p.cat === activeFilter)

  const { boxes, height: gridHeight } = useMemo(() => layoutPhotos(
    galleryPhotos
      .filter((p) => activeFilter === 'all' || p.cat === activeFilter)
      .map((p) => ({ id: p.id, ratio: ratioOf(p) ?? loadedRatios[p.id] ?? 4 / 3, featured: FEATURED_IDS.has(p.id) })),
    gridWidth
  ), [activeFilter, gridWidth, loadedRatios])

  useLayoutEffect(() => {
    const grid = gridRef.current
    const update = () => setGridWidth(grid.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(grid)
    return () => observer.disconnect()
  }, [])

  const setCard = useCallback((id, el) => {
    if (el) cards.current.set(id, el)
    else cards.current.delete(id)
  }, [])
  const getCard = useCallback((id) => cards.current.get(id), [])
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  /* ---- scroll-reveal ---- */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('show')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    cards.current.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [activeFilter]) // re-run when filter changes (new DOM)

  /* ---- filter change: photos glide from their old place to the new one ---- */
  useLayoutEffect(() => {
    const before = previousBoxes.current
    previousBoxes.current = null
    if (!before || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    cards.current.forEach((el, id) => {
      const from = before.get(id)
      if (!from) return
      const to = el.getBoundingClientRect()
      if (!onScreen(from) && !onScreen(to)) return
      el.classList.add('show')
      el.animate(
        onScreen(from)
          ? [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }]
          : [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }],
        GLIDE
      )
    })
  }, [activeFilter])

  const handleFilterChange = (key) => {
    if (key === activeFilter) return
    const boxes = new Map()
    cards.current.forEach((el, id) => boxes.set(id, el.getBoundingClientRect()))
    previousBoxes.current = boxes
    setActiveFilter(key)
  }

  return (
    <div className="gallery-page">

      {/* ── Hero ── */}
      <GalleryHero photos={isMobile ? wallPhotos.slice(0, 15) : wallPhotos} columns={isMobile ? 3 : 5} />


      {/* ── Filter bar ── */}
      <GalleryFilters categories={FILTERS} active={activeFilter} onChange={handleFilterChange} />

      {/* ── Masonry grid ── */}
      <main ref={gridRef} className="g-grid" id="gallery-grid" style={{ height: gridHeight }}>
        {visiblePhotos.map((p, i) => {
          const { wide, ...box } = boxes.get(p.id)
          return (
          <div
            key={p.id}
            ref={el => setCard(p.id, el)}
            className={`g-card${wide ? ' g-card--wide' : ''}`}
            style={{ ...box, backgroundImage: blurOf(p.src) }}
            onClick={() => setLightboxIndex(i)}
            role="button"
            tabIndex={0}
            aria-label={`Open ${p.caption}`}
            onKeyDown={(e) => { if (e.key === 'Enter') setLightboxIndex(i) }}
          >
            <img
              src={thumbSrc(p.src)}
              srcSet={wide ? `${thumbSrc(p.src)} 720w, ${largeSrc(p.src)} 1400w` : undefined}
              sizes={wide ? `${Math.round(box.width)}px` : undefined}
              loading="lazy"
              decoding="async"
              alt={p.caption}
              onLoad={ratioOf(p) ? undefined : (e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget
                setLoadedRatios((r) => (r[p.id] ? r : { ...r, [p.id]: naturalWidth / naturalHeight }))
              }}
            />
            <div className="g-card-overlay">
              <div className="g-card-caption">{p.caption}</div>
            </div>
          </div>
          )
        })}
      </main>

      {lightboxIndex !== null && (
        <GalleryLightbox
          photos={visiblePhotos}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={closeLightbox}
          getCard={getCard}
          thumbSrc={thumbSrc}
          viewSrc={viewSrc}
          ratioOf={ratioOf}
        />
      )}

    </div>
  )
}

export default Gallery