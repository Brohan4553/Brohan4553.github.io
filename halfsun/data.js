/* Halfsun Records: a made-up independent label. Artists, records, venues and dates are invented for a portfolio demo.
   tone = a colour taken from the artist's photos, used for full-section colour changes. fp = focal point for crops. */
const GENRES = [['folk', 'Folk and songwriters'], ['rock', 'Rock and bands'], ['electronic', 'Electronic'], ['soul', 'Soul and R&B'], ['pop', 'Pop'], ['instrumental', 'Instrumental']];
const ARTISTS = [
  { id: 'selah', name: 'Selah Marsh', role: 'Songwriter', genre: 'folk', from: 'Limassol', tone: '#1d6c75', fp: '50% 35%', photos: ['selah-09', 'selah-02', 'selah-08', 'selah-05', 'selah-00', 'selah-11', 'selah-06', 'selah-04'], bio: 'Writes on a beaten-up teal acoustic, records in one or two takes and keeps the room noise in. Her second record was made in a stone barn by the sea over eleven days.', agent: 'Dana at Halfsun', fee: 6000, needs: 'Two vocal mics, one DI, a chair', notes: ['Salt Year was tracked with two microphones', 'The barn door is audible on track four', 'She tunes down a whole step on stage'] },
  { id: 'rue', name: 'Rue Calder', role: 'Singer and guitarist', genre: 'rock', from: 'Cardiff', tone: '#7a2a24', fp: '55% 25%', photos: ['rue-2', 'rue-0', 'rue-1', 'rue-3', 'rue-4'], bio: 'Loud, short songs on a black Telecaster and a borrowed amp. Plays most nights with a drummer and nothing else, and has never written a song longer than three minutes.', agent: 'Theo at Halfsun', fee: 7500, needs: 'Guitar amp, full drum kit, two vocal mics', notes: ['Every song on Static Hymns is under three minutes', 'The amp on the record belongs to her drummer', 'She sings and plays standing on one spot'] },
  { id: 'idris', name: 'Idris Hale', role: 'Producer', genre: 'electronic', from: 'Manchester', tone: '#2c3a46', fp: '50% 40%', photos: ['idris-0', 'idris-3', 'idris-1', 'idris-2'], bio: 'Builds tracks from guitar loops and late-night field recordings. Plays live with a looper, a guitar and one small lamp.', agent: 'Dana at Halfsun', fee: 3500, needs: 'Stereo DI, a table, low light', notes: ['Room Tone started as a phone recording', 'Every loop is played live, nothing is sequenced', 'The lamp on stage is from his kitchen'] },
  { id: 'lanterna', name: 'Lanterna', role: 'Four-piece band', genre: 'rock', from: 'Lisbon', tone: '#a2552b', fp: '50% 40%', photos: ['lanterna-0', 'lanterna-1', 'lanterna-2', 'lanterna-3', 'lanterna-4'], bio: 'Two guitars, bass and drums, playing surf-tinged rock songs in Portuguese. They rehearse in an old palace kitchen in Sintra and record everything to tape.', agent: 'Theo at Halfsun', fee: 9000, needs: 'Full backline for four, three vocal mics', notes: ['Recorded to tape in five days', 'Three of them sing, the drummer refuses', 'They open every show with the same instrumental'] },
  { id: 'juno', name: 'Juno Perrault', role: 'DJ', genre: 'electronic', from: 'Lyon', tone: '#1f3b5a', fp: '50% 35%', photos: ['juno-1', 'juno-0'], bio: 'Long sets that start slow and end loud. Known for playing her own unreleased edits from a single USB stick.', agent: 'Theo at Halfsun', fee: 4000, needs: 'Two CDJ players and a four-channel mixer', notes: ['Floodlights was made on a laptop on a night bus', 'Her sets run four hours', 'She keeps one USB stick and no backup'] },
  { id: 'yonas', name: 'Yonas Bekele', role: 'Singer', genre: 'soul', from: 'Addis Ababa', tone: '#0f5c66', fp: '45% 30%', photos: ['yonas-0', 'yonas-1', 'yonas-2', 'yonas-3'], bio: 'Soul and R&B sung in Amharic and English, over a band that leans on Ethio-jazz horns. Big voice, quiet between songs.', agent: 'Dana at Halfsun', fee: 8000, needs: 'Band backline for six, horn mics, in-ear monitors', notes: ['Blue Hour mixes Amharic and English in every song', 'The horn lines were written first', 'His band has played with him for nine years'] },
  { id: 'vesna', name: 'Vesna', role: 'DJ and producer', genre: 'electronic', from: 'Belgrade', tone: '#22303d', fp: '50% 35%', photos: ['vesna-0', 'vesna-1'], bio: 'Deep, slow techno with a lot of space in it. Her first EP was finished on a train between Belgrade and Vienna.', agent: 'Theo at Halfsun', fee: 3000, needs: 'Two CDJ players, a mixer, booth monitor', notes: ['Ultraviolet Hours was finished on a train', 'She plays at 118 to 122 BPM, never faster', 'Every set ends on the same record'] },
  { id: 'lia', name: 'Lia Moreau', role: 'Singer', genre: 'soul', from: 'Marseille', tone: '#9a4a2c', fp: '55% 40%', photos: ['lia-0', 'lia-1', 'lia-2'], bio: 'Soul ballads in French and English, close to the microphone, usually with a piano and a cello. Writes most songs at the piano in her grandmother\'s flat.', agent: 'Dana at Halfsun', fee: 4500, needs: 'A tuned piano, one vocal mic, a cello mic', notes: ['Petite Heure was recorded in a flat with the windows open', 'The piano is slightly out of tune on purpose', 'She sings in French first, then English'] },
  { id: 'kofi', name: 'Kofi Lune', role: 'Guitarist', genre: 'soul', from: 'Accra', tone: '#6b4a1e', fp: '50% 35%', photos: ['kofi-1', 'kofi-0'], bio: 'Highlife guitar lines over soul chords, played with a five-piece band or alone with a drum machine.', agent: 'Dana at Halfsun', fee: 5000, needs: 'Band backline for five, or a solo DI setup', notes: ['Second Language was written in two cities', 'Osu Night Market is named after his street', 'He plays a guitar his uncle built'] },
  { id: 'tomasz', name: 'Tomasz Wren', role: 'Cellist', genre: 'instrumental', from: 'Gdańsk', tone: '#2b2f33', fp: '50% 30%', photos: ['tomasz-0', 'tomasz-1', 'tomasz-2'], bio: 'Solo cello pieces built from loops and long bowed notes, somewhere between a concert hall and a club. Trained in Gdańsk, now plays both.', agent: 'Theo at Halfsun', fee: 4000, needs: 'Cello mic, looper pedal, a chair without arms', notes: ['Tidewater uses no instrument but the cello', 'Some loops run over twelve minutes', 'He plays sitting down, always in the dark'] },
  { id: 'mira', name: 'Mira Okon', role: 'Singer', genre: 'soul', from: 'Warsaw', tone: '#3b4a52', fp: '50% 35%', photos: ['mira-1', 'mira-0'], bio: 'A low voice, close to the mic. Sings in Polish and English, usually with just a piano or a cello behind her.', agent: 'Theo at Halfsun', fee: 2500, needs: 'A piano or keyboard, one vocal mic', notes: ['Small Hours was recorded between 1 and 4am', 'Wisła is sung in Polish only', 'She uses one microphone for everything'] },
  { id: 'elif', name: 'Elif Aras', role: 'Songwriter', genre: 'folk', from: 'Istanbul', tone: '#2f6f8f', fp: '50% 30%', photos: ['elif-0', 'elif-1'], bio: 'Folk songs in Turkish and English on a sunburst acoustic, with long instrumental endings. Plays alone, standing, with one foot on a stomp box.', agent: 'Dana at Halfsun', fee: 3000, needs: 'One vocal mic, one DI, a stomp box mic', notes: ['Ferry Songs was written crossing the Bosphorus', 'She plays a stomp box instead of a drummer', 'Every song ends with a long instrumental'] },
  { id: 'aaron', name: 'Aaron Veld', role: 'Bass and guitar', genre: 'instrumental', from: 'Rotterdam', tone: '#33302b', fp: '50% 35%', photos: ['aaron-0', 'aaron-1'], bio: 'Instrumental pieces for baritone guitar and bass, recorded live in one room with no overdubs.', agent: 'Theo at Halfsun', fee: 2000, needs: 'Bass amp and a guitar amp', notes: ['Hairline has no overdubs', 'He switches between bass and baritone mid-song', 'Recorded in a harbour warehouse'] },
  { id: 'owen', name: 'Owen Pryce', role: 'Folk singer', genre: 'folk', from: 'Bristol', tone: '#5a4632', fp: '45% 35%', photos: ['owen-0', 'owen-1'], bio: 'Story songs about the West Country, sung loud enough to fill a church without a microphone. Plays an old parlour guitar and the occasional upright piano.', agent: 'Dana at Halfsun', fee: 2500, needs: 'One vocal mic, one DI, a piano if there is one', notes: ['Severn Road was recorded in a chapel', 'He sings without a microphone when the room allows', 'The parlour guitar is from 1932'] },
  { id: 'orchard', name: 'Low Orchard', role: 'Three-piece band', genre: 'rock', from: 'Glasgow', tone: '#806219', fp: '50% 35%', photos: ['orchard-0', 'orchard-1', 'orchard-2'], bio: 'Country-rock trio with two lead singers and a lap steel. They tour in one van and play every song a little faster than on the record.', agent: 'Theo at Halfsun', fee: 5500, needs: 'Backline for three, lap steel DI, three vocal mics', notes: ['Long Weather was recorded live in one room', 'Two of them sing lead, they swap every song', 'The lap steel is older than the band'] },
  { id: 'hanne', name: 'Hanne Lund', role: 'Guitar and voice', genre: 'folk', from: 'Copenhagen', tone: '#4f6b4a', fp: '50% 35%', photos: ['hanne-0', 'hanne-1'], bio: 'Quiet electric guitar songs, half spoken, half sung, recorded at home in a wooden summer house. Plays seated with a small valve amp.', agent: 'Dana at Halfsun', fee: 2800, needs: 'A small valve amp, one vocal mic, a chair', notes: ['Summer House was recorded in one', 'She plays a hollow-body through a tiny amp', 'Half the lyrics are spoken'] },
  { id: 'rumah', name: 'Rumah Kaca', role: 'Three-piece band', genre: 'rock', from: 'Bandung', tone: '#3a3a3a', fp: '50% 40%', photos: ['rumah-0', 'rumah-1'], bio: 'Jangly indie rock from Bandung, sung in Indonesian. Three friends from art school who still share one rehearsal room and one van.', agent: 'Theo at Halfsun', fee: 3500, needs: 'Backline for three, two vocal mics', notes: ['Glasshouse was mixed by the drummer', 'All three met at art school', 'They sing in Indonesian only'] },
  { id: 'sol', name: 'Sol Adair', role: 'Singer and pianist', genre: 'pop', from: 'Dublin', tone: '#41403c', fp: '50% 35%', photos: ['sol-0', 'sol-1'], bio: 'Big piano pop songs written small, in a bedroom above a chip shop. Plays live with a piano and a drum machine they built from a kit.', agent: 'Dana at Halfsun', fee: 3000, needs: 'A piano or keyboard, stereo DI, one vocal mic', notes: ['First Floor was written above a chip shop', 'The drum machine was built from a kit', 'Every chorus was written first'] },
  { id: 'maren', name: 'Maren Holt', role: 'Singer', genre: 'pop', from: 'Oslo', tone: '#3e4651', fp: '50% 35%', photos: ['maren-0', 'maren-1'], bio: 'Clean, bright pop with stacked vocal harmonies, all sung by her. Records every harmony part in one evening, then cuts half of them.', agent: 'Theo at Halfsun', fee: 3200, needs: 'Two vocal mics, stereo backing track, in-ear monitors', notes: ['Northern Lights Off has 40 vocal layers on one song', 'She sings every harmony herself', 'Most songs start as voice memos'] },
  /* local artists: newer, smaller acts who mostly play rooms of a few hundred. local: true puts them in Small rooms, local nights */
  { id: 'dele', local: true, name: 'Dele Amari', role: 'Singer', genre: 'soul', from: 'Leeds', tone: '#4a5a2e', fp: '50% 28%', photos: ['dele-0', 'dele-1'], bio: 'Slow soul over a drum machine and a Rhodes he bought from a church hall. Has played the same Thursday slot at Hyde Park Social for a year and has one single out.', agent: 'Theo at Halfsun', fee: 900, needs: 'One vocal mic, a DI for the keys', notes: ['Wrote his first single on the bus home from work', 'The Rhodes is missing two keys', 'He covers one old song a night and never the same one twice'] },
  { id: 'teo', local: true, name: 'Teo Varga', role: 'Cellist', genre: 'instrumental', from: 'Budapest', tone: '#22327a', fp: '50% 22%', photos: ['teo-0', 'teo-1'], bio: 'Solo cello through a loop pedal, building whole pieces from one line. Mostly plays bars and bookshops in Budapest. His first EP was recorded in a church hall in an afternoon.', agent: 'Dana at Halfsun', fee: 700, needs: 'One instrument mic, a chair without arms, a DI', notes: ['Every piece starts from a single loop', 'The church hall had a radiator that ticks on track two', 'He plays seated, always on the same chair'] },
  { id: 'pia', local: true, name: 'Pia Holm', role: 'Songwriter', genre: 'folk', from: 'Aarhus', tone: '#1f4a40', fp: '55% 40%', photos: ['pia-0', 'pia-1'], bio: 'Quiet guitar songs recorded in her flat, usually in one take. Posted demos for two years before playing a show, and now plays small rooms in Denmark and northern Germany.', agent: 'Dana at Halfsun', fee: 800, needs: 'One vocal mic, one DI, a chair', notes: ['Kitchen Takes was recorded at her kitchen table', 'You can hear the kettle at the end of one song', 'She plays the same small guitar she learned on'] },
  { id: 'clara', local: true, name: 'Clara Mott', role: 'Singer', genre: 'pop', from: 'Ghent', tone: '#8a4a22', fp: '45% 30%', photos: ['clara-0'], bio: 'Big-chorus pop written on a laptop and sung live over a small band. Started out singing at open-mic nights in Ghent and still hosts one every month.', agent: 'Theo at Halfsun', fee: 1100, needs: 'Two vocal mics, a DI for the laptop, a keyboard stand', notes: ['Glass Hours started as a voice memo', 'She still hosts the open mic where she started', 'The band learned the set in a week'] },
  { id: 'maud', local: true, name: 'Maud Keane', role: 'Singer', genre: 'folk', from: 'Galway', tone: '#3d5226', fp: '50% 30%', photos: ['maud-0'], bio: 'Old and new folk songs sung with very little accompaniment, sometimes none. Plays pub back rooms along the west coast of Ireland and sings in Irish and English.', agent: 'Dana at Halfsun', fee: 700, needs: 'One vocal mic, low light', notes: ['Low Tide Hymn was sung in one take', 'Half of her set is unaccompanied', 'She learned most of the old songs from her grandmother'] },
  { id: 'ezra', local: true, name: 'Ezra Lind', role: 'Saxophonist', genre: 'instrumental', from: 'Rotterdam', tone: '#5c2a2a', fp: '50% 40%', photos: ['ezra-0', 'ezra-1'], bio: 'Late-night jazz on tenor saxophone with a bass player and a drummer. Has a monthly residency at Witte Dock and has released one single.', agent: 'Theo at Halfsun', fee: 1000, needs: 'Two instrument mics, a bass amp, a drum kit', notes: ['Late Set was recorded after a gig, at two in the morning', 'His trio has played together since school', 'Every set ends with the same ballad'] },
  { id: 'sami', local: true, name: 'Sami Raad', role: 'Drummer and producer', genre: 'electronic', from: 'Beirut', tone: '#33363a', fp: '50% 35%', photos: ['sami-0', 'sami-1'], bio: 'Plays a live drum kit over his own electronic tracks, so no two shows are the same. Mostly plays small clubs in Beirut and is working on his first EP.', agent: 'Theo at Halfsun', fee: 800, needs: 'A drum riser, stereo DI, a booth monitor', notes: ['Hamra Loop was built around one drum take', 'He tunes his snare differently for every song', 'The tracks run from a phone on the floor tom'] },
  { id: 'rafi', local: true, name: 'Rafi Dizon', role: 'Singer', genre: 'pop', from: 'Manila', tone: '#7d2230', fp: '45% 25%', photos: ['rafi-0'], bio: 'Bright pop with dance routines, sung in Tagalog and English. Built a following at small club nights in Manila and plays every show in a different jacket.', agent: 'Dana at Halfsun', fee: 900, needs: 'Two vocal mics, a DI for backing tracks, room to move', notes: ['Sequins was written for his mother', 'He sews some of his jackets himself', 'The routine for every song is new each tour'] },
];

