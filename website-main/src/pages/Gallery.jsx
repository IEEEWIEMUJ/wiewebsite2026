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
  { key: 'reeti-riwaz', label: 'Traditions' },
]
// Shown in this order: old and new are shuffled together, with similar shots kept apart
export const galleryPhotos = [
  { id: 134, src: '/Gallery/IMG-134.webp', cat: 'group-photo', caption: 'All in Purple', description: 'The WIE team in their new colours' },
  { id: 53, src: '/Gallery/IMG-53.webp', cat: 'elysium', caption: "That's a Wrap", description: 'Elysium closing' },
  { id: 55, src: '/Gallery/IMG-55.webp', cat: 'elysium', caption: 'Checks and Cheer', description: 'A plaid-only row at the event' },
  { id: 108, src: '/Gallery/IMG-108.webp', cat: 'cc-summit', caption: 'Strike a Pose', description: 'CC Summit' },
  { id: 59, src: '/Gallery/IMG-59.webp', cat: 'elysium', caption: 'Strings and Stories', description: 'A live performance at Elysium' },
  { id: 34, src: '/Gallery/IMG-34.webp', cat: 'group-photo', caption: 'Good Company, Golden Walls', description: 'Networking Night with WIE' },
  { id: 79, src: '/Gallery/IMG-79.webp', cat: 'moments', caption: 'Pitch in Progress', description: 'Brandit 3.0' },
  { id: 25, src: '/Gallery/IMG-25.webp', cat: 'cc-summit', caption: 'Locha-e-Ulfat', description: 'CC Summit group photo on stage' },
  { id: 49, src: '/Gallery/IMG-49.webp', cat: 'moments', caption: 'Blazers and Peace Signs', description: 'Event-day ready' },
  { id: 143, src: '/Gallery/IMG-143.webp', cat: 'fun-moments', caption: 'That One Look', description: 'Genesis 6.0' },
  { id: 22, src: '/Gallery/IMG-22.webp', cat: 'moments', caption: 'Blame Them, Not Me', description: 'Everyone pointing, nobody guilty' },
  { id: 9, src: '/Gallery/IMG-9.webp', cat: 'elysium', caption: 'The Last Night Perm', description: 'The last night perm of Elysium 2.0' },
  { id: 129, src: '/Gallery/IMG-129.webp', cat: 'group-photo', caption: 'Sharp and Ready', description: 'Outside Academic Block 3' },
  { id: 70, src: '/Gallery/IMG-70.webp', cat: 'moments', caption: 'Four in the Fog', description: 'Friends on a misty night' },
  { id: 151, src: '/Gallery/IMG-151.webp', cat: 'group-photo', caption: 'Midnight Lineup', description: 'The whole crew, one last photo of the night' },
  { id: 111, src: '/Gallery/IMG-111.webp', cat: 'fun-moments', caption: 'Rooftop Regulars', description: 'Networking Night with WIE' },
  { id: 16, src: '/Gallery/IMG-16.webp', cat: 'fun-moments', caption: 'Holding the Room', description: 'Mid-event at Elysium 2.0' },
  { id: 30, src: '/Gallery/IMG-30.webp', cat: 'fun-moments', caption: 'Sarees and Swag', description: 'Synphere Night' },
  { id: 98, src: '/Gallery/IMG-98.webp', cat: 'fun-moments', caption: 'Neon Nights', description: 'Behind the scenes with the crew' },
  { id: 75, src: '/Gallery/IMG-75.webp', cat: 'moments', caption: 'They Passed the Torch to Us', description: 'Last day of the tenure, when our seniors handed their roles over to us' },
  { id: 37, src: '/Gallery/IMG-37.webp', cat: 'fun-moments', caption: 'Props to Us', description: 'Crown Conquest' },
  { id: 85, src: '/Gallery/IMG-85.webp', cat: 'moments', caption: 'Learning Side by Side', description: 'Educational drive' },
  { id: 2, src: '/Gallery/IMG-2.webp', cat: 'reeti-riwaz', caption: 'Rang, Roshni, Reeti Riwaz', description: 'Reeti Riwaz 2025' },
  { id: 107, src: '/Gallery/IMG-107.webp', cat: 'fun-moments', caption: 'Holding It All Together', description: 'Bts n fun' },
  { id: 31, src: '/Gallery/IMG-31.webp', cat: 'moments', caption: 'Synphere Night Family', description: 'WIE group photo, Synphere Night' },
  { id: 117, src: '/Gallery/IMG-117.webp', cat: 'fun-moments', caption: 'Pout Perfect', description: 'Genesis 6.0' },
  { id: 43, src: '/Gallery/IMG-43.webp', cat: 'moments', caption: 'The Great Lawn Meeting', description: 'CC meet' },
  { id: 140, src: '/Gallery/IMG-140.webp', cat: 'reeti-riwaz', caption: 'Dressed for the Occasion', description: 'Reeti Riwaz' },
  { id: 40, src: '/Gallery/IMG-40.webp', cat: 'fun-moments', caption: 'After-Hours Assembly', description: 'The team outside the campus gates' },
  { id: 63, src: '/Gallery/IMG-63.webp', cat: 'moments', caption: 'Full House, No Sleep', description: 'Elysium night perm' },
  { id: 114, src: '/Gallery/IMG-114.webp', cat: 'fun-moments', caption: 'Taking It Easy', description: 'A well-earned break' },
  { id: 28, src: '/Gallery/IMG-28.webp', cat: 'cc-summit', caption: 'WIE Shows Up', description: 'The WIE team together at the CC Summit' },
  { id: 36, src: '/Gallery/IMG-36.webp', cat: 'reeti-riwaz', caption: 'Bathed in Pink', description: 'Reeti Riwaz' },
  { id: 97, src: '/Gallery/IMG-97.webp', cat: 'fun-moments', caption: 'Pizza Fixes Everything', description: 'A food break with the team' },
  { id: 38, src: '/Gallery/IMG-38.webp', cat: 'moments', caption: 'Holding Down the Desk', description: 'Crown Conquest desk, the last of the tenure' },
  { id: 56, src: '/Gallery/IMG-56.webp', cat: 'elysium', caption: 'Meet the Panel', description: 'Confluence opening ceremony' },
  { id: 118, src: '/Gallery/IMG-118.webp', cat: 'fun-moments', caption: 'Back of the Bus Energy', description: 'On the road with the team' },
  { id: 95, src: '/Gallery/IMG-95.webp', cat: 'moments', caption: 'Circle of Light', description: 'A live set at the flex drop' },
  { id: 18, src: '/Gallery/IMG-18.webp', cat: 'fun-moments', caption: 'Lanyards and Laughter', description: 'A break between event duties' },
  { id: 41, src: '/Gallery/IMG-41.webp', cat: 'fun-moments', caption: 'Under One Streetlight', description: 'A late-night walk with the team' },
  { id: 125, src: '/Gallery/IMG-125.webp', cat: 'moments', caption: 'Selfie in Progress', description: 'Genesis 6.0' },
  { id: 92, src: '/Gallery/IMG-92.webp', cat: 'group-photo', caption: 'The Tech Race Crew', description: 'Tech Race group photo' },
  { id: 76, src: '/Gallery/img-76.webp', cat: 'group-photo', caption: 'From Strangers to Family', description: 'Last group photo of the tenure' },
  { id: 65, src: '/Gallery/IMG-65.webp', cat: 'moments', caption: 'Arm in Arm', description: 'A line-up of good friends' },
  { id: 102, src: '/Gallery/IMG-102.webp', cat: 'fun-moments', caption: 'Men in WIE', description: 'Chalk, a navy tee and a lot of heart' },
  { id: 58, src: '/Gallery/IMG-58.webp', cat: 'fun-moments', caption: 'Glowing with IEEE', description: 'Gathered around the IEEE lights' },
  { id: 24, src: '/Gallery/IMG-24.webp', cat: 'reeti-riwaz', caption: 'The Grand Finale', description: 'Reeti Riwaz 2025 closing group photo' },
  { id: 147, src: '/Gallery/IMG-147.webp', cat: 'group-photo', caption: 'The Night Goes On', description: 'A late evening with the whole team' },
  { id: 54, src: '/Gallery/IMG-54.webp', cat: 'group-photo', caption: 'The Verdict Is In', description: 'Her Verdict group photo' },
  { id: 150, src: '/Gallery/IMG-150.webp', cat: 'fun-moments', caption: 'All Hail the Chair', description: 'The real star of the night' },
  { id: 116, src: '/Gallery/IMG-116.webp', cat: 'cc-summit', caption: 'Centre Stage', description: 'Andaaz-e-IEEE, CC Summit' },
  { id: 11, src: '/Gallery/IMG-11.webp', cat: 'fun-moments', caption: 'Three Smiles in the Dark', description: 'A quick photo between duties' },
  { id: 103, src: '/Gallery/IMG-103.webp', cat: 'group-photo', caption: 'Empowering Minds', description: 'Outreach event with a local school' },
  { id: 62, src: '/Gallery/IMG-62.webp', cat: 'moments', caption: 'WIE in Lights', description: 'Showing off the letters' },
  { id: 12, src: '/Gallery/IMG-12.webp', cat: 'moments', caption: 'Until Next Time', description: 'Seeing off the Confluence panel' },
  { id: 138, src: '/Gallery/IMG-138.webp', cat: 'moments', caption: 'Three, Two, Blur', description: 'Caught mid-moment' },
  { id: 50, src: '/Gallery/IMG-50.webp', cat: 'moments', caption: 'Blue Skies, Big Ideas', description: 'A photo on the terrace' },
  { id: 7, src: '/Gallery/IMG-7.webp', cat: 'cc-summit', caption: "Summit '25, Centre Stage", description: 'CC Summit 2025' },
  { id: 100, src: '/Gallery/IMG-100.webp', cat: 'cc-summit', caption: 'Stealing the Spotlight', description: 'CC Summit' },
  { id: 69, src: '/Gallery/IMG-69.webp', cat: 'fun-moments', caption: 'Oneiros After Dark', description: 'Oneiros Night' },
  { id: 127, src: '/Gallery/IMG-127.webp', cat: 'cc-summit', caption: 'The Summit Squad', description: 'CC Summit' },
  { id: 145, src: '/Gallery/IMG-145.webp', cat: 'moments', caption: 'Flowers After the Applause', description: 'Outside the Sharada Pai Auditorium' },
  { id: 21, src: '/Gallery/IMG-21.webp', cat: 'fun-moments', caption: 'Our Lips Are Sealed', description: 'Keeping secrets at the night desk' },
  { id: 29, src: '/Gallery/IMG-29.webp', cat: 'cc-summit', caption: 'Kurtas and Camaraderie', description: 'Friends at the CC Summit' },
  { id: 142, src: '/Gallery/IMG-142.webp', cat: 'group-photo', caption: 'Purple Suits Us', description: 'A quick group photo in team purple' },
  { id: 66, src: '/Gallery/IMG-66.webp', cat: 'group-photo', caption: 'Crown Conquest Crew', description: 'Crown Conquest group photo' },
  { id: 67, src: '/Gallery/IMG-67.webp', cat: 'moments', caption: 'Evening Well Spent', description: 'The team, dressed up and out together' },
  { id: 113, src: '/Gallery/IMG-113.webp', cat: 'cc-summit', caption: 'Quiz Champion', description: 'Prize time at the CC Summit' },
  { id: 144, src: '/Gallery/IMG-144.webp', cat: 'cc-summit', caption: 'Under the Dome', description: 'CC Summit' },
  { id: 4, src: '/Gallery/IMG-4.webp', cat: 'group-photo', caption: 'The Confluence Panel', description: 'Confluence panel group photo' },
  { id: 33, src: '/Gallery/IMG-33.webp', cat: 'group-photo', caption: 'Formals After Dark', description: 'A team photo under the trees' },
  { id: 120, src: '/Gallery/IMG-120.webp', cat: 'fun-moments', caption: 'Hearts and High Seats', description: 'Bts n fun' },
  { id: 60, src: '/Gallery/IMG-60.webp', cat: 'elysium', caption: 'An Honour on Stage', description: 'Felicitating Raghav Garg at Confluence' },
  { id: 71, src: '/Gallery/IMG-71.webp', cat: 'moments', caption: 'The Sweetest Goodbye', description: 'EC farewell cake cutting' },
  { id: 123, src: '/Gallery/IMG-123.webp', cat: 'moments', caption: 'Sealed with a Smile', description: 'Envelopes ready, suits on' },
  { id: 87, src: '/Gallery/IMG-87.webp', cat: 'moments', caption: 'Curious Minds at Work', description: 'Educational drive' },
  { id: 5, src: '/Gallery/IMG-5.webp', cat: 'moments', caption: 'One Last Desk Night', description: 'Last night desk of the tenure' },
  { id: 152, src: '/Gallery/IMG-152.webp', cat: 'moments', caption: 'Night Walk Crew', description: 'Hoodies on, spirits high' },
  { id: 80, src: '/Gallery/IMG-80.webp', cat: 'fun-moments', caption: 'The Brandit Bunch', description: 'Brandit 3.0' },
  { id: 141, src: '/Gallery/IMG-141.webp', cat: 'fun-moments', caption: 'Dora Says Hi', description: 'Bts n fun' },
  { id: 64, src: '/Gallery/IMG-64.webp', cat: 'moments', caption: 'Thumbs Up, Spirits Up', description: 'One more for the collection' },
  { id: 26, src: '/Gallery/IMG-26.webp', cat: 'fun-moments', caption: 'Climbing the Ladder', description: 'Kurtas, shades and good balance' },
  { id: 133, src: '/Gallery/IMG-133.webp', cat: 'fun-moments', caption: 'Flash On', description: 'A late-night snap from August 2026' },
  { id: 47, src: '/Gallery/IMG-47.webp', cat: 'fun-moments', caption: 'Midnight Snack Meeting', description: 'Food, friends and a red bench' },
  { id: 110, src: '/Gallery/IMG-110.webp', cat: 'group-photo', caption: 'Suited for Genesis', description: 'Genesis 6.0' },
  { id: 46, src: '/Gallery/IMG-46.webp', cat: 'moments', caption: 'Elysium 2.0 Is Here', description: 'The banner goes up on campus' },
  { id: 32, src: '/Gallery/IMG-32.webp', cat: 'group-photo', caption: 'Terrace Takeover', description: 'Networking Night with WIE' },
  { id: 104, src: '/Gallery/IMG-104.webp', cat: 'cc-summit', caption: 'The Kurta Club', description: 'CC Summit' },
  { id: 135, src: '/Gallery/IMG-135.webp', cat: 'fun-moments', caption: 'Lights Out, Spotlight On', description: 'Bts n fun' },
  { id: 48, src: '/Gallery/IMG-48.webp', cat: 'group-photo', caption: 'Confluence, Complete', description: 'Confluence group photo' },
  { id: 27, src: '/Gallery/IMG-27.webp', cat: 'cc-summit', caption: 'Colours at Dusk', description: 'The WIE team at the CC Summit' },
  { id: 99, src: '/Gallery/IMG-99.webp', cat: 'cc-summit', caption: 'Andaaz-e-IEEE', description: 'CC Summit group photo on stage' },
  { id: 121, src: '/Gallery/IMG-121.webp', cat: 'moments', caption: 'Under the Genesis Lights', description: 'Genesis 6.0' },
  { id: 74, src: '/Gallery/IMG-74.webp', cat: 'moments', caption: 'Meet the New EC', description: 'The newly appointed Executive Committee, ready for the journey ahead' },
  { id: 115, src: '/Gallery/IMG-115.webp', cat: 'group-photo', caption: 'Signed, WIE', description: 'Outside Academic Block 3' },
  { id: 1, src: '/Gallery/IMG-1.webp', cat: 'elysium', caption: 'Day Two, Full Energy', description: 'Elysium Day 2' },
  { id: 6, src: '/Gallery/IMG-6.webp', cat: 'elysium', caption: 'Where Elysium Began', description: 'Elysium 1.0' },
  { id: 91, src: '/Gallery/IMG-91.webp', cat: 'fun-moments', caption: 'Golden Hour Trio', description: 'Tech Race' },
  { id: 132, src: '/Gallery/IMG-132.webp', cat: 'cc-summit', caption: 'Two Thumbs Up', description: 'CC Summit' },
  { id: 14, src: '/Gallery/IMG-14.webp', cat: 'fun-moments', caption: 'Seats Saved, Smiles Ready', description: 'Waiting for the show to begin' },
  { id: 68, src: '/Gallery/IMG-68.webp', cat: 'fun-moments', caption: 'Beneath the Bunting', description: 'Colourful flags and cheerful faces' },
  { id: 83, src: '/Gallery/IMG-83.webp', cat: 'moments', caption: 'Genesis, All Together', description: 'Genesis 6.0' },
  { id: 51, src: '/Gallery/IMG-51.webp', cat: 'moments', caption: 'Dressed for the Day', description: "Celebrating the team's hard work" },
  { id: 112, src: '/Gallery/IMG-112.webp', cat: 'reeti-riwaz', caption: 'Settled In for the Show', description: 'Reeti Riwaz' },
  { id: 8, src: '/Gallery/IMG-8.webp', cat: 'fun-moments', caption: 'Arms Crossed, Smiles On', description: 'An evening on the lawns' },
  { id: 23, src: '/Gallery/IMG-23.webp', cat: 'moments', caption: 'Side by Side', description: 'A quiet evening walk on campus' },
  { id: 109, src: '/Gallery/IMG-109.webp', cat: 'moments', caption: 'Lights Low, Spirits High', description: 'A team selfie in purple' },
  { id: 19, src: '/Gallery/IMG-19.webp', cat: 'moments', caption: 'A Room Full of Opinions', description: 'Participants at Elysium 2.0' },
  { id: 57, src: '/Gallery/IMG-57.webp', cat: 'moments', caption: 'Lighting the Lamp', description: 'Elysium opening ceremony' },
  { id: 146, src: '/Gallery/IMG-146.webp', cat: 'moments', caption: 'Lost in Thought', description: 'One pondering, one posing' },
  { id: 52, src: '/Gallery/IMG-52.webp', cat: 'moments', caption: 'The EC in One Frame', description: 'EC group photo' },
  { id: 35, src: '/Gallery/IMG-35.webp', cat: 'reeti-riwaz', caption: 'Heritage in the Background', description: 'Reeti Riwaz' },
  { id: 148, src: '/Gallery/IMG-148.webp', cat: 'group-photo', caption: 'One Frame, Six Moods', description: 'Genesis 6.0' },
  { id: 106, src: '/Gallery/IMG-106.webp', cat: 'group-photo', caption: 'Networking Night', description: 'A room full of WIE signs at Networking Night' },
  { id: 77, src: '/Gallery/img-77.webp', cat: 'reeti-riwaz', caption: 'Team Reeti Riwaz', description: 'Reeti Riwaz team photo' },
  { id: 72, src: '/Gallery/IMG-72.webp', cat: 'fun-moments', caption: 'All Smiles, No Tears', description: 'The Farewell' },
  { id: 89, src: '/Gallery/IMG-89.webp', cat: 'group-photo', caption: 'Fresh Merch, Big Smiles', description: 'Merch distribution day' },
  { id: 122, src: '/Gallery/IMG-122.webp', cat: 'cc-summit', caption: 'Golden Hour, Festive Hues', description: 'CC Summit' },
  { id: 42, src: '/Gallery/IMG-42.webp', cat: 'fun-moments', caption: 'The Night Is Young', description: 'Everyone in for one more photo' },
  { id: 81, src: '/Gallery/IMG-81.webp', cat: 'group-photo', caption: 'Built by WIE', description: 'Brandit 3.0 group photo' },
  { id: 39, src: '/Gallery/IMG-39.webp', cat: 'group-photo', caption: 'Welcome to the Circle', description: 'The Circle of Deception, presented by WIE' },
  { id: 137, src: '/Gallery/IMG-137.webp', cat: 'group-photo', caption: 'Attitude Included', description: 'Genesis 6.0' },
  { id: 149, src: '/Gallery/IMG-149.webp', cat: 'group-photo', caption: 'Pats on the Head', description: 'A late-night team photo that did not stay serious' },
  { id: 130, src: '/Gallery/IMG-130.webp', cat: 'reeti-riwaz', caption: 'Best Seats in the House', description: 'Reeti Riwaz' },
  { id: 20, src: '/Gallery/IMG-20.webp', cat: 'elysium', caption: 'Elysium Lights Up', description: 'Elysium 2.0 flex drop' },
  { id: 17, src: '/Gallery/IMG-17.webp', cat: 'moments', caption: 'Objection, Your Honour!', description: 'Her Verdict, Elysium 2.0' },
  { id: 101, src: '/Gallery/IMG-101.webp', cat: 'cc-summit', caption: 'IEEE in Full Force', description: 'IEEE Spotlight at the CC Summit' },
  { id: 45, src: '/Gallery/IMG-45.webp', cat: 'group-photo', caption: 'Team Promptopia', description: 'Promptopia group photo' },
  { id: 90, src: '/Gallery/IMG-90.webp', cat: 'group-photo', caption: 'Summit on the Steps', description: 'CC Summit' },
  { id: 3, src: '/Gallery/IMG-3.webp', cat: 'fun-moments', caption: 'Five More Minutes', description: 'Even the best teams need a nap' },
  { id: 124, src: '/Gallery/IMG-124.webp', cat: 'group-photo', caption: 'Up on the Terrace', description: 'Networking Night with WIE' },
  { id: 126, src: '/Gallery/IMG-126.webp', cat: 'moments', caption: 'Soft Focus', description: 'A dreamy, blurry kind of evening' },
  { id: 73, src: '/Gallery/IMG-73.webp', cat: 'group-photo', caption: 'Farewell, Not Goodbye', description: 'Farewell group photo' },
  { id: 128, src: '/Gallery/IMG-128.webp', cat: 'fun-moments', caption: 'Webcam Check', description: 'Three faces and one water bottle' },
  { id: 13, src: '/Gallery/IMG-13.webp', cat: 'moments', caption: 'Locked In', description: 'An Indulge participant at work' },
  { id: 105, src: '/Gallery/IMG-105.webp', cat: 'moments', caption: 'Power Poses', description: 'Genesis 6.0' },
  { id: 136, src: '/Gallery/IMG-136.webp', cat: 'cc-summit', caption: 'Stage Presence', description: 'Andaaz-e-IEEE, CC Summit' },
  { id: 15, src: '/Gallery/IMG-15.webp', cat: 'elysium', caption: 'Court Is in Session', description: 'Her Verdict, Elysium 2.0' },
  { id: 10, src: '/Gallery/IMG-10.webp', cat: 'elysium', caption: 'Lost in the Conversation', description: 'In the audience at Confluence' },
  { id: 119, src: '/Gallery/IMG-119.webp', cat: 'reeti-riwaz', caption: 'Colours of Tradition', description: 'Reeti Riwaz' },
  { id: 139, src: '/Gallery/IMG-139.webp', cat: 'cc-summit', caption: 'Grace and Smiles', description: 'CC Summit' },
  { id: 44, src: '/Gallery/IMG-44.webp', cat: 'group-photo', caption: 'Powered by Pizza', description: 'Night perm for Promptopia' },
  { id: 131, src: '/Gallery/IMG-131.webp', cat: 'moments', caption: 'Leading Ladies', description: 'Genesis 6.0' },
];


