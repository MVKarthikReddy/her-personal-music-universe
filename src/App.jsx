import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Home, Compass, Library, Heart, Headphones, Search, Plus, Play, Pause,
  SkipBack, SkipForward, Shuffle, Repeat, Volume2, VolumeX, MoreHorizontal,
  Music2, Upload, X, Clock3, ListMusic, Disc3, Sparkles, Settings,
  ChevronDown, ChevronRight, Check, Trash2, Music, Moon, Sun, AudioWaveform,
  PanelLeftClose, PanelLeftOpen
} from 'lucide-react'

const moods = [
  { name: 'Romantic', emoji: '♡', color: 'rose', note: 'For the butterflies' },
  { name: 'Dreamy', emoji: '☾', color: 'lilac', note: 'Drift somewhere lovely' },
  { name: 'Happy', emoji: '☀', color: 'peach', note: 'A little extra sunshine' },
  { name: 'Calm', emoji: '☁', color: 'blue', note: 'Take it slow' },
  { name: 'Energetic', emoji: '✦', color: 'gold', note: 'Your main-character moment' },
]
const demoAlbums = [
  { title: 'Golden Hour', artist: 'A little sunshine', color: 'album-gold', symbol: '☀', mood: 'Happy' },
  { title: 'Moonlight Notes', artist: 'After-hours collection', color: 'album-moon', symbol: '☾', mood: 'Dreamy' },
  { title: 'Softly, Always', artist: 'The gentle playlist', color: 'album-rose', symbol: '♡', mood: 'Romantic' },
  { title: 'Slow Sundays', artist: 'A quieter kind of day', color: 'album-blue', symbol: '☁', mood: 'Calm' },
  { title: 'Little Sparks', artist: 'Feel-good favourites', color: 'album-violet', symbol: '✦', mood: 'Energetic' },
]
const demoSongs = [
  { id: 'demo-1', title: 'A Little Sunshine', artist: 'HER. Radio', album: 'Golden Hour', duration: 194, color: 'album-gold' },
  { id: 'demo-2', title: 'Somewhere in the Stars', artist: 'HER. Radio', album: 'Moonlight Notes', duration: 218, color: 'album-moon' },
  { id: 'demo-3', title: 'Softly, Always', artist: 'HER. Radio', album: 'Softly, Always', duration: 205, color: 'album-rose' },
  { id: 'demo-4', title: 'Sunday Kind of Love', artist: 'HER. Radio', album: 'Slow Sundays', duration: 231, color: 'album-blue' },
  { id: 'demo-5', title: 'A Spark in the Dark', artist: 'HER. Radio', album: 'Little Sparks', duration: 183, color: 'album-violet' },
]

const readStored = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const saveStored = (key, value) => localStorage.setItem(key, JSON.stringify(value))
const formatTime = (seconds = 0) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

function Cover({ color = 'album-violet', symbol = '✦', small = false }) {
  return <div className={`cover-art ${color} ${small ? 'cover-small' : ''}`}><span className="cover-orbit orbit-one" /><span className="cover-orbit orbit-two" /><b>{symbol}</b><i>HER.</i></div>
}

