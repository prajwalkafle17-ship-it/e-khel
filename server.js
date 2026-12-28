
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
        gameClass: 'valorant',

        schedule: [
            { event: 'Registration Opens', date: 'Dec 10, 2026' },
            { event: 'Registration Closes', date: 'Dec 20, 2026' },
            { event: 'Group Stage', date: 'Dec 22, 2026' },
            { event: 'Grand Final', date: 'Dec 24, 2026' }
        ],

        teams: [
            'Team Alpha',
            'Team Phoenix',
            'Team Legends',
            'Team Warriors'
        ]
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
        gameClass: 'cs',

        schedule: [
            { event: 'Registration Opens', date: 'Dec 05, 2026' },
            { event: 'Registration Closes', date: 'Dec 15, 2026' },
            { event: 'Group Stage', date: 'Dec 17, 2026' },
            { event: 'Grand Final', date: 'Dec 19, 2026' }
        ],

        teams: [
            'CS Warriors',
            'Elite Five',
            'Night Raiders',
            'Cyber Squad'
        ]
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
        gameClass: 'dota',

        schedule: [
            { event: 'Registration Opens', date: 'Dec 15, 2026' },
            { event: 'Registration Closes', date: 'Dec 27, 2026' },
            { event: 'Group Stage', date: 'Dec 28, 2026' },
            { event: 'Grand Final', date: 'Dec 30, 2026' }
        ],

        teams: [
            'Ancient Guardians',
            'Dire Wolves',
            'Radiant Stars',
            'The Invincibles'
        ]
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
        gameClass: 'rocket',

        schedule: [
            { event: 'Registration Opens', date: 'Dec 20, 2026' },
            { event: 'Registration Closes', date: 'Jan 02, 2027' },
            { event: 'Qualification Matches', date: 'Jan 04, 2027' },
            { event: 'Grand Final', date: 'Jan 06, 2027' }
        ],

        teams: [
            'Rocket Riders',
            'Turbo United',
            'Goal Hunters',
            'Aerial Kings'
        ]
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
        gameClass: 'bgmi',

        schedule: [
            { event: 'Registration Opens', date: 'Dec 25, 2026' },
            { event: 'Registration Closes', date: 'Jan 08, 2027' },
            { event: 'Qualifier Matches', date: 'Jan 10, 2027' },
            { event: 'Final Match', date: 'Jan 12, 2027' }
        ],

        teams: [
            'Battleground Kings',
            'Squad X',
            'Final Circle',
            'Chicken Dinner'
        ]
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
        gameClass: 'valorant',

        schedule: [
            { event: 'Registration Opens', date: 'Jan 01, 2027' },
            { event: 'Registration Closes', date: 'Jan 13, 2027' },
            { event: 'Qualifier Matches', date: 'Jan 15, 2027' },
            { event: 'Final Duel', date: 'Jan 16, 2027' }
        ],

        teams: [
            'Shadow',
            'Phantom',
            'Reaper',
            'Viper'
        ]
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

// Dynamic Tournament Details route
app.get('/tournaments/:id', (req, res) => {
    const tournamentId = Number(req.params.id);

    const tournament = tournaments.find(
        item => item.id === tournamentId
    );

    if (!tournament) {
        return res.status(404).send('Tournament not found');
    }

    res.render('tournament-details', {
        tournament: tournament
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`E-KHEL server running at http://localhost:${PORT}`);
});
