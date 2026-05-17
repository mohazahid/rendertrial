const express   = require('express');
const http      = require('http');
const { Server } = require('socket.io');
const os        = require('os');
const path      = require('path');
const helmet    = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
app.set('trust proxy', 1);
const httpServer = http.createServer(app);

// ── Security headers (no sniffing, no clickjacking, CSP, etc.) ───────────────
app.use(helmet({ contentSecurityPolicy: false })); // CSP off so socket.io inline scripts work
app.disable('x-powered-by');

// ── Rate limit: max 60 HTTP requests per minute per IP ───────────────────────
app.use(rateLimit({ windowMs: 60_000, max: 60, standardHeaders: true, legacyHeaders: false }));

const io = new Server(httpServer, {
  // Only accept socket connections from the same origin (the game page itself)
  cors: { origin: false },
  transports: ['polling'],
});

// ── Word Library ─────────────────────────────────────────────────────────────
const LIBRARY = {
  food: {
    name: 'Food & Drink', emoji: '🍕', color: '#f97316',
    words: [
      { word: 'Avocado',    hint: 'millennials love it' },
      { word: 'Pizza',      hint: 'Friday nights' },
      { word: 'Sushi',      hint: 'delicate and raw' },
      { word: 'Chocolate',  hint: 'guilty pleasure' },
      { word: 'Watermelon', hint: 'summer vibes' },
      { word: 'Tacos',      hint: 'Tuesday tradition' },
      { word: 'Ice Cream',  hint: 'brain freeze risk' },
      { word: 'Burger',     hint: 'drive-through staple' },
      { word: 'Ramen',      hint: '2am comfort' },
      { word: 'Pancakes',   hint: 'lazy Sunday' },
      { word: 'Pineapple',  hint: 'controversial topping' },
      { word: 'Croissant',  hint: 'very French' },
      { word: 'Lobster',    hint: 'fancy and expensive' },
      { word: 'Nachos',     hint: 'movie snack' },
      { word: 'Cheesecake', hint: 'dense and rich' },
    ]
  },
  animals: {
    name: 'Animals', emoji: '🦁', color: '#eab308',
    words: [
      { word: 'Penguin',        hint: 'tuxedo vibes' },
      { word: 'Giraffe',        hint: 'always stretching' },
      { word: 'Octopus',        hint: 'grabby' },
      { word: 'Elephant',       hint: 'never forgets' },
      { word: 'Flamingo',       hint: 'stands weird' },
      { word: 'Chameleon',      hint: 'blends in' },
      { word: 'Dolphin',        hint: 'smarter than it looks' },
      { word: 'Panda',          hint: 'picky eater' },
      { word: 'Koala',          hint: 'always sleepy' },
      { word: 'Sloth',          hint: 'zero urgency' },
      { word: 'Platypus',       hint: 'nature made a mistake' },
      { word: 'Narwhal',        hint: 'unicorn of the sea' },
      { word: 'Axolotl',        hint: 'forever young' },
      { word: 'Capybara',       hint: 'everybody loves them' },
      { word: 'Mantis Shrimp',  hint: 'sees too much' },
    ]
  },
  movies: {
    name: 'Movies', emoji: '🎬', color: '#8b5cf6',
    words: [
      { word: 'Titanic',          hint: 'didn\'t have to end that way' },
      { word: 'Avatar',           hint: 'very blue' },
      { word: 'Frozen',           hint: 'let it go' },
      { word: 'Inception',        hint: 'dream within a dream' },
      { word: 'Interstellar',     hint: 'time gets weird' },
      { word: 'The Lion King',    hint: 'circle of life' },
      { word: 'Parasite',         hint: 'two families, one house' },
      { word: 'Jurassic Park',    hint: 'bad idea, great movie' },
      { word: 'The Matrix',       hint: 'choose a pill' },
      { word: 'Home Alone',       hint: 'kid vs. criminals' },
      { word: 'Shrek',            hint: 'layers' },
      { word: 'The Dark Knight',  hint: 'why so serious' },
      { word: 'Toy Story',        hint: 'alive when you\'re not looking' },
      { word: 'Avengers',         hint: 'team effort' },
      { word: 'Get Out',          hint: 'run' },
    ]
  },
  sports: {
    name: 'Sports', emoji: '⚽', color: '#22c55e',
    words: [
      { word: 'Tennis',        hint: 'love means nothing here' },
      { word: 'Basketball',    hint: 'tall advantage' },
      { word: 'Swimming',      hint: 'hair is ruined after' },
      { word: 'Skateboarding', hint: 'painful learning curve' },
      { word: 'Boxing',        hint: 'very personal' },
      { word: 'Golf',          hint: 'quiet crowds' },
      { word: 'Archery',       hint: 'one shot' },
      { word: 'Surfing',       hint: 'at nature\'s mercy' },
      { word: 'Gymnastics',    hint: 'judged harshly' },
      { word: 'Rock Climbing', hint: 'don\'t look down' },
      { word: 'Badminton',     hint: 'feathered projectile' },
      { word: 'Fencing',       hint: 'fancy sword fight' },
      { word: 'Volleyball',    hint: 'keep it off the floor' },
      { word: 'Marathon',      hint: 'why would you' },
      { word: 'Weightlifting', hint: 'loud grunting required' },
    ]
  },
  places: {
    name: 'Places', emoji: '🗺️', color: '#06b6d4',
    words: [
      { word: 'Paris',               hint: 'overrated and beautiful' },
      { word: 'Tokyo',               hint: 'always busy' },
      { word: 'Antarctica',          hint: 'no tourists, no thanks' },
      { word: 'Las Vegas',           hint: 'what happens here...' },
      { word: 'Amazon Rainforest',   hint: 'stay on the path' },
      { word: 'Times Square',        hint: 'only tourists go there' },
      { word: 'Great Barrier Reef',  hint: 'fading fast' },
      { word: 'Sahara Desert',       hint: 'bring water' },
      { word: 'Machu Picchu',        hint: 'worth the hike' },
      { word: 'Grand Canyon',        hint: 'big hole' },
      { word: 'Niagara Falls',       hint: 'honeymoon classic' },
      { word: 'Colosseum',           hint: 'ancient entertainment' },
      { word: 'Dubai',               hint: 'too much money' },
      { word: 'Yellowstone',         hint: 'don\'t touch the hot stuff' },
      { word: 'Great Wall of China', hint: 'very long walk' },
    ]
  },
  tech: {
    name: 'Tech', emoji: '💻', color: '#3b82f6',
    words: [
      { word: 'iPhone',          hint: 'expensive loyalty' },
      { word: 'Bitcoin',         hint: 'invisible money' },
      { word: 'Netflix',         hint: 'one more episode' },
      { word: 'Zoom',            hint: 'you\'re on mute' },
      { word: 'ChatGPT',         hint: 'knows everything, kind of' },
      { word: 'Google Maps',     hint: 'recalculating...' },
      { word: 'Spotify',         hint: 'wrapped reveals too much' },
      { word: 'USB Drive',       hint: 'wrong way every time' },
      { word: 'Password',        hint: 'forgot again' },
      { word: 'Wi-Fi',           hint: 'first thing you ask for' },
      { word: 'QR Code',         hint: 'point and hope' },
      { word: 'Virtual Reality', hint: 'looks silly from outside' },
      { word: 'Self-Driving Car',hint: 'trust issues' },
      { word: '3D Printer',      hint: 'slow magic' },
      { word: 'Smartwatch',      hint: 'wrist guilt' },
    ]
  },
  nature: {
    name: 'Nature', emoji: '🌋', color: '#ef4444',
    words: [
      { word: 'Volcano',          hint: 'angry mountain' },
      { word: 'Rainbow',          hint: 'brief reward' },
      { word: 'Hurricane',        hint: 'calm in the middle' },
      { word: 'Northern Lights',  hint: 'worth the cold' },
      { word: 'Avalanche',        hint: 'don\'t yell' },
      { word: 'Tornado',          hint: 'spinning exit' },
      { word: 'Coral Reef',       hint: 'underwater city' },
      { word: 'Glacier',          hint: 'moving slow, melting fast' },
      { word: 'Geyser',           hint: 'nature\'s alarm clock' },
      { word: 'Quicksand',        hint: 'fight it and lose' },
      { word: 'Tsunami',          hint: 'run uphill' },
      { word: 'Solar Eclipse',    hint: 'don\'t stare' },
      { word: 'Black Hole',       hint: 'nothing escapes' },
      { word: 'Bioluminescence',  hint: 'glows in the dark' },
      { word: 'Thunderstorm',     hint: 'unplugged' },
    ]
  },
  popculture: {
    name: 'Pop Culture', emoji: '🎭', color: '#ec4899',
    words: [
      { word: 'Batman',           hint: 'rich and angry' },
      { word: 'Harry Potter',     hint: 'chosen one problems' },
      { word: 'SpongeBob',        hint: 'very optimistic' },
      { word: 'Taylor Swift',     hint: 'she wrote a song about you' },
      { word: 'Minecraft',        hint: 'square everything' },
      { word: 'Fortnite',         hint: 'dances after winning' },
      { word: 'The Simpsons',     hint: 'predicted everything' },
      { word: 'TikTok',           hint: '15 second attention span' },
      { word: 'Stranger Things',  hint: 'upside down problems' },
      { word: 'Squid Game',       hint: 'childhood games, adult stakes' },
      { word: 'Beyoncé',          hint: 'flawless' },
      { word: 'BTS',              hint: 'very devoted fanbase' },
      { word: 'Among Us',         hint: 'trust no one' },
      { word: 'Wordle',           hint: 'morning ritual' },
      { word: 'Barbie',           hint: 'everything is pink' },
    ]
  },
  music: {
    name: 'Music', emoji: '🎵', color: '#a855f7',
    words: [
      { word: 'Guitar',         hint: 'campfire essential' },
      { word: 'Piano',          hint: 'mom made you learn it' },
      { word: 'Drum Kit',       hint: 'neighbors hate it' },
      { word: 'Vinyl Record',   hint: 'hipster approved' },
      { word: 'Microphone',     hint: 'don\'t drop it' },
      { word: 'Music Festival', hint: 'muddy and magical' },
      { word: 'Headphones',     hint: 'do not disturb' },
      { word: 'Concert',        hint: 'hearing loss included' },
      { word: 'DJ',             hint: 'technically didn\'t play anything' },
      { word: 'Karaoke',        hint: 'liquid courage required' },
      { word: 'Music Video',    hint: 'story makes no sense' },
      { word: 'Orchestra',      hint: 'everyone follows one person' },
      { word: 'Rap Battle',     hint: 'words as weapons' },
      { word: 'Bass Guitar',    hint: 'felt more than heard' },
      { word: 'Album',          hint: 'listened once, became obsessed' },
    ]
  },
  tvshows: {
    name: 'TV Shows', emoji: '📺', color: '#0ea5e9',
    words: [
      { word: 'Breaking Bad',    hint: 'mild-mannered to menacing' },
      { word: 'Game of Thrones', hint: 'nobody is safe' },
      { word: 'Friends',         hint: 'could\'ve been on time' },
      { word: 'The Office',      hint: 'the camera catches everything' },
      { word: 'Black Mirror',    hint: 'phones are the villain' },
      { word: 'The Crown',       hint: 'duty over everything' },
      { word: 'Succession',      hint: 'money doesn\'t buy happiness' },
      { word: 'Seinfeld',        hint: 'about nothing' },
      { word: 'Euphoria',        hint: 'glitter hides the pain' },
      { word: 'Grey\'s Anatomy', hint: 'everyone dates their coworkers' },
      { word: 'Lost',            hint: 'more questions than answers' },
      { word: 'Prison Break',    hint: 'extreme planning' },
      { word: 'Peaky Blinders',  hint: 'hat with an edge' },
      { word: 'Ted Lasso',       hint: 'believe' },
      { word: 'The Wire',        hint: 'no good guys, no bad guys' },
    ]
  },
  science: {
    name: 'Science', emoji: '🔬', color: '#10b981',
    words: [
      { word: 'DNA',            hint: 'your personal barcode' },
      { word: 'Black Hole',     hint: 'no exit' },
      { word: 'Atom',           hint: 'mostly empty space' },
      { word: 'Gravity',        hint: 'you can\'t escape it' },
      { word: 'Evolution',      hint: 'slow upgrade' },
      { word: 'Photosynthesis', hint: 'plants eating sunlight' },
      { word: 'Vaccine',        hint: 'practice run for your immune system' },
      { word: 'Telescope',      hint: 'looking back in time' },
      { word: 'Periodic Table', hint: 'organized chaos' },
      { word: 'Cloning',        hint: 'copy-paste, but biological' },
      { word: 'Wormhole',       hint: 'shortcut through space' },
      { word: 'Big Bang',       hint: 'everything from nothing' },
      { word: 'Quantum Physics',hint: 'both true until you check' },
      { word: 'Ecosystem',      hint: 'everything depends on everything' },
      { word: 'Relativity',     hint: 'time is flexible' },
    ]
  },
  careers: {
    name: 'Careers', emoji: '💼', color: '#f59e0b',
    words: [
      { word: 'Astronaut',        hint: 'very long commute' },
      { word: 'Chef',             hint: 'never eats their own food' },
      { word: 'Surgeon',          hint: 'no second chances' },
      { word: 'Firefighter',      hint: 'runs toward it' },
      { word: 'Archaeologist',    hint: 'patience of centuries' },
      { word: 'Pilot',            hint: 'autopilot does most of it' },
      { word: 'Lawyer',           hint: 'technically not lying' },
      { word: 'Hacker',           hint: 'hoodie, dark room' },
      { word: 'Magician',         hint: 'never reveals the secret' },
      { word: 'Lifeguard',        hint: 'mostly watching' },
      { word: 'Detective',        hint: 'trust no alibi' },
      { word: 'Architect',        hint: 'lives on paper first' },
      { word: 'Therapist',        hint: 'knows everything, says little' },
      { word: 'Comedian',         hint: 'crying on the inside' },
      { word: 'Marine Biologist', hint: 'the ocean is their office' },
    ]
  },
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const rooms = {};

function pickRandom(categoryIds) {
  const id    = categoryIds[Math.floor(Math.random() * categoryIds.length)];
  const cat   = LIBRARY[id];
  const entry = cat.words[Math.floor(Math.random() * cat.words.length)];
  return { cat, entry };
}

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms[code]);
  return code;
}