function App() {
  const [page, setPage] = useState('home')
  const [songs, setSongs] = useState([])
  const [favorites, setFavorites] = useState(() => readStored('her-favorites', []))
  const [playlists, setPlaylists] = useState(() => readStored('her-playlists', [
    { id: 'p-romantic', name: 'A little romance', songIds: [] },
    { id: 'p-night', name: 'After hours', songIds: [] },
  ]))
  const [activeSong, setActiveSong] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedMood, setSelectedMood] = useState('Romantic')
  const [theme, setTheme] = useState(() => localStorage.getItem('her-theme') || 'light')
  const [showCreate, setShowCreate] = useState(false)
  const [showQueue, setShowQueue] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [notice, setNotice] = useState('')
  const [playlistName, setPlaylistName] = useState('')
  const [selectedPlaylist, setSelectedPlaylist] = useState(null)
  const [personalNote, setPersonalNote] = useState(() => localStorage.getItem('her-note') || 'Some songs just feel like a warm hug. I hope you find a few of those here. ♡')
  const audioRef = useRef(null)
  const fileInputRef = useRef(null)

  useEffect(() => saveStored('her-favorites', favorites), [favorites])
  useEffect(() => saveStored('her-playlists', playlists), [playlists])
  useEffect(() => { localStorage.setItem('her-theme', theme); document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { localStorage.setItem('her-note', personalNote) }, [personalNote])

  const allSongs = useMemo(() => [...songs, ...demoSongs], [songs])
  const filteredSongs = useMemo(() => {
    const q = query.toLowerCase().trim()
    return allSongs.filter(s => `${s.title} ${s.artist} ${s.album}`.toLowerCase().includes(q))
  }, [allSongs, query])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !activeSong) return
    if (activeSong.fileUrl) {
      audio.src = activeSong.fileUrl
      audio.volume = muted ? 0 : volume
      if (playing) audio.play().catch(() => { setPlaying(false); setNotice('Your browser could not play this audio file.') })
    } else {
      audio.removeAttribute('src')
      setPlaying(false)
    }
  }, [activeSong, playing, volume, muted])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const update = () => { setCurrentTime(audio.currentTime || 0); setDuration(audio.duration || 0) }
    const ended = () => {
      if (repeat) { audio.currentTime = 0; audio.play() }
      else playNext()
    }
    audio.addEventListener('timeupdate', update)
    audio.addEventListener('loadedmetadata', update)
    audio.addEventListener('ended', ended)
    return () => { audio.removeEventListener('timeupdate', update); audio.removeEventListener('loadedmetadata', update); audio.removeEventListener('ended', ended) }
  })

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3200)
    return () => clearTimeout(timer)
  }, [notice])

  function importFiles(event) {
    const incoming = [...event.target.files].filter(file => file.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name))
    const added = incoming.map((file, index) => {
      const clean = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ')
      const parts = clean.split(' - ')
      return {
        id: `local-${Date.now()}-${index}-${Math.random().toString(16).slice(2)}`,
        title: parts.length > 1 ? parts.slice(1).join(' - ') : clean,
        artist: parts.length > 1 ? parts[0] : 'Your library',
        album: 'Imported music',
        duration: 0,
        color: ['album-violet','album-rose','album-blue','album-gold'][index % 4],
        fileUrl: URL.createObjectURL(file),
        fileName: file.name,
      }
    })
    setSongs(old => [...old, ...added])
    if (added.length) setNotice(`${added.length} song${added.length > 1 ? 's' : ''} added to your library.`)
    event.target.value = ''
  }

  function playSong(song) {
    if (!song.fileUrl) {
      setActiveSong(song)
      setPlaying(false)
      setNotice('This is a sample track card. Import an MP3 to listen to real audio.')
      return
    }
    setActiveSong(song)
    setPlaying(true)
    setCurrentTime(0)
  }
  function playNext() {
    const pool = songs.length ? songs : allSongs
    if (!pool.length) return
    const currentIndex = pool.findIndex(s => s.id === activeSong?.id)
    const nextIndex = shuffle ? Math.floor(Math.random() * pool.length) : (currentIndex + 1) % pool.length
    playSong(pool[nextIndex])
  }
  function playPrevious() {
    if (currentTime > 3 && audioRef.current) { audioRef.current.currentTime = 0; return }
    const pool = songs.length ? songs : allSongs
    const currentIndex = pool.findIndex(s => s.id === activeSong?.id)
    playSong(pool[(currentIndex - 1 + pool.length) % pool.length])
  }
  function toggleFavorite(song) {
    setFavorites(old => old.includes(song.id) ? old.filter(id => id !== song.id) : [...old, song.id])
  }
  function createPlaylist() {
    const name = playlistName.trim()
    if (!name) return
    const playlist = { id: `p-${Date.now()}`, name, songIds: [] }
    setPlaylists(old => [...old, playlist])
    setPlaylistName('')
    setShowCreate(false)
    setSelectedPlaylist(playlist.id)
    setPage('library')
  }
  function addToPlaylist(playlistId, songId) {
    setPlaylists(old => old.map(p => p.id === playlistId && !p.songIds.includes(songId) ? { ...p, songIds: [...p.songIds, songId] } : p))
    setNotice('Added to your playlist ♡')
  }
  function removePlaylist(id) { setPlaylists(old => old.filter(p => p.id !== id)); setSelectedPlaylist(null) }
  function seek(value) { if (audioRef.current && duration) audioRef.current.currentTime = Number(value) }
  const favoriteSongs = allSongs.filter(s => favorites.includes(s.id))

  return <div className={`app ${theme}`}>
    <audio ref={audioRef} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <button className="wordmark" onClick={() => { setPage('home'); setSelectedPlaylist(null) }}><span className="wordmark-icon">h.</span>{!collapsed && <span>HER<span className="wordmark-dot">.</span><small>YOUR MUSIC UNIVERSE</small></span>}</button>
      <div className="side-label">{!collapsed && 'MENU'}</div>
      <nav className="side-nav">
        <SideButton icon={<Home />} label="Home" active={page === 'home'} collapsed={collapsed} onClick={() => { setPage('home'); setSelectedPlaylist(null) }} />
        <SideButton icon={<Compass />} label="Discover" active={page === 'discover'} collapsed={collapsed} onClick={() => { setPage('discover'); setSelectedPlaylist(null) }} />
        <SideButton icon={<Library />} label="Library" active={page === 'library'} collapsed={collapsed} onClick={() => { setPage('library'); setSelectedPlaylist(null) }} />
        <SideButton icon={<Heart />} label="Made for you" active={page === 'made'} collapsed={collapsed} onClick={() => { setPage('made'); setSelectedPlaylist(null) }} />
      </nav>
      <div className="side-label playlist-label">{!collapsed && 'YOUR PLAYLISTS'}<button title="Create playlist" onClick={() => setShowCreate(true)}><Plus size={15}/></button></div>
      {!collapsed && <div className="side-playlists">{playlists.map(p => <button key={p.id} onClick={() => { setSelectedPlaylist(p.id); setPage('library') }}><ListMusic size={15}/><span>{p.name}</span></button>)}</div>}
      <div className="sidebar-bottom">
        <button className="collapse-button" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelLeftOpen/> : <PanelLeftClose/>}{!collapsed && 'Collapse sidebar'}</button>
        <button className="profile-mini" onClick={() => setPage('settings')}><div className="avatar">♡</div>{!collapsed && <span><b>Your space</b><small>Made with a little love</small></span>}</button>
      </div>
    </aside>

    <main className="main-area">
      <header className="top-header">
        <div className="mobile-brand">HER<span>.</span></div>
        <div className="search-wrap"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search songs, artists, albums..." /><kbd>⌘ K</kbd></div>
        <div className="header-actions"><button className="icon-button theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title="Toggle appearance">{theme === 'light' ? <Moon/> : <Sun/>}</button><button className="upload-button" onClick={() => fileInputRef.current?.click()}><Upload size={16}/><span>Add music</span></button><input ref={fileInputRef} type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac" multiple hidden onChange={importFiles}/></div>
      </header>

      {query ? <SearchResults songs={filteredSongs} playSong={playSong} favorites={favorites} toggleFavorite={toggleFavorite}/> : <>
        {page === 'home' && <HomePage songs={songs} playSong={playSong} setPage={setPage} setMood={setSelectedMood} setNotice={setNotice} favorites={favorites} toggleFavorite={toggleFavorite} />}
        {page === 'discover' && <DiscoverPage selectedMood={selectedMood} setSelectedMood={setSelectedMood} songs={songs} playSong={playSong} setPage={setPage}/>}
        {page === 'library' && <LibraryPage songs={songs} allSongs={allSongs} favorites={favoriteSongs} playlists={playlists} selectedPlaylist={selectedPlaylist} setSelectedPlaylist={setSelectedPlaylist} playSong={playSong} toggleFavorite={toggleFavorite} favoritesIds={favorites} addToPlaylist={addToPlaylist} createPlaylist={() => setShowCreate(true)} removePlaylist={removePlaylist} />}
        {page === 'made' && <MadePage note={personalNote} setNote={setPersonalNote} songs={songs} playSong={playSong}/>}
        {page === 'settings' && <SettingsPage theme={theme} setTheme={setTheme} songs={songs} setSongs={setSongs} setNotice={setNotice} />}
      </>}
    </main>

    <PlayerBar activeSong={activeSong} playing={playing} setPlaying={setPlaying} currentTime={currentTime} duration={duration} seek={seek} volume={volume} setVolume={setVolume} muted={muted} setMuted={setMuted} shuffle={shuffle} setShuffle={setShuffle} repeat={repeat} setRepeat={setRepeat} playNext={playNext} playPrevious={playPrevious} favorites={favorites} toggleFavorite={toggleFavorite} showQueue={() => setShowQueue(!showQueue)} />
    {showQueue && <div className="queue-pop"><div className="queue-head"><b>Up next</b><button onClick={() => setShowQueue(false)}><X size={16}/></button></div>{songs.map(s => <button key={s.id} onClick={() => { playSong(s); setShowQueue(false) }}><Cover color={s.color} symbol="♫" small/><span><b>{s.title}</b><small>{s.artist}</small></span><Play size={15}/></button>)}{!songs.length && <p>Import a few songs to build your queue.</p>}</div>}
    {showCreate && <div className="modal-backdrop" onClick={() => setShowCreate(false)}><div className="create-modal" onClick={e => e.stopPropagation()}><button className="modal-x" onClick={() => setShowCreate(false)}><X/></button><div className="modal-symbol"><ListMusic/></div><h2>Create a playlist</h2><p>Give this little collection a name.</p><input autoFocus value={playlistName} onChange={e => setPlaylistName(e.target.value)} onKeyDown={e => e.key === 'Enter' && createPlaylist()} placeholder="e.g. Songs for slow mornings"/><button className="primary-cta" onClick={createPlaylist} disabled={!playlistName.trim()}>Create playlist</button></div></div>}
    {notice && <div className="toast"><Sparkles size={16}/>{notice}<button onClick={() => setNotice('')}><X size={14}/></button></div>}
  </div>
}

