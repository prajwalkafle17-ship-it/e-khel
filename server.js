
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import session from 'express-session';

import Tournament from './models/Tournament.js';
import TournamentSchedule from './models/TournamentSchedule.js';
import TournamentTeam from './models/TournamentTeam.js';

// Tournament model relationships
Tournament.hasMany(TournamentSchedule, {
    foreignKey: 'tournament_id',
    as: 'schedules'
});

TournamentSchedule.belongsTo(Tournament, {
    foreignKey: 'tournament_id'
});

Tournament.hasMany(TournamentTeam, {
    foreignKey: 'tournament_id',
    as: 'teams'
});

TournamentTeam.belongsTo(Tournament, {
    foreignKey: 'tournament_id'
});

const app = express();

const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Handle form submissions
app.use(express.urlencoded({ extended: true }));

// Configure user sessions
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// Make session data available to EJS
app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

// Check whether the user is logged in
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }

    next();
}

// Check whether the user has an allowed role
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.session.userId) {
            return res.redirect('/login');
        }

        if (!allowedRoles.includes(req.session.userRole)) {
            return res.status(403).send('Access denied. You do not have permission to view this page.');
        }

        next();
    };
}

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

// Store tournament registrations temporarily
const registrations = [];

// Display registration form with an error message and previous data
function showRegistrationError(res, tournamentId, message, formData = {}) {
    const tournament = tournaments.find(
        item => item.id === tournamentId
    );

    if (!tournament) {
        return res.status(404).send('Tournament not found');
    }

    return res.status(400).render('tournament-register', {
        tournament: tournament,
        errorMessage: message,
        formData: formData
    });
}

// Display separate error page for full tournaments
function showFullRegistrationError(res, tournamentId, message) {
    return res.status(400).render('registration-error', {
        tournamentId: tournamentId,
        message: message,
        formData: {}
    });
}

// Homepage route
app.get('/', (req, res) => {
    res.render('index', {
        session: req.session
    });
});

// Login page route
app.get('/login', (req, res) => {
    res.render('login', {
        errorMessage: '',
        successMessage: '',
        email: ''
    });
});

// Handle user login
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const cleanedEmail =
            typeof email === 'string' ? email.trim().toLowerCase() : '';

        // Check required fields
        if (!cleanedEmail || typeof password !== 'string' || !password) {
            return res.status(400).render('login', {
                errorMessage: 'Please enter your email and password.',
                successMessage: '',
                email: cleanedEmail
            });
        }

        // Find user by email
        const user = await User.findOne({
            where: { email: cleanedEmail }
        });

        // Check whether account exists
        if (!user) {
            return res.status(401).render('login', {
                errorMessage: 'Invalid email or password.',
                successMessage: '',
                email: cleanedEmail
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).render('login', {
                errorMessage: 'Invalid email or password.',
                successMessage: '',
                email: cleanedEmail
            });
        }

        // Regenerate session after successful login
        req.session.regenerate((error) => {
            if (error) {
                console.error('Session regeneration error:', error);

                return res.status(500).render('login', {
                    errorMessage: 'Unable to log in. Please try again.',
                    successMessage: '',
                    email: cleanedEmail
                });
            }

            // Store user information in session
            req.session.userId = user.id;
            req.session.userName = user.full_name;
            req.session.userEmail = user.email;
            req.session.userRole = user.role;

            // Redirect after successful login
            return res.redirect('/');
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).render('login', {
            errorMessage: 'Something went wrong. Please try again.',
            successMessage: '',
            email: ''
        });
    }
});

// Logout route
app.get('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);
            return res.status(500).send('Unable to log out.');
        }

        res.clearCookie('connect.sid');
        return res.redirect('/');
    });
});

// Registration page route
app.get('/register', (req, res) => {
    res.render('register');
});