function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return 'localhost';
}

const PORT     = process.env.PORT || 3000;
const LOCAL_IP = getLocalIP();

// ── Static files — only serve the public/ folder, nothing else ───────────────
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/categories', (_req, res) => {
  res.json(Object.entries(LIBRARY).map(([id, c]) => ({
    id, name: c.name, emoji: c.emoji, color: c.color, wordCount: c.words.length,
  })));
});

// Catch-all: any unrecognised route returns 404 (no directory listing, no leaks)
app.use((_req, res) => res.status(404).send('Not found'));

// ── Limits ────────────────────────────────────────────────────────────────────
const MAX_ROOMS       = 20;   // total concurrent rooms
const MAX_SOCKETS     = 100;  // total concurrent connections

// ── Helpers ───────────────────────────────────────────────────────────────────
function sanitize(str, maxLen = 30) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLen).replace(/[<>"']/g, '');
}

// ── Socket.io ─────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  // Hard cap on total simultaneous connections
  if (io.engine.clientsCount > MAX_SOCKETS) {
    socket.disconnect(true);
    return;
  }

  socket.on('create-room', ({ allowedCategories, hostName }) => {
    if (Object.keys(rooms).length >= MAX_ROOMS) {
      socket.emit('error', { message: 'Server is at capacity. Try again later.' });
      return;
    }

    const pool = (Array.isArray(allowedCategories) ? allowedCategories : Object.keys(LIBRARY))
      .filter(id => typeof id === 'string' && LIBRARY[id])
      .slice(0, 12); // can't send more category ids than exist
    if (!pool.length) { socket.emit('error', { message: 'No valid categories selected.' }); return; }

    const { cat, entry } = pickRandom(pool);
    const code = generateCode();

    rooms[code] = {
      code,
      hostSocketId: socket.id,
      allowedCategories: pool,
      category: cat.name,
      categoryEmoji: cat.emoji,
      word: entry.word,
      hint: entry.hint,
      players: [{ id: socket.id, name: hostName || 'Host', isHost: true }],
      status: 'waiting',
    };

    socket.join(code);
    socket.emit('room-created', {
      code, ip: LOCAL_IP, port: PORT,
      category: cat.name, categoryEmoji: cat.emoji,
      players: rooms[code].players,
    });
  });

  socket.on('join-room', ({ code, playerName }) => {
    const safeCode = sanitize(code, 4).toUpperCase();
    const room = rooms[safeCode];
    if (!room)                     { socket.emit('error', { message: 'Room not found — double-check the code.' }); return; }
    if (room.status !== 'waiting') { socket.emit('error', { message: 'This game has already started.' }); return; }
    if (room.players.length >= 10) { socket.emit('error', { message: 'Room is full (max 10 players).' }); return; }

    const name = sanitize(playerName) || `Player ${room.players.length + 1}`;
    room.players.push({ id: socket.id, name, isHost: false });
    socket.join(room.code);

    io.to(room.code).emit('lobby-update', { players: room.players });
    socket.emit('room-joined', {
      code: room.code, category: room.category,
      categoryEmoji: room.categoryEmoji, players: room.players,
    });
  });

  socket.on('start-game', ({ code }) => {
    const room = rooms[code];
    if (!room || room.hostSocketId !== socket.id) return;
    if (room.players.length < 2) { socket.emit('error', { message: 'Need at least 2 players to start.' }); return; }

    room.status = 'playing';
    const imposterIdx = Math.floor(Math.random() * room.players.length);

    room.players.forEach((player, idx) => {
      const isImposter = idx === imposterIdx;
      io.to(player.id).emit('game-started', {
        isImposter,
        playerName: player.name,
        word:     isImposter ? null      : room.word,
        category: room.category,
        hint:     isImposter ? room.hint : null,
        playerCount: room.players.length,
      });
    });
  });

  socket.on('play-again', ({ code }) => {
    const room = rooms[code];
    if (!room || room.hostSocketId !== socket.id) return;

    const { cat, entry } = pickRandom(room.allowedCategories);
    room.category      = cat.name;
    room.categoryEmoji = cat.emoji;
    room.word          = entry.word;
    room.hint          = entry.hint;
    room.status        = 'waiting';

    io.to(code).emit('game-reset', {
      code, category: room.category,
      categoryEmoji: room.categoryEmoji,
      players: room.players,
    });
  });

  socket.on('close-room', ({ code }) => {
    const room = rooms[code];
    if (!room || room.hostSocketId !== socket.id) return;
    io.to(code).emit('room-closed', { message: 'The host closed the room.' });
    delete rooms[code];
  });

  socket.on('leave-room', ({ code }) => {
    const room = rooms[code];
    if (!room) return;
    const idx = room.players.findIndex(p => p.id === socket.id);
    if (idx !== -1) room.players.splice(idx, 1);
    socket.leave(code);
    if (room.players.length === 0) {
      delete rooms[code];
    } else {
      if (room.hostSocketId === socket.id) {
        room.hostSocketId       = room.players[0].id;
        room.players[0].isHost  = true;
      }
      io.to(code).emit('lobby-update', { players: room.players });
    }
  });

  socket.on('disconnecting', () => {
    for (const code of socket.rooms) {
      const room = rooms[code];
      if (!room) continue;
      const idx = room.players.findIndex(p => p.id === socket.id);
      if (idx === -1) continue;
      room.players.splice(idx, 1);
      if (room.players.length === 0) {
        delete rooms[code];
      } else {
        if (room.hostSocketId === socket.id) {
          room.hostSocketId       = room.players[0].id;
          room.players[0].isHost  = true;
        }
        io.to(code).emit('lobby-update', { players: room.players });
      }
    }
  });
});

httpServer.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌  Port ${PORT} is already in use.\n`);
    console.error(`   Run this to free it:  lsof -ti:${PORT} | xargs kill -9\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log('\n🎮  Imposter Game Server\n');
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://${LOCAL_IP}:${PORT}`);
  console.log('\n   Share the Network URL with players on the same Wi-Fi.\n');
});