function SideButton({ icon, label, active, collapsed, onClick }) {
  return <button className={`side-link ${active ? 'selected' : ''}`} onClick={onClick} title={collapsed ? label : ''}>{icon}<span>{label}</span></button>
}

function SectionTitle({ title, subtitle, action, onAction }) {
  return <div className="section-title"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action && <button onClick={onAction}>{action}<ChevronRight size={15}/></button>}</div>
}

function HomePage({ songs, playSong, setPage, setMood, setNotice, favorites, toggleFavorite }) {
  return <div className="page-content">
    <div className="greeting-row"><div><div className="eyebrow">MONDAY · YOUR DAILY SOUNDTRACK</div><h1>Good things sound<br/><em>like you.</em></h1><p>A little music for wherever today takes you.</p></div><div className="greeting-orb"><span>♫</span><i>✦</i></div></div>
    <section className="featured-banner"><div className="featured-copy"><span className="eyebrow light">A LITTLE SOMETHING FOR TODAY</span><h2>Find your<br/>kind of magic.</h2><p>Make space for the songs that feel like you.</p><button className="light-cta" onClick={() => setPage('discover')}>Explore your moods <ChevronRight size={16}/></button></div><div className="featured-art"><div className="feature-moon">☾</div><div className="feature-stars">✦　·　✧　　✦</div><div className="feature-hill hill-a"/><div className="feature-hill hill-b"/><div className="feature-caption">a softer kind of loud</div></div></section>
    <section><SectionTitle title="Made for your mood" subtitle="What does today feel like?" action="Explore all" onAction={() => setPage('discover')}/><div className="mood-row">{moods.slice(0,4).map(m => <button key={m.name} className={`mood-card mood-${m.color}`} onClick={() => { setMood(m.name); setPage('discover') }}><span>{m.emoji}</span><b>{m.name}</b><small>{m.note}</small></button>)}</div></section>
    <section><SectionTitle title="Your soundtrack" subtitle="A few lovely places to start" action="See library" onAction={() => setPage('library')}/><div className="album-grid">{demoAlbums.slice(0,4).map((a,i) => <AlbumCard key={a.title} album={a} onClick={() => { setMood(a.mood); setPage('discover') }}/>)}</div></section>
    <section><SectionTitle title="Recently added" subtitle={songs.length ? `${songs.length} songs in your local library` : 'Your own music will feel right at home here'} action="Open library" onAction={() => setPage('library')}/>{songs.length ? <SongList songs={songs.slice(0,5)} playSong={playSong} favorites={favorites} toggleFavorite={toggleFavorite}/> : <div className="empty-import"><div className="empty-icon"><Music2/></div><div><b>Your music belongs here.</b><p>Import MP3 files from your device to bring this universe to life.</p></div><span className="import-hint">Use “Add music” above ↑</span></div>}</section>
    <div className="tiny-note"><Heart size={14}/> Curated with a little extra love, just for you.</div>
  </div>
}