/* sk: how the in-browser sketch loop is made. key = root midi note, mode, bpm, style: strum | pulse | pad | beat */
const RELEASES = [
  { id: 'salt-year', artist: 'selah', title: 'Salt Year', kind: 'Album', date: '2027-02-13', cover: 'selah-08', upcoming: true, tracks: [
    { t: 'Salt Year', len: '3:48', sk: { key: 57, mode: 'major', bpm: 92, style: 'strum' } },
    { t: 'Stone Barn', len: '4:12', sk: { key: 52, mode: 'minor', bpm: 78, style: 'strum' } },
    { t: 'Eleven Days', len: '3:05', sk: { key: 55, mode: 'major', bpm: 104, style: 'strum' } },
    { t: 'Umbrella in June', len: '4:40', sk: { key: 50, mode: 'minor', bpm: 70, style: 'pad' } },
    { t: 'Low Tide Choir', len: '5:21', sk: { key: 53, mode: 'major', bpm: 84, style: 'strum' } } ] },
  { id: 'static-hymns', artist: 'rue', title: 'Static Hymns', kind: 'Album', date: '2027-01-15', cover: 'rue-2', upcoming: true, tracks: [
    { t: 'Static Hymns', len: '2:41', sk: { key: 52, mode: 'minor', bpm: 148, style: 'beat' } },
    { t: 'Borrowed Amp', len: '2:12', sk: { key: 55, mode: 'minor', bpm: 156, style: 'beat' } },
    { t: 'One Spot', len: '2:58', sk: { key: 50, mode: 'minor', bpm: 132, style: 'strum' } } ] },
  { id: 'casa-de-fresco', artist: 'lanterna', title: 'Casa de Fresco', kind: 'Album', date: '2026-10-09', cover: 'lanterna-0', tracks: [
    { t: 'Casa de Fresco', len: '3:36', sk: { key: 57, mode: 'major', bpm: 128, style: 'strum' } },
    { t: 'Sintra Kitchen', len: '3:12', sk: { key: 52, mode: 'minor', bpm: 136, style: 'beat' } },
    { t: 'Maré Baixa', len: '4:05', sk: { key: 55, mode: 'major', bpm: 118, style: 'strum' } } ] },
  { id: 'blue-hour', artist: 'yonas', title: 'Blue Hour', kind: 'Album', date: '2026-12-04', cover: 'yonas-0', tracks: [
    { t: 'Blue Hour', len: '4:22', sk: { key: 50, mode: 'minor', bpm: 92, style: 'pulse' } },
    { t: 'Bole Road', len: '3:54', sk: { key: 53, mode: 'minor', bpm: 98, style: 'pulse' } },
    { t: 'Nine Years', len: '5:10', sk: { key: 48, mode: 'minor', bpm: 76, style: 'pad' } } ] },
  { id: 'west-wall', artist: 'selah', title: 'West Wall', kind: 'Album', date: '2024-10-04', cover: 'selah-02', tracks: [
    { t: 'West Wall', len: '3:31', sk: { key: 52, mode: 'major', bpm: 96, style: 'strum' } },
    { t: 'Plaster Dust', len: '3:58', sk: { key: 57, mode: 'minor', bpm: 82, style: 'strum' } },
    { t: 'Brother, Slowly', len: '4:22', sk: { key: 48, mode: 'major', bpm: 74, style: 'pad' } } ] },
  { id: 'room-tone', artist: 'idris', title: 'Room Tone', kind: 'EP', date: '2026-11-20', cover: 'idris-3', tracks: [
    { t: 'Room Tone', len: '5:02', sk: { key: 45, mode: 'minor', bpm: 86, style: 'pulse' } },
    { t: 'One Lamp', len: '4:16', sk: { key: 50, mode: 'minor', bpm: 90, style: 'pulse' } },
    { t: 'Corridor', len: '6:10', sk: { key: 43, mode: 'minor', bpm: 80, style: 'pad' } } ] },
  { id: 'floodlights', artist: 'juno', title: 'Floodlights', kind: 'Single', date: '2027-01-23', cover: 'juno-1', upcoming: true, tracks: [
    { t: 'Floodlights', len: '6:44', sk: { key: 41, mode: 'minor', bpm: 124, style: 'beat' } },
    { t: 'Floodlights, slow edit', len: '7:30', sk: { key: 41, mode: 'minor', bpm: 112, style: 'beat' } } ] },
  { id: 'petite-heure', artist: 'lia', title: 'Petite Heure', kind: 'EP', date: '2026-11-06', cover: 'lia-0', tracks: [
    { t: 'Petite Heure', len: '4:02', sk: { key: 53, mode: 'minor', bpm: 68, style: 'pad' } },
    { t: 'Fenêtres Ouvertes', len: '3:47', sk: { key: 48, mode: 'major', bpm: 74, style: 'pad' } },
    { t: 'Grand-mère', len: '4:31', sk: { key: 50, mode: 'minor', bpm: 64, style: 'pad' } } ] },
  { id: 'ultraviolet', artist: 'vesna', title: 'Ultraviolet Hours', kind: 'EP', date: '2026-09-12', cover: 'vesna-0', tracks: [
    { t: 'Ultraviolet Hours', len: '7:12', sk: { key: 38, mode: 'minor', bpm: 120, style: 'beat' } },
    { t: 'Train to Vienna', len: '6:48', sk: { key: 40, mode: 'minor', bpm: 118, style: 'beat' } },
    { t: 'Platform 4', len: '5:55', sk: { key: 43, mode: 'minor', bpm: 122, style: 'pulse' } } ] },
  { id: 'tidewater', artist: 'tomasz', title: 'Tidewater', kind: 'Album', date: '2026-06-19', cover: 'tomasz-0', tracks: [
    { t: 'Tidewater', len: '8:40', sk: { key: 36, mode: 'minor', bpm: 60, style: 'pad' } },
    { t: 'Motława', len: '6:12', sk: { key: 38, mode: 'minor', bpm: 66, style: 'pad' } },
    { t: 'Twelve Minutes', len: '12:04', sk: { key: 41, mode: 'major', bpm: 58, style: 'pad' } } ] },
  { id: 'second-language', artist: 'kofi', title: 'Second Language', kind: 'Album', date: '2026-05-08', cover: 'kofi-1', tracks: [
    { t: 'Second Language', len: '4:05', sk: { key: 55, mode: 'major', bpm: 108, style: 'strum' } },
    { t: 'Osu Night Market', len: '3:44', sk: { key: 60, mode: 'major', bpm: 116, style: 'pulse' } },
    { t: 'Letters Home', len: '4:51', sk: { key: 53, mode: 'major', bpm: 88, style: 'strum' } } ] },
  { id: 'ferry-songs', artist: 'elif', title: 'Ferry Songs', kind: 'EP', date: '2026-04-17', cover: 'elif-0', tracks: [
    { t: 'Ferry Songs', len: '4:44', sk: { key: 52, mode: 'minor', bpm: 96, style: 'strum' } },
    { t: 'Karaköy', len: '3:58', sk: { key: 57, mode: 'minor', bpm: 102, style: 'strum' } },
    { t: 'Stomp Box', len: '5:20', sk: { key: 55, mode: 'major', bpm: 110, style: 'strum' } } ] },
  { id: 'small-hours', artist: 'mira', title: 'Small Hours', kind: 'EP', date: '2026-03-14', cover: 'mira-1', tracks: [
    { t: 'Small Hours', len: '3:58', sk: { key: 48, mode: 'minor', bpm: 66, style: 'pad' } },
    { t: 'Wisła', len: '4:30', sk: { key: 45, mode: 'minor', bpm: 72, style: 'pad' } } ] },
  { id: 'long-weather', artist: 'orchard', title: 'Long Weather', kind: 'Album', date: '2026-08-28', cover: 'orchard-0', tracks: [
    { t: 'Long Weather', len: '3:49', sk: { key: 55, mode: 'major', bpm: 112, style: 'strum' } },
    { t: 'Lap Steel', len: '4:15', sk: { key: 50, mode: 'major', bpm: 96, style: 'strum' } },
    { t: 'One Van', len: '3:22', sk: { key: 57, mode: 'major', bpm: 124, style: 'beat' } } ] },
  { id: 'severn-road', artist: 'owen', title: 'Severn Road', kind: 'EP', date: '2026-02-20', cover: 'owen-0', tracks: [
    { t: 'Severn Road', len: '4:10', sk: { key: 50, mode: 'major', bpm: 88, style: 'strum' } },
    { t: 'Chapel Floor', len: '3:40', sk: { key: 55, mode: 'major', bpm: 80, style: 'strum' } } ] },
  { id: 'summer-house', artist: 'hanne', title: 'Summer House', kind: 'EP', date: '2026-07-03', cover: 'hanne-0', tracks: [
    { t: 'Summer House', len: '3:55', sk: { key: 52, mode: 'major', bpm: 84, style: 'strum' } },
    { t: 'Valve Amp', len: '4:20', sk: { key: 48, mode: 'minor', bpm: 76, style: 'pad' } } ] },
  { id: 'glasshouse', artist: 'rumah', title: 'Glasshouse', kind: 'Album', date: '2026-10-23', cover: 'rumah-0', tracks: [
    { t: 'Rumah Kaca', len: '3:18', sk: { key: 57, mode: 'major', bpm: 132, style: 'strum' } },
    { t: 'Art School', len: '2:56', sk: { key: 52, mode: 'major', bpm: 140, style: 'beat' } },
    { t: 'Satu Van', len: '3:34', sk: { key: 55, mode: 'minor', bpm: 120, style: 'strum' } } ] },
  { id: 'first-floor', artist: 'sol', title: 'First Floor', kind: 'Single', date: '2027-02-05', cover: 'sol-0', upcoming: true, tracks: [
    { t: 'First Floor', len: '3:28', sk: { key: 53, mode: 'major', bpm: 104, style: 'pulse' } },
    { t: 'Chip Shop Window', len: '3:05', sk: { key: 48, mode: 'major', bpm: 112, style: 'pulse' } } ] },
  { id: 'northern-lights-off', artist: 'maren', title: 'Northern Lights Off', kind: 'EP', date: '2026-09-25', cover: 'maren-0', tracks: [
    { t: 'Northern Lights Off', len: '3:33', sk: { key: 57, mode: 'major', bpm: 108, style: 'pulse' } },
    { t: 'Forty Voices', len: '3:51', sk: { key: 52, mode: 'major', bpm: 100, style: 'pad' } },
    { t: 'Voice Memo', len: '2:48', sk: { key: 55, mode: 'major', bpm: 116, style: 'pulse' } } ] },
  { id: 'hairline', artist: 'aaron', title: 'Hairline', kind: 'Album', date: '2025-11-07', cover: 'aaron-1', tracks: [
    { t: 'Hairline', len: '5:20', sk: { key: 40, mode: 'minor', bpm: 76, style: 'pulse' } },
    { t: 'Baritone', len: '6:02', sk: { key: 38, mode: 'minor', bpm: 70, style: 'pad' } } ] },
  { id: 'thursday-room', artist: 'dele', title: 'Thursday Room', kind: 'Single', date: '2026-11-06', cover: 'dele-1', tracks: [
    { t: 'Thursday Room', len: '3:56', sk: { key: 50, mode: 'minor', bpm: 74, style: 'pulse' } }, { t: 'Church Rhodes', len: '3:10', sk: { key: 53, mode: 'major', bpm: 70, style: 'pad' } }] },
  { id: 'one-line', artist: 'teo', title: 'One Line', kind: 'EP', date: '2026-10-02', cover: 'teo-1', tracks: [
    { t: 'One Line', len: '5:20', sk: { key: 48, mode: 'minor', bpm: 66, style: 'pad' } }, { t: 'Radiator', len: '4:02', sk: { key: 45, mode: 'minor', bpm: 72, style: 'pad' } }, { t: 'Bookshop', len: '3:44', sk: { key: 50, mode: 'major', bpm: 80, style: 'pad' } }] },
  { id: 'kitchen-takes', artist: 'pia', title: 'Kitchen Takes', kind: 'EP', date: '2026-09-18', cover: 'pia-1', tracks: [
    { t: 'Kettle', len: '3:02', sk: { key: 55, mode: 'major', bpm: 84, style: 'strum' } }, { t: 'Small Guitar', len: '2:48', sk: { key: 52, mode: 'minor', bpm: 76, style: 'strum' } }] },
  { id: 'glass-hours', artist: 'clara', title: 'Glass Hours', kind: 'Single', date: '2027-01-29', cover: 'clara-0', upcoming: true, tracks: [
    { t: 'Glass Hours', len: '3:21', sk: { key: 57, mode: 'major', bpm: 118, style: 'beat' } }] },
  { id: 'low-tide-hymn', artist: 'maud', title: 'Low Tide Hymn', kind: 'Single', date: '2026-12-04', cover: 'maud-0', tracks: [
    { t: 'Low Tide Hymn', len: '4:10', sk: { key: 50, mode: 'minor', bpm: 64, style: 'strum' } }] },
  { id: 'late-set', artist: 'ezra', title: 'Late Set', kind: 'Single', date: '2026-11-20', cover: 'ezra-1', tracks: [
    { t: 'Late Set', len: '5:48', sk: { key: 46, mode: 'minor', bpm: 88, style: 'pulse' } }] },
  { id: 'hamra-loop', artist: 'sami', title: 'Hamra Loop', kind: 'Single', date: '2027-02-12', cover: 'sami-1', upcoming: true, tracks: [
    { t: 'Hamra Loop', len: '4:30', sk: { key: 45, mode: 'minor', bpm: 124, style: 'beat' } }] },
  { id: 'sequins', artist: 'rafi', title: 'Sequins', kind: 'Single', date: '2026-12-11', cover: 'rafi-0', tracks: [
    { t: 'Sequins', len: '3:14', sk: { key: 60, mode: 'major', bpm: 122, style: 'beat' } }] },
];

