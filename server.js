
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import session from 'express-session';

import User from './models/User.js';
import Tournament from './models/Tournament.js';
import TournamentSchedule from './models/TournamentSchedule.js';
import TournamentTeam from './models/TournamentTeam.js';
import TournamentRegistration from './models/TournamentRegistration.js';

import sequelize from './config/database.js';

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

// Tournament registration model relationships
Tournament.hasMany(TournamentRegistration, {
    foreignKey: 'tournament_id',
    as: 'registrations'
});

TournamentRegistration.belongsTo(Tournament, {
    foreignKey: 'tournament_id'
});

User.hasMany(TournamentRegistration, {
    foreignKey: 'user_id',
    as: 'tournamentRegistrations'
});

TournamentRegistration.belongsTo(User, {
    foreignKey: 'user_id'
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
            return res.status(403).send(
                'Access denied. You do not have permission to view this page.'
            );
        }

        next();
    };
}

// Format database tournament records for EJS views
function formatTournament(tournament) {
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

    return {
        id: tournament.id,
        title: tournament.title,
        game: tournament.game,
        format: tournament.format,
        date: formatDate(tournament.tournament_date),
        registered: tournament.registered,
        capacity: tournament.capacity,
        status: tournament.status,
        statusLabel: statusLabels[tournament.status],
        gameClass: tournament.game_class
    };
}