// Handle user registration form submission
app.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        // Clean submitted values
        const cleanedFullName =
            typeof fullName === 'string' ? fullName.trim() : '';

        const cleanedEmail =
            typeof email === 'string' ? email.trim().toLowerCase() : '';

        // Check required fields
        if (!cleanedFullName || !cleanedEmail || !password || !role) {
            return res.status(400).render('register', {
                errorMessage: 'Please complete all fields.',
                successMessage: ''
            });
        }

        // Validate full name
        if (cleanedFullName.length > 100) {
            return res.status(400).render('register', {
                errorMessage: 'Full name must not exceed 100 characters.',
                successMessage: ''
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanedEmail)) {
            return res.status(400).render('register', {
                errorMessage: 'Please enter a valid email address.',
                successMessage: ''
            });
        }

        // Validate password
        if (password.length < 8 || !/\d/.test(password)) {
            return res.status(400).render('register', {
                errorMessage: 'Password must contain at least 8 characters and one number.',
                successMessage: ''
            });
        }

        // Allow only public registration roles
        const allowedRoles = ['player', 'organizer', 'spectator'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).render('register', {
                errorMessage: 'Invalid account role selected.',
                successMessage: ''
            });
        }

        // Check whether email already exists
        const existingUser = await User.findOne({
            where: { email: cleanedEmail }
        });

        if (existingUser) {
            return res.status(409).render('register', {
                errorMessage: 'This email address is already registered.',
                successMessage: ''
            });
        }

        // Hash password before storing it
        const passwordHash = await bcrypt.hash(password, 12);

        // Create new user in MySQL
        await User.create({
            full_name: cleanedFullName,
            email: cleanedEmail,
            password_hash: passwordHash,
            role: role
        });

        // Show registration success
        return res.status(201).render('register', {
            errorMessage: '',
            successMessage: 'Your account has been created successfully. You can now sign in.'
        });

    } catch (error) {
        console.error('Registration error:', error);

        // Handle duplicate email database error
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).render('register', {
                errorMessage: 'This email address is already registered.',
                successMessage: ''
            });
        }

        return res.status(500).render('register', {
            errorMessage: 'Something went wrong during registration. Please try again.',
            successMessage: ''
        });
    }
});

// Tournament listing route (login required)
app.get('/tournaments', requireLogin, async (req, res) => {
    try {
        // Fetch tournaments from MySQL
        const tournamentRecords = await Tournament.findAll({
            order: [['id', 'ASC']]
        });

        // Convert database records into the format used by EJS
        const tournaments = tournamentRecords.map(tournament => {
            const statusLabels = {
                open: 'Registration Open',
                live: 'LIVE NOW',
                closing: 'Closing Soon',
                upcoming: 'Upcoming',
                completed: 'Completed'
            };

            return {
                id: tournament.id,
                title: tournament.title,
                game: tournament.game,
                format: tournament.format,

                date: new Date(
                    `${tournament.tournament_date}T00:00:00`
                ).toLocaleDateString('en-US', {
                    month: 'short',
                    day: '2-digit',
                    year: 'numeric'
                }),

                registered: tournament.registered,
                capacity: tournament.capacity,
                status: tournament.status,
                statusLabel: statusLabels[tournament.status],
                gameClass: tournament.game_class
            };
        });

        // Render tournament listing page
        res.render('tournaments', {
            tournaments: tournaments
        });

    } catch (error) {
        console.error('Tournament listing error:', error);
        res.status(500).send('Unable to load tournaments.');
    }
});

// Tournament registration page route
app.get('/tournaments/:id/register', requireRole('player'), (req, res) => {
    const tournamentId = Number(req.params.id);

    const tournament = tournaments.find(
        item => item.id === tournamentId
    );

    if (!tournament) {
        return res.status(404).send('Tournament not found');
    }

    if (tournament.registered >= tournament.capacity) {
        return showFullRegistrationError(
            res,
            tournamentId,
            'Tournament registration is currently full.'
        );
    }

    res.render('tournament-register', {
        tournament: tournament,
        formData: {},
        errorMessage: ''
    });
});

