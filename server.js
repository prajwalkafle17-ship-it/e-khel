
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Sample tournament data
const tournaments = [
    {
        id: 1,
        title: 'Valorant Campus Cup 2026',
        game: 'Valorant',
        format: '5V5',
        date: 'Dec 22, 2026',
        registered: 24,
        capacity: 32,
        status: 'open',
        statusLabel: 'Registration Open',
        gameClass: 'valorant'
    },
    {
        id: 2,
        title: 'CS2 Winter Collegiate Open',
        game: 'Counter-Strike 2',
        format: '5V5',
        date: 'Dec 17, 2026',
        registered: 16,
        capacity: 16,
        status: 'live',
        statusLabel: 'LIVE NOW',
        gameClass: 'cs'
    },
    {
        id: 3,
        title: 'Dota 2 University Masters',
        game: 'Dota 2',
        format: '5V5',
        date: 'Dec 28, 2026',
        registered: 14,
        capacity: 16,
        status: 'closing',
        statusLabel: 'Closing Soon',
        gameClass: 'dota'
    },
    {
        id: 4,
        title: 'Rocket League Varsity Series',
        game: 'Rocket League',
        format: '3V3',
        date: 'Jan 04, 2027',
        registered: 12,
        capacity: 24,
        status: 'open',
        statusLabel: 'Registration Open',
        gameClass: 'rocket'
    },
    {
        id: 5,
        title: 'BGMI Inter-College Showdown',
        game: 'BGMI',
        format: 'SQUADS',
        date: 'Jan 10, 2027',
        registered: 18,
        capacity: 25,
        status: 'open',
        statusLabel: 'Registration Open',
        gameClass: 'bgmi'
    },
    {
        id: 6,
        title: 'Valorant Duelist Skirmish',
        game: 'Valorant',
        format: '1V1',
        date: 'Jan 15, 2027',
        registered: 30,
        capacity: 64,
        status: 'upcoming',
        statusLabel: 'Upcoming',
        gameClass: 'valorant'
    }
];

// Homepage route
app.get('/', (req, res) => {
    res.render('index');
});

// Login page route
app.get('/login', (req, res) => {
    res.render('login');
});

// Registration page route
app.get('/register', (req, res) => {
    res.render('register');
});

// Tournament Listing route
app.get('/tournaments', (req, res) => {
    res.render('tournaments', {
        tournaments: tournaments
    });
});

// Tournament Details route
app.get('/tournament-details', (req, res) => {
    res.render('tournament-details');
});

// Start server
app.listen(PORT, () => {
    console.log(`E-KHEL server running at http://localhost:${PORT}`);
});