/* venues: type decides the seat map (club, theatre, arena, open-air). All invented. */
const VENUES = [
  { id: 'halle-sud', name: 'La Halle Sud', city: 'Lyon', country: 'France', type: 'club', photo: 'stage-red' },
  { id: 'long-room', name: 'The Long Room', city: 'Manchester', country: 'UK', type: 'club', photo: 'stage-gold' },
  { id: 'quai9', name: 'Quai 9', city: 'Paris', country: 'France', type: 'club', photo: 'stage-blue' },
  { id: 'hyde-park', name: 'Hyde Park Social', city: 'Leeds', country: 'UK', type: 'club', photo: 'stage-white' },
  { id: 'werk', name: 'Werk am Kanal', city: 'Vienna', country: 'Austria', type: 'club', photo: 'stage-beams' },
  { id: 'teatr-wola', name: 'Teatr Wola', city: 'Warsaw', country: 'Poland', type: 'theatre', photo: 'venue-theatre' },
  { id: 'salt-store', name: 'The Salt Store', city: 'Limassol', country: 'Cyprus', type: 'theatre', photo: 'venue-seats' },
  { id: 'gazi', name: 'Gazi Hall', city: 'Athens', country: 'Greece', type: 'theatre', photo: 'stage-dome' },
  { id: 'jazz-cellar', name: 'Jazz Cellar Dalston', city: 'London', country: 'UK', type: 'club', photo: 'stage-gold' },
  { id: 'cais-room', name: 'Cais Room', city: 'Lisbon', country: 'Portugal', type: 'club', photo: 'stage-red' },
  { id: 'sala-norte', name: 'Sala Norte', city: 'Madrid', country: 'Spain', type: 'club', photo: 'stage-white' },
  { id: 'witte-dock', name: 'Witte Dock', city: 'Rotterdam', country: 'Netherlands', type: 'club', photo: 'stage-empty' },
  { id: 'pont-bleu', name: 'Le Pont Bleu', city: 'Paris', country: 'France', type: 'theatre', photo: 'venue-theatre' },
  { id: 'houthaven', name: 'Houthaven Hall', city: 'Amsterdam', country: 'Netherlands', type: 'theatre', photo: 'venue-seats' },
  { id: 'ancienne-gare', name: 'Ancienne Gare', city: 'Brussels', country: 'Belgium', type: 'club', photo: 'stage-beams' },
  { id: 'halle-nord', name: 'Halle Nord', city: 'Berlin', country: 'Germany', type: 'club', photo: 'stage-blue' },
  { id: 'boiler-house', name: 'Boiler House Mitte', city: 'Berlin', country: 'Germany', type: 'theatre', photo: 'stage-dome' },
  { id: 'sala-zielona', name: 'Sala Zielona', city: 'Kraków', country: 'Poland', type: 'theatre', photo: 'venue-theatre' },
  { id: 'st-annes', name: 'St Anne\'s Hall', city: 'London', country: 'UK', type: 'theatre', photo: 'venue-seats' },
  { id: 'room-two', name: 'Room Two', city: 'Glasgow', country: 'UK', type: 'club', photo: 'stage-red' },
  { id: 'nau-est', name: 'Nau Est', city: 'Barcelona', country: 'Spain', type: 'club', photo: 'stage-beams' },
  { id: 'jamestown', name: 'Jamestown Yard', city: 'Accra', country: 'Ghana', type: 'open', photo: 'outdoor' },
  { id: 'riverside-arena', name: 'Riverside Arena', city: 'Cardiff', country: 'UK', type: 'arena', photo: 'venue-arena' },
  { id: 'arena-tejo', name: 'Arena do Tejo', city: 'Lisbon', country: 'Portugal', type: 'arena', photo: 'venue-arena' },
  { id: 'elbe-hall', name: 'Elbe Hall', city: 'Hamburg', country: 'Germany', type: 'arena', photo: 'venue-arena' },
  { id: 'wyspa', name: 'Filharmonia Wyspa', city: 'Gdańsk', country: 'Poland', type: 'theatre', photo: 'venue-theatre' },
  { id: 'salon-karakoy', name: 'Salon Karaköy', city: 'Istanbul', country: 'Turkey', type: 'club', photo: 'stage-gold' },
  { id: 'cooper-rooms', name: 'The Cooper Rooms', city: 'Bristol', country: 'UK', type: 'club', photo: 'stage-white' },
  { id: 'byens', name: 'Byens Teater', city: 'Copenhagen', country: 'Denmark', type: 'theatre', photo: 'venue-seats' },
  { id: 'saltmarket', name: 'Saltmarket Hall', city: 'Glasgow', country: 'UK', type: 'club', photo: 'stage-red' },
  { id: 'gedung-kaca', name: 'Gedung Kaca', city: 'Bandung', country: 'Indonesia', type: 'club', photo: 'stage-blue' },
  { id: 'vieux-port', name: 'Salle du Vieux-Port', city: 'Marseille', country: 'France', type: 'theatre', photo: 'venue-theatre' },
  { id: 'liberty-rooms', name: 'Liberty Rooms', city: 'Dublin', country: 'Ireland', type: 'club', photo: 'stage-gold' },
  { id: 'vika', name: 'Vika Hall', city: 'Oslo', country: 'Norway', type: 'theatre', photo: 'stage-dome' },
  { id: 'halfsun-summer', name: 'Halfsun Summer, Parque do Alto', city: 'Lisbon', country: 'Portugal', type: 'open', photo: 'venue-fest' },
  { id: 'kert-pince', name: 'Kert Pince', city: 'Budapest', country: 'Hungary', type: 'club', photo: 'stage-gold' },
  { id: 'godset-loft', name: 'Godset Loft', city: 'Aarhus', country: 'Denmark', type: 'club', photo: 'stage-white' },
  { id: 'lokaal-vier', name: 'Lokaal Vier', city: 'Ghent', country: 'Belgium', type: 'club', photo: 'stage-red' },
  { id: 'salthouse', name: 'The Salthouse Room', city: 'Galway', country: 'Ireland', type: 'club', photo: 'stage-empty' },
  { id: 'dar-room', name: 'Dar Room', city: 'Beirut', country: 'Lebanon', type: 'club', photo: 'stage-blue' },
  { id: 'sala-sampaguita', name: 'Sala Sampaguita', city: 'Manila', country: 'Philippines', type: 'club', photo: 'stage-beams' },
];