// Handle tournament registration form submission
app.post('/tournaments/:id/register', requireRole('player'), (req, res) => {
    const tournamentId = Number(req.params.id);

    const tournament = tournaments.find(
        item => item.id === tournamentId
    );

    if (!tournament) {
        return res.status(404).send('Tournament not found');
    }

    if (tournament.registered >= tournament.capacity) {
        return showFullRegistrationError(
            res,
            tournamentId,
            'Tournament registration is currently full.'
        );
    }

    const {
        captainName,
        email,
        phone,
        teamName,
        gameId,
        teamMembers,
        terms
    } = req.body;

    // Clean submitted values
    const cleanedCaptainName = typeof captainName === 'string' ? captainName.trim() : '';
    const cleanedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanedPhone = typeof phone === 'string' ? phone.replace(/[\s-]/g, '') : '';
    const cleanedTeamName = typeof teamName === 'string' ? teamName.trim() : '';
    const cleanedGameId = typeof gameId === 'string' ? gameId.trim() : '';
    const cleanedTeamMembers = typeof teamMembers === 'string' ? teamMembers.trim() : '';

    // Validate required fields
    if (
        !cleanedCaptainName ||
        !cleanedEmail ||
        !cleanedPhone ||
        !cleanedTeamName ||
        !cleanedGameId ||
        terms !== 'accepted'
    ) {
        return showRegistrationError(
            res,
            tournamentId,
            'Please complete all required fields.',
            req.body
        );
    }

    // Validate captain name
    const captainNamePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

    if (!captainNamePattern.test(cleanedCaptainName)) {
        return showRegistrationError(
            res,
            tournamentId,
            'Please enter a valid captain name using letters only.',
            req.body
        );
    }

    // Validate team name
    const teamNamePattern = /^(?=.*[A-Za-z])[A-Za-z0-9]+(?:[ '-][A-Za-z0-9]+)*$/;

    if (!teamNamePattern.test(cleanedTeamName)) {
        return showRegistrationError(
            res,
            tournamentId,
            'Please enter a valid team name containing at least one letter.',
            req.body
        );
    }

    // Validate Game ID
    const gameIdPattern = /^[A-Za-z0-9_-]{3,30}$/;

    if (!gameIdPattern.test(cleanedGameId)) {
        return showRegistrationError(
            res,
            tournamentId,
            'Please enter a valid Game ID (3-30 characters, letters, numbers, underscores, or hyphens only).',
            req.body
        );
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanedEmail)) {
        return showRegistrationError(
            res,
            tournamentId,
            'Please enter a valid email address.',
            req.body
        );
    }

    // Validate Nepalese phone number
    const phonePattern = /^(?:\+977)?9[678]\d{8}$/;

    if (!phonePattern.test(cleanedPhone)) {
        return showRegistrationError(
            res,
            tournamentId,
            'Please enter a valid Nepalese mobile number.',
            req.body
        );
    }

    // Determine required team size
    const teamSizes = {
        '5V5': 5,
        '3V3': 3,
        'SQUADS': 4,
        '1V1': 1
    };

    const requiredTeamSize = teamSizes[tournament.format];

    if (!requiredTeamSize) {
        return showRegistrationError(
            res,
            tournamentId,
            'Invalid tournament format.',
            req.body
        );
    }

    // Convert team member input into an array
    const teamMemberList = cleanedTeamMembers
        ? cleanedTeamMembers.split(/[,\n]+/).map(member => member.trim()).filter(Boolean)
        : [];

    // Validate number of additional team members
    const requiredAdditionalMembers = requiredTeamSize - 1;

    if (teamMemberList.length !== requiredAdditionalMembers) {
        return showRegistrationError(
            res,
            tournamentId,
            `This ${tournament.format} tournament requires ${requiredAdditionalMembers} additional team member(s), excluding the captain.`,
            req.body
        );
    }

    // Validate individual team member names
    const memberNamePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

    for (const member of teamMemberList) {
        if (!memberNamePattern.test(member)) {
            return showRegistrationError(
                res,
                tournamentId,
                'Please enter valid team member names using letters only.',
                req.body
            );
        }
    }

    // Check duplicate names within the team, including captain
    const allTeamNames = [
        cleanedCaptainName,
        ...teamMemberList
    ].map(name => name.toLowerCase());

    const uniqueTeamNames = new Set(allTeamNames);

    if (uniqueTeamNames.size !== allTeamNames.length) {
        return showRegistrationError(
            res,
            tournamentId,
            'Duplicate player names are not allowed. Each team member must have a different name.',
            req.body
        );
    }

    // Check duplicate team name in the same tournament
    const normalizedTeamName = cleanedTeamName.toLowerCase().replace(/\s+/g, ' ');

    const duplicateTeam = registrations.find(registration =>
        registration.tournamentId === tournament.id &&
        registration.teamName.toLowerCase().replace(/\s+/g, ' ') === normalizedTeamName
    );

    if (duplicateTeam) {
        return showRegistrationError(
            res,
            tournamentId,
            'This team name is already registered in this tournament. Please choose another team name.',
            req.body
        );
    }

    // Check duplicate registration
    const duplicateRegistration = registrations.find(registration =>
        registration.tournamentId === tournament.id &&
        (
            registration.email === cleanedEmail ||
            registration.gameId.toLowerCase() === cleanedGameId.toLowerCase()
        )
    );

    if (duplicateRegistration) {
        return showRegistrationError(
            res,
            tournamentId,
            'You have already registered for this tournament using this email or Game ID.',
            req.body
        );
    }

    // Store registration temporarily
    const registration = {
        id: registrations.length + 1,
        tournamentId: tournament.id,
        tournamentName: tournament.title,
        captainName: cleanedCaptainName,
        email: cleanedEmail,
        phone: cleanedPhone,
        teamName: cleanedTeamName,
        gameId: cleanedGameId,
        teamMembers: teamMemberList,
        registeredAt: new Date()
    };

    registrations.push(registration);

    // Update registered count
    tournament.registered += 1;

    // Show confirmation page
    res.render('registration-success', {
        tournament: tournament,
        registration: registration
    });
});

// Dynamic tournament details route
app.get('/tournaments/:id', requireLogin, async (req, res) => {
    try {
        const tournamentId = Number(req.params.id);

        // Validate tournament ID
        if (!Number.isInteger(tournamentId) || tournamentId <= 0) {
            return res.status(404).send('Tournament not found');
        }

        // Fetch tournament with schedules and teams from MySQL
        const tournamentRecord = await Tournament.findByPk(
            tournamentId,
            {
                include: [
                    {
                        model: TournamentSchedule,
                        as: 'schedules'
                    },
                    {
                        model: TournamentTeam,
                        as: 'teams'
                    }
                ]
            }
        );

        // Check whether tournament exists
        if (!tournamentRecord) {
            return res.status(404).send('Tournament not found');
        }

        // Convert database record into the format used by EJS
        const statusLabels = {
            open: 'Registration Open',
            live: 'LIVE NOW',
            closing: 'Closing Soon',
            upcoming: 'Upcoming',
            completed: 'Completed'
        };

        const formatDate = (date) => {
            return new Date(`${date}T00:00:00`).toLocaleDateString(
                'en-US',
                {
                    month: 'short',
                    day: '2-digit',
                    year: 'numeric'
                }
            );
        };

        const tournament = {
            id: tournamentRecord.id,
            title: tournamentRecord.title,
            game: tournamentRecord.game,
            format: tournamentRecord.format,
            date: formatDate(tournamentRecord.tournament_date),
            registered: tournamentRecord.registered,
            capacity: tournamentRecord.capacity,
            status: tournamentRecord.status,
            statusLabel: statusLabels[tournamentRecord.status],
            gameClass: tournamentRecord.game_class,

            // Tournament schedules
            schedule: tournamentRecord.schedules
                .sort((a, b) => a.id - b.id)
                .map(item => ({
                    event: item.event,
                    date: formatDate(item.event_date)
                })),

            // Registered teams
            teams: tournamentRecord.teams
                .sort((a, b) => a.id - b.id)
                .map(team => team.team_name)
        };

        // Render tournament details page
        res.render('tournament-details', {
            tournament: tournament
        });

    } catch (error) {
        console.error('Tournament details error:', error);
        res.status(500).send('Unable to load tournament details.');
    }
});
// Check server startup
console.log('About to start E-KHEL server...');

// Start server
app.listen(PORT, () => {
    console.log(`E-KHEL server running at http://localhost:${PORT}`);
});