// Display registration form with an error message and previous data
async function showRegistrationError(
    res,
    tournamentId,
    message,
    formData = {}
) {
    try {
        const tournamentRecord = await Tournament.findByPk(tournamentId);

        if (!tournamentRecord) {
            return res.status(404).send('Tournament not found');
        }

        return res.status(400).render('tournament-register', {
            tournament: formatTournament(tournamentRecord),
            errorMessage: message,
            formData: formData
        });

    } catch (error) {
        console.error('Registration form error:', error);
        return res.status(500).send('Unable to load registration form.');
    }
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

        if (!cleanedEmail || typeof password !== 'string' || !password) {
            return res.status(400).render('login', {
                errorMessage: 'Please enter your email and password.',
                successMessage: '',
                email: cleanedEmail
            });
        }

        const user = await User.findOne({
            where: { email: cleanedEmail }
        });

        if (!user) {
            return res.status(401).render('login', {
                errorMessage: 'Invalid email or password.',
                successMessage: '',
                email: cleanedEmail
            });
        }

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

        req.session.regenerate((error) => {
            if (error) {
                console.error('Session regeneration error:', error);

                return res.status(500).render('login', {
                    errorMessage: 'Unable to log in. Please try again.',
                    successMessage: '',
                    email: cleanedEmail
                });
            }

            req.session.userId = user.id;
            req.session.userName = user.full_name;
            req.session.userEmail = user.email;
            req.session.userRole = user.role;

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

// User registration page route
app.get('/register', (req, res) => {
    res.render('register');
});

// Handle user registration form submission
app.post('/register', async (req, res) => {
    try {
        const { fullName, email, password, role } = req.body;

        const cleanedFullName =
            typeof fullName === 'string' ? fullName.trim() : '';

        const cleanedEmail =
            typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!cleanedFullName || !cleanedEmail || !password || !role) {
            return res.status(400).render('register', {
                errorMessage: 'Please complete all fields.',
                successMessage: ''
            });
        }

        if (cleanedFullName.length > 100) {
            return res.status(400).render('register', {
                errorMessage: 'Full name must not exceed 100 characters.',
                successMessage: ''
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanedEmail)) {
            return res.status(400).render('register', {
                errorMessage: 'Please enter a valid email address.',
                successMessage: ''
            });
        }

        if (password.length < 8 || !/\d/.test(password)) {
            return res.status(400).render('register', {
                errorMessage: 'Password must contain at least 8 characters and one number.',
                successMessage: ''
            });
        }

        const allowedRoles = ['player', 'organizer', 'spectator'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).render('register', {
                errorMessage: 'Invalid account role selected.',
                successMessage: ''
            });
        }

        const existingUser = await User.findOne({
            where: { email: cleanedEmail }
        });

        if (existingUser) {
            return res.status(409).render('register', {
                errorMessage: 'This email address is already registered.',
                successMessage: ''
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await User.create({
            full_name: cleanedFullName,
            email: cleanedEmail,
            password_hash: passwordHash,
            role: role
        });

        return res.status(201).render('register', {
            errorMessage: '',
            successMessage: 'Your account has been created successfully. You can now sign in.'
        });

    } catch (error) {
        console.error('Registration error:', error);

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
        const tournamentRecords = await Tournament.findAll({
            order: [['id', 'ASC']]
        });

        const tournaments = tournamentRecords.map(formatTournament);

        res.render('tournaments', {
            tournaments: tournaments
        });

    } catch (error) {
        console.error('Tournament listing error:', error);
        res.status(500).send('Unable to load tournaments.');
    }
});

// Tournament registration page route
app.get(
    '/tournaments/:id/register',
    requireRole('player'),
    async (req, res) => {
        try {
            const tournamentId = Number(req.params.id);

            if (!Number.isInteger(tournamentId) || tournamentId <= 0) {
                return res.status(404).send('Tournament not found');
            }

            const tournamentRecord = await Tournament.findByPk(tournamentId);

            if (!tournamentRecord) {
                return res.status(404).send('Tournament not found');
            }

            if (tournamentRecord.registered >= tournamentRecord.capacity) {
                return showFullRegistrationError(
                    res,
                    tournamentId,
                    'Tournament registration is currently full.'
                );
            }

            return res.render('tournament-register', {
                tournament: formatTournament(tournamentRecord),
                formData: {},
                errorMessage: ''
            });

        } catch (error) {
            console.error('Tournament registration page error:', error);
            res.status(500).send('Unable to load tournament registration.');
        }
    }
);

// Handle tournament registration form submission
app.post(
    '/tournaments/:id/register',
    requireRole('player'),
    async (req, res) => {
        try {
            const tournamentId = Number(req.params.id);

            if (!Number.isInteger(tournamentId) || tournamentId <= 0) {
                return res.status(404).send('Tournament not found');
            }

            const tournament = await Tournament.findByPk(tournamentId);

            if (!tournament) {
                return res.status(404).send('Tournament not found');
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
            const cleanedCaptainName =
                typeof captainName === 'string' ? captainName.trim() : '';

            const cleanedEmail =
                typeof email === 'string' ? email.trim().toLowerCase() : '';

            const cleanedPhone =
                typeof phone === 'string' ? phone.replace(/[\s-]/g, '') : '';

            const cleanedTeamName =
                typeof teamName === 'string' ? teamName.trim() : '';

            const cleanedGameId =
                typeof gameId === 'string' ? gameId.trim() : '';

            const cleanedTeamMembers =
                typeof teamMembers === 'string' ? teamMembers.trim() : '';

            // Validate required fields
            if (
                !cleanedCaptainName ||
                !cleanedEmail ||
                !cleanedPhone ||
                !cleanedTeamName ||
                !cleanedGameId ||
                terms !== 'accepted'
            ) {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'Please complete all required fields.',
                    req.body
                );
            }

            // Validate captain name
            const captainNamePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

            if (!captainNamePattern.test(cleanedCaptainName)) {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'Please enter a valid captain name using letters only.',
                    req.body
                );
            }

            // Validate team name
            const teamNamePattern =
                /^(?=.*[A-Za-z])[A-Za-z0-9]+(?:[ '-][A-Za-z0-9]+)*$/;

            if (!teamNamePattern.test(cleanedTeamName)) {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'Please enter a valid team name containing at least one letter.',
                    req.body
                );
            }

            // Validate Game ID
            const gameIdPattern = /^[A-Za-z0-9_-]{3,30}$/;

            if (!gameIdPattern.test(cleanedGameId)) {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'Please enter a valid Game ID (3-30 characters, letters, numbers, underscores, or hyphens only).',
                    req.body
                );
            }

            // Validate email format
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(cleanedEmail)) {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'Please enter a valid email address.',
                    req.body
                );
            }

            // Validate Nepalese phone number
            const phonePattern = /^(?:\+977)?9[678]\d{8}$/;

            if (!phonePattern.test(cleanedPhone)) {
                return await showRegistrationError(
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
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'Invalid tournament format.',
                    req.body
                );
            }

            // Convert team member input into an array
            const teamMemberList = cleanedTeamMembers
                ? cleanedTeamMembers
                    .split(/[,\n]+/)
                    .map(member => member.trim())
                    .filter(Boolean)
                : [];

            // Validate number of additional team members
            const requiredAdditionalMembers = requiredTeamSize - 1;

            if (teamMemberList.length !== requiredAdditionalMembers) {
                return await showRegistrationError(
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
                    return await showRegistrationError(
                        res,
                        tournamentId,
                        'Please enter valid team member names using letters only.',
                        req.body
                    );
                }
            }

            // Check duplicate names within the team
            const allTeamNames = [
                cleanedCaptainName,
                ...teamMemberList
            ].map(name => name.toLowerCase());

            const uniqueTeamNames = new Set(allTeamNames);

            if (uniqueTeamNames.size !== allTeamNames.length) {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'Duplicate player names are not allowed. Each team member must have a different name.',
                    req.body
                );
            }

            // Save registration using a database transaction
            const result = await sequelize.transaction(async (transaction) => {
                // Lock tournament row to prevent simultaneous overbooking
                const lockedTournament = await Tournament.findByPk(
                    tournamentId,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE
                    }
                );

                if (!lockedTournament) {
                    return { error: 'notFound' };
                }

                if (lockedTournament.registered >= lockedTournament.capacity) {
                    return { error: 'full' };
                }

                // Check duplicate team name
                const duplicateTeam = await TournamentRegistration.findOne({
                    where: {
                        tournament_id: tournamentId,
                        team_name: cleanedTeamName
                    },
                    transaction
                });

                if (duplicateTeam) {
                    return { error: 'team' };
                }

                // Check duplicate email
                const duplicateEmail = await TournamentRegistration.findOne({
                    where: {
                        tournament_id: tournamentId,
                        email: cleanedEmail
                    },
                    transaction
                });

                if (duplicateEmail) {
                    return { error: 'email' };
                }

                // Check duplicate Game ID
                const duplicateGameId = await TournamentRegistration.findOne({
                    where: {
                        tournament_id: tournamentId,
                        game_id: cleanedGameId
                    },
                    transaction
                });

                if (duplicateGameId) {
                    return { error: 'gameId' };
                }

                // Create registration record
                const savedRegistration = await TournamentRegistration.create({
                    tournament_id: tournamentId,
                    user_id: req.session.userId,
                    captain_name: cleanedCaptainName,
                    email: cleanedEmail,
                    phone: cleanedPhone,
                    team_name: cleanedTeamName,
                    game_id: cleanedGameId,
                    team_members: teamMemberList
                }, { transaction });

                // Add registered team to tournament teams
                await TournamentTeam.create({
                    tournament_id: tournamentId,
                    team_name: cleanedTeamName
                }, { transaction });

                // Increase registered count
                await lockedTournament.increment(
                    'registered',
                    {
                        by: 1,
                        transaction
                    }
                );

                return {
                    registration: savedRegistration,
                    tournament: lockedTournament
                };
            });

            // Handle transaction results
            if (result.error === 'notFound') {
                return res.status(404).send('Tournament not found');
            }

            if (result.error === 'full') {
                return showFullRegistrationError(
                    res,
                    tournamentId,
                    'Tournament registration is currently full.'
                );
            }

            if (result.error === 'team') {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'This team name is already registered in this tournament. Please choose another team name.',
                    req.body
                );
            }

            if (result.error === 'email' || result.error === 'gameId') {
                return await showRegistrationError(
                    res,
                    tournamentId,
                    'You have already registered for this tournament using this email or Game ID.',
                    req.body
                );
            }

            // Prepare data for the success page
            const registration = {
                id: result.registration.id,
                tournamentId: tournamentId,
                tournamentName: tournament.title,
                captainName: result.registration.captain_name,
                email: result.registration.email,
                phone: result.registration.phone,
                teamName: result.registration.team_name,
                gameId: result.registration.game_id,
                teamMembers: result.registration.team_members,
                registeredAt: result.registration.registered_at
            };

            // Refresh tournament count for the success page
            const updatedTournament = await Tournament.findByPk(tournamentId);

            return res.render('registration-success', {
                tournament: formatTournament(updatedTournament),
                registration: registration
            });

        } catch (error) {
            console.error('Tournament registration error:', error);

            // Handle database unique constraint errors
            if (error.name === 'SequelizeUniqueConstraintError') {
                return showRegistrationError(
                    res,
                    Number(req.params.id),
                    'This team, email, or Game ID is already registered in this tournament.',
                    req.body
                );
            }

            return res.status(500).send(
                'Unable to complete tournament registration. Please try again.'
            );
        }
    }
);

// Dynamic tournament details route
app.get('/tournaments/:id', requireLogin, async (req, res) => {
    try {
        const tournamentId = Number(req.params.id);

        if (!Number.isInteger(tournamentId) || tournamentId <= 0) {
            return res.status(404).send('Tournament not found');
        }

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

        if (!tournamentRecord) {
            return res.status(404).send('Tournament not found');
        }

        const tournament = formatTournament(tournamentRecord);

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

        tournament.schedule = tournamentRecord.schedules
            .sort((a, b) => a.id - b.id)
            .map(item => ({
                event: item.event,
                date: formatDate(item.event_date)
            }));

        tournament.teams = tournamentRecord.teams
            .sort((a, b) => a.id - b.id)
            .map(team => team.team_name);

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