/* dates: base = standard ticket face value in cents. demand 0 to 1 decides how many seats are already gone. soldOut = waitlist only */
const DATES = [
  { id: 'd01', artist: 'juno', date: '2027-01-16', venue: 'halle-sud', doors: '22:00', on: '01:00', base: 2400, demand: .4 },
  { id: 'd02', artist: 'idris', date: '2027-01-22', venue: 'long-room', doors: '19:00', on: '20:30', base: 1800, soldOut: true },
  { id: 'd03', artist: 'juno', date: '2027-01-23', venue: 'quai9', doors: '23:00', on: '02:00', base: 2600, demand: .7 },
  { id: 'd28', artist: 'owen', date: '2027-01-28', venue: 'cooper-rooms', doors: '19:00', on: '20:30', base: 1500, demand: .6 },
  { id: 'd04', artist: 'idris', date: '2027-01-29', venue: 'hyde-park', doors: '19:00', on: '20:45', base: 1600, demand: .45 },
  { id: 'd23', artist: 'rue', date: '2027-01-30', venue: 'riverside-arena', doors: '18:30', on: '20:30', base: 4500, demand: .6 },
  { id: 'd05', artist: 'vesna', date: '2027-02-05', venue: 'werk', doors: '23:00', on: '01:30', base: 2000, demand: .3 },
  { id: 'd06', artist: 'mira', date: '2027-02-06', venue: 'teatr-wola', doors: '19:00', on: '20:00', base: 2400, demand: .6 },
  { id: 'd26', artist: 'tomasz', date: '2027-02-12', venue: 'wyspa', doors: '19:00', on: '19:45', base: 3200, demand: .5 },
  { id: 'd07', artist: 'selah', date: '2027-02-13', venue: 'salt-store', doors: '19:30', on: '21:00', base: 2800, demand: .85 },
  { id: 'd27', artist: 'elif', date: '2027-02-18', venue: 'salon-karakoy', doors: '20:00', on: '21:00', base: 2000, demand: .55 },
  { id: 'd08', artist: 'selah', date: '2027-02-19', venue: 'gazi', doors: '20:00', on: '21:15', base: 2600, demand: .5 },
  { id: 'd09', artist: 'kofi', date: '2027-02-20', venue: 'jazz-cellar', doors: '19:30', on: '20:45', base: 2200, demand: .55 },
  { id: 'd32', artist: 'lia', date: '2027-02-25', venue: 'vieux-port', doors: '19:30', on: '20:30', base: 2800, demand: .5 },
  { id: 'd10', artist: 'selah', date: '2027-02-26', venue: 'cais-room', doors: '20:00', on: '21:30', base: 2500, soldOut: true },
  { id: 'd24', artist: 'lanterna', date: '2027-02-27', venue: 'arena-tejo', doors: '19:00', on: '21:00', base: 4200, demand: .5 },
  { id: 'd11', artist: 'selah', date: '2027-02-28', venue: 'sala-norte', doors: '20:00', on: '21:30', base: 2500, demand: .5 },
  { id: 'd12', artist: 'aaron', date: '2027-03-04', venue: 'witte-dock', doors: '20:00', on: '21:00', base: 1700, demand: .3 },
  { id: 'd29', artist: 'hanne', date: '2027-03-05', venue: 'byens', doors: '19:30', on: '20:30', base: 2600, demand: .4 },
  { id: 'd13', artist: 'selah', date: '2027-03-06', venue: 'pont-bleu', doors: '19:30', on: '21:00', base: 2900, demand: .8 },
  { id: 'd30', artist: 'orchard', date: '2027-03-11', venue: 'saltmarket', doors: '19:00', on: '20:45', base: 2200, demand: .5 },
  { id: 'd14', artist: 'kofi', date: '2027-03-12', venue: 'houthaven', doors: '20:00', on: '21:00', base: 2400, demand: .45 },
  { id: 'd15', artist: 'selah', date: '2027-03-13', venue: 'ancienne-gare', doors: '19:30', on: '21:00', base: 2600, demand: .4 },
  { id: 'd16', artist: 'vesna', date: '2027-03-19', venue: 'halle-nord', doors: '23:59', on: '03:00', base: 2200, demand: .25 },
  { id: 'd17', artist: 'selah', date: '2027-03-20', venue: 'boiler-house', doors: '19:30', on: '21:00', base: 3000, demand: .55 },
  { id: 'd18', artist: 'mira', date: '2027-03-26', venue: 'sala-zielona', doors: '19:00', on: '20:00', base: 2600, demand: .6 },
  { id: 'd25', artist: 'yonas', date: '2027-03-27', venue: 'elbe-hall', doors: '19:00', on: '20:45', base: 3900, demand: .45 },
  { id: 'd19', artist: 'selah', date: '2027-04-02', venue: 'st-annes', doors: '19:00', on: '20:45', base: 3000, demand: .35 },
  { id: 'd31', artist: 'rumah', date: '2027-04-03', venue: 'gedung-kaca', doors: '19:30', on: '20:30', base: 1200, demand: .3 },
  { id: 'd20', artist: 'idris', date: '2027-04-09', venue: 'room-two', doors: '19:30', on: '21:00', base: 1700, demand: .35 },
  { id: 'd33', artist: 'sol', date: '2027-04-10', venue: 'liberty-rooms', doors: '19:30', on: '21:00', base: 2000, demand: .4 },
  { id: 'd34', artist: 'maren', date: '2027-04-16', venue: 'vika', doors: '19:30', on: '20:30', base: 2400, demand: .35 },
  { id: 'd21', artist: 'juno', date: '2027-04-17', venue: 'nau-est', doors: '23:30', on: '02:30', base: 2500, demand: .3 },
  { id: 'd22', artist: 'kofi', date: '2027-04-24', venue: 'jamestown', doors: '18:00', on: '20:00', base: 1500, demand: .2 },
  { id: 'd40', artist: 'dele', date: '2027-01-21', venue: 'hyde-park', doors: '19:30', on: '20:30', base: 1000, demand: .5 },
  { id: 'd41', artist: 'teo', date: '2027-01-29', venue: 'kert-pince', doors: '19:30', on: '20:30', base: 900, demand: .4 },
  { id: 'd42', artist: 'pia', date: '2027-02-04', venue: 'godset-loft', doors: '19:30', on: '20:30', base: 1100, demand: .6 },
  { id: 'd43', artist: 'clara', date: '2027-02-11', venue: 'lokaal-vier', doors: '20:00', on: '21:00', base: 1200, demand: .35 },
  { id: 'd44', artist: 'maud', date: '2027-02-25', venue: 'salthouse', doors: '20:00', on: '21:00', base: 1000, demand: .55 },
  { id: 'd45', artist: 'ezra', date: '2027-03-03', venue: 'witte-dock', doors: '21:00', on: '22:00', base: 1300, demand: .3 },
  { id: 'd46', artist: 'sami', date: '2027-03-18', venue: 'dar-room', doors: '22:00', on: '23:30', base: 800, demand: .25 },
  { id: 'd47', artist: 'rafi', date: '2027-03-25', venue: 'sala-sampaguita', doors: '19:00', on: '20:00', base: 900, demand: .45 },
  { id: 'd48', artist: 'dele', date: '2027-04-01', venue: 'long-room', doors: '19:30', on: '20:45', base: 1200, demand: .3 },
  { id: 'd49', artist: 'maud', date: '2027-04-08', venue: 'liberty-rooms', doors: '19:30', on: '20:30', base: 1100, demand: .4 },
  { id: 'd50', artist: 'clara', date: '2027-04-15', venue: 'ancienne-gare', doors: '19:30', on: '20:30', base: 1200, demand: .3 },
  { id: 'd51', artist: 'rue', date: '2027-05-01', venue: 'houthaven', doors: '19:00', on: '20:30', base: 2600, demand: .35 },
  { id: 'd52', artist: 'owen', date: '2027-05-07', venue: 'cooper-rooms', doors: '19:30', on: '21:00', base: 1600, demand: .3 },
  { id: 'd53', artist: 'teo', date: '2027-05-08', venue: 'werk', doors: '19:30', on: '20:30', base: 1300, demand: .25 },
  { id: 'd54', artist: 'elif', date: '2027-05-14', venue: 'gazi', doors: '19:00', on: '20:30', base: 2200, demand: .35 },
  { id: 'd55', artist: 'lanterna', date: '2027-05-15', venue: 'elbe-hall', doors: '18:30', on: '20:30', base: 3800, demand: .4 },
  { id: 'd56', artist: 'pia', date: '2027-05-21', venue: 'cais-room', doors: '19:30', on: '20:30', base: 1200, demand: .3 },
  { id: 'd57', artist: 'yonas', date: '2027-05-28', venue: 'halle-nord', doors: '20:00', on: '21:30', base: 1900, demand: .3 },
  { id: 'd35', artist: 'selah', title: 'Halfsun Summer, Saturday', date: '2027-06-19', venue: 'halfsun-summer', doors: '13:00', on: '14:00', base: 6500, demand: .4, lineup: ['selah', 'lanterna', 'juno', 'lia', 'owen', 'rumah'] },
  { id: 'd36', artist: 'rue', title: 'Halfsun Summer, Sunday', date: '2027-06-20', venue: 'halfsun-summer', doors: '13:00', on: '14:00', base: 6500, demand: .3, lineup: ['rue', 'yonas', 'kofi', 'vesna', 'elif', 'sol'] }
];
/* dates in date order; the roster is the main list, local artists get their own section */
DATES.sort((a, b) => a.date.localeCompare(b.date));
const ROSTER = ARTISTS.filter(a => !a.local), LOCALS = ARTISTS.filter(a => a.local);