function AlbumCard({ album, onClick }) {
  return <button className="album-card" onClick={onClick}><Cover color={album.color} symbol={album.symbol}/><b>{album.title}</b><small>{album.artist}</small></button>
}

function DiscoverPage({ selectedMood, setSelectedMood, songs, playSong, setPage }) {
  const mood = moods.find(m => m.name === selectedMood) || moods[0]
  return <div className="page-content">
    <div className="page-heading"><div className="eyebrow">FIND YOUR FREQUENCY</div><h1>Discover</h1><p>Follow a feeling. Find a song that fits.</p></div>
    <SectionTitle title="What are we feeling?" subtitle="Choose a mood to shape your listening space."/>
    <div className="mood-grid">{moods.map(m => <button key={m.name} className={`mood-large mood-${m.color} ${selectedMood === m.name ? 'mood-active' : ''}`} onClick={() => setSelectedMood(m.name)}><span>{m.emoji}</span><b>{m.name}</b><small>{m.note}</small>{selectedMood === m.name && <i><Check size={15}/></i>}</button>)}</div>
    <div className={`mood-feature mood-${mood.color}`}><div><span className="eyebrow">YOUR {mood.name.toUpperCase()} SPACE</span><h2>{mood.emoji} A little {mood.name.toLowerCase()} moment.</h2><p>{mood.note}. Choose a track from your own library and make this moment yours.</p><button className="primary-cta" onClick={() => setPage('library')}>Find songs in my library <ChevronRight size={16}/></button></div><div className="mood-feature-symbol">{mood.emoji}</div></div>
    <SectionTitle title="Your music, your way" subtitle="These are sample discovery covers. Add your MP3s to play real tracks."/>
    <div className="album-grid">{demoAlbums.filter(a => a.mood === selectedMood || selectedMood === 'Romantic').map(a => <AlbumCard key={a.title} album={a} onClick={() => setPage('library')}/>)}</div>
    {songs.length > 0 && <><SectionTitle title="From your library" subtitle="Listen to something you already love."/><SongList songs={songs} playSong={playSong}/></>}
  </div>
}