// Small copies for grids and the home marquee
export const thumbSrc = (src) => src.replace('/Gallery/', '/Gallery/thumbs/')

// Up to 480px wide: enough for phones and for the wall behind the title
export const thumbSet = (src) => `${src.replace('/Gallery/', '/Gallery/thumbs/small/')} 480w, ${thumbSrc(src)} 720w`

// Screen-sized copies for the full-screen viewer; the originals are several MB
export const viewSrc = (src) => src.replace('/Gallery/', '/Gallery/view/')

const ratioOf = (photo) => photoRatios[photo.id]

// A mix of events, group shots and candids for the wall behind the title
const WALL_IDS = [
  101, 24, 134, 104, 97, 110, 108, 149, 1, 106, 119, 28, 117, 103, 73,
  144, 83, 147, 48, 124, 57, 122, 91, 140, 100, 121, 8, 142, 92, 107,
]
const wallPhotos = WALL_IDS
  .map((id) => galleryPhotos.find((p) => p.id === id))
  .filter(Boolean)
  .map((p) => ({ id: p.id, src: thumbSrc(p.src), srcSet: thumbSet(p.src), ratio: ratioOf(p) ?? 4 / 3 }))

// Shown two columns wide. Each needs a copy up to 1400px wide in /Gallery/thumbs/large/
const FEATURED_IDS = new Set([1, 9, 24, 28, 37, 44, 48, 57, 67, 73, 81, 101, 103, 106, 110, 119, 127, 134])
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
              srcSet={wide ? `${thumbSet(p.src)}, ${largeSrc(p.src)} 1400w` : thumbSet(p.src)}
              sizes={`${Math.round(box.width)}px`}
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