function LibraryPage({ songs, allSongs, favorites, playlists, selectedPlaylist, setSelectedPlaylist, playSong, toggleFavorite, favoritesIds, addToPlaylist, createPlaylist, removePlaylist }) {
  const selected = playlists.find(p => p.id === selectedPlaylist)
  const shown = selected ? allSongs.filter(s => selected.songIds.includes(s.id)) : favorites.length ? favorites : songs
  return <div className="page-content">
    <div className="page-heading"><div className="eyebrow">ALL YOUR FAVOURITES, IN ONE PLACE</div><h1>Your Library</h1><p>A home for the songs you keep coming back to.</p></div>
    <div className="library-tabs"><button className={!selectedPlaylist ? 'active' : ''} onClick={() => setSelectedPlaylist(null)}>All music</button><button onClick={() => setSelectedPlaylist('favorites')}>♡ Favourites</button>{playlists.map(p => <button key={p.id} className={selectedPlaylist === p.id ? 'active' : ''} onClick={() => setSelectedPlaylist(p.id)}>{p.name}</button>)}</div>
    {selectedPlaylist && selectedPlaylist !== 'favorites' && selected && <div className="playlist-heading"><Cover color="album-rose" symbol="♫"/><div><span className="eyebrow">PLAYLIST</span><h2>{selected.name}</h2><p>{selected.songIds.length} songs</p></div><button className="danger-icon" onClick={() => removePlaylist(selected.id)} title="Delete playlist"><Trash2/></button></div>}
    <SectionTitle title={selected?.name || (selectedPlaylist === 'favorites' ? 'Your favourites' : 'Your songs')} subtitle={selectedPlaylist === 'favorites' ? 'The tracks you have saved with a heart.' : 'Import your MP3 collection to start listening.'}/>
    {shown.length ? <SongList songs={shown} playSong={playSong} favorites={favoritesIds} toggleFavorite={toggleFavorite} playlists={playlists} addToPlaylist={addToPlaylist}/> : <div className="empty-import"><div className="empty-icon"><Music/></div><div><b>{selectedPlaylist === 'favorites' ? 'No favourites just yet.' : selected ? 'This playlist is waiting for a song.' : 'Your library is ready for its first song.'}</b><p>Add music from your device using the button in the top-right corner.</p></div></div>}
    {songs.length > 0 && <p className="local-caption"><Clock3 size={13}/> {songs.length} locally imported tracks · Audio files stay on this device.</p>}
  </div>
}

function MadePage({ note, setNote, songs, playSong }) {
  return <div className="page-content">
    <div className="page-heading"><div className="eyebrow">A LITTLE CORNER, JUST FOR YOU</div><h1>Made for you<span className="pink-dot">.</span></h1><p>Some things are better with a soundtrack.</p></div>
    <div className="made-hero"><div className="made-illustration"><div className="made-sun">☼</div><div className="made-cloud">☁</div><div className="made-text">you are<br/>the feeling</div><div className="made-heart">♡</div></div><div className="made-copy"><span className="eyebrow">A NOTE TO YOU</span><h2>For all the little moments.</h2><p>This space is yours. Save the songs that remind you of someone, somewhere, or a version of yourself you want to remember.</p><label className="note-label">Your personal note<textarea value={note} onChange={e => setNote(e.target.value)} rows="3" /></label><small className="save-hint">Saved automatically on this device.</small></div></div>
    <SectionTitle title="A song for the moment" subtitle="A little music makes a memory stay."/>
    {songs.length ? <SongList songs={songs.slice(0,4)} playSong={playSong}/> : <div className="empty-import"><div className="empty-icon"><Heart/></div><div><b>Your story, in songs.</b><p>Add your favourite MP3s and build a soundtrack for the moments that matter.</p></div></div>}
    <div className="made-quote">“If a song could hold a moment, let it hold a beautiful one.” <span>♡</span></div>
  </div>
}

function SettingsPage({ theme, setTheme, songs, setSongs, setNotice }) {
  return <div className="page-content">
    <div className="page-heading"><div className="eyebrow">MAKE THIS SPACE YOURS</div><h1>Settings</h1><p>Your music universe, your little preferences.</p></div>
    <div className="settings-list">
      <div className="setting-row"><div><b>Appearance</b><small>Choose the mood of your listening space.</small></div><div className="segmented"><button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')}><Sun/> Light</button><button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')}><Moon/> Dark</button></div></div>
      <div className="setting-row"><div><b>Local music library</b><small>{songs.length} imported tracks on this page session.</small></div><span className="privacy-pill">Private to this browser</span></div>
      <div className="setting-row"><div><b>Clear imported tracks</b><small>Remove the current session's audio files from the library.</small></div><button className="outline-button" onClick={() => { songs.forEach(s => s.fileUrl && URL.revokeObjectURL(s.fileUrl)); setSongs([]); setNotice('Imported tracks removed from this session.') }}>Clear library</button></div>
      <div className="setting-row"><div><b>About HER.</b><small>A personal music space. No account, no backend, no uploads.</small></div><span className="about-mark">HER.</span></div>
    </div>
    <p className="settings-footnote">Your playlists, favourites, theme and personal note are saved in browser storage. Imported audio files are held for the current session; re-import them after refreshing the page.</p>
  </div>
}

function SearchResults({ songs, playSong, favorites, toggleFavorite }) {
  return <div className="page-content"><div className="page-heading"><div className="eyebrow">YOUR MUSIC UNIVERSE</div><h1>Search</h1><p>Here is what we found in your library and sample collections.</p></div>{songs.length ? <SongList songs={songs} playSong={playSong} favorites={favorites} toggleFavorite={toggleFavorite}/> : <div className="empty-import"><div className="empty-icon"><Search/></div><div><b>No matches found.</b><p>Try another song, artist or album title.</p></div></div>}</div>
}

function SongList({ songs, playSong, favorites = [], toggleFavorite = () => {}, playlists = [], addToPlaylist = () => {} }) {
  return <div className="song-list">{songs.map((song, i) => <div className="song-row" key={song.id}><span className="song-index">{String(i + 1).padStart(2,'0')}</span><button className="song-cover" onClick={() => playSong(song)}><Cover color={song.color || 'album-violet'} symbol="♫" small/><span className="song-play"><Play fill="currentColor"/></span></button><button className="song-meta" onClick={() => playSong(song)}><b>{song.title}</b><small>{song.artist} · {song.album}</small></button><span className="song-source">{song.fileUrl ? 'On this device' : 'Sample'}</span><button className={`row-icon ${favorites.includes(song.id) ? 'is-fav' : ''}`} onClick={() => toggleFavorite(song)} title="Favourite"><Heart fill={favorites.includes(song.id) ? 'currentColor' : 'none'}/></button>{playlists.length > 0 && <select className="add-playlist" defaultValue="" onChange={e => { if(e.target.value) addToPlaylist(e.target.value, song.id); e.target.value = '' }}><option value="" disabled>+ Playlist</option>{playlists.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}<span className="song-duration">{song.duration ? formatTime(song.duration) : '—:—'}</span><button className="row-icon more-icon" title="More"><MoreHorizontal/></button></div>)}</div>
}

function PlayerBar({ activeSong, playing, setPlaying, currentTime, duration, seek, volume, setVolume, muted, setMuted, shuffle, setShuffle, repeat, setRepeat, playNext, playPrevious, favorites, toggleFavorite, showQueue }) {
  const progress = duration ? Math.min(100, currentTime / duration * 100) : 0
  return <footer className="player-bar">
    <div className="player-track">{activeSong ? <Cover color={activeSong.color} symbol="♫" small/> : <div className="player-placeholder"><Headphones/></div>}<div className="player-song"><b>{activeSong?.title || 'Choose your first song'}</b><small>{activeSong?.artist || 'Your next favourite is waiting'}</small></div>{activeSong && <button className={`row-icon ${favorites.includes(activeSong.id) ? 'is-fav' : ''}`} onClick={() => toggleFavorite(activeSong)}><Heart fill={favorites.includes(activeSong.id) ? 'currentColor' : 'none'}/></button>}</div>
    <div className="player-center"><div className="player-controls"><button className={shuffle ? 'control-on' : ''} onClick={() => setShuffle(!shuffle)} title="Shuffle"><Shuffle/></button><button onClick={playPrevious} title="Previous"><SkipBack fill="currentColor"/></button><button className="main-play" onClick={() => activeSong?.fileUrl && setPlaying(!playing)} title={playing ? 'Pause' : 'Play'}>{playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}</button><button onClick={playNext} title="Next"><SkipForward fill="currentColor"/></button><button className={repeat ? 'control-on' : ''} onClick={() => setRepeat(!repeat)} title="Repeat"><Repeat/></button></div><div className="seek-row"><span>{formatTime(currentTime)}</span><input aria-label="Seek" type="range" min="0" max={duration || 100} value={Math.min(currentTime, duration || 100)} onChange={e => seek(e.target.value)} style={{'--progress': `${progress}%`}}/><span>{formatTime(duration)}</span></div></div>
    <div className="player-right"><button className="row-icon" onClick={() => setMuted(!muted)}>{muted || volume === 0 ? <VolumeX/> : <Volume2/>}</button><input className="volume-slider" aria-label="Volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={e => { setVolume(Number(e.target.value)); setMuted(false) }}/><button className="row-icon" onClick={showQueue} title="Queue"><ListMusic/></button></div>
  </footer>
}

export default App
