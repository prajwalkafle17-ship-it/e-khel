
import sequelize from './config/database.js';
import Tournament from './models/Tournament.js';
import TournamentSchedule from './models/TournamentSchedule.js';
import TournamentTeam from './models/TournamentTeam.js';

const tournaments = [
    {
        title: 'Valorant Campus Cup 2026',
        game: 'Valorant',
        format: '5V5',
        tournament_date: '2026-12-22',
        registered: 24,
        capacity: 32,
        status: 'open',
        game_class: 'valorant',
        schedules: [
            { event: 'Registration Opens', event_date: '2026-12-10' },
            { event: 'Registration Closes', event_date: '2026-12-20' },
            { event: 'Group Stage', event_date: '2026-12-22' },
            { event: 'Grand Final', event_date: '2026-12-24' }
        ],
        teams: [
            'Team Alpha',
            'Team Phoenix',
            'Team Legends',
            'Team Warriors'
        ]
    },
    {
        title: 'CS2 Winter Collegiate Open',
        game: 'Counter-Strike 2',
        format: '5V5',
        tournament_date: '2026-12-17',
        registered: 16,
        capacity: 16,
        status: 'live',
        game_class: 'cs',
        schedules: [
            { event: 'Registration Opens', event_date: '2026-12-05' },
            { event: 'Registration Closes', event_date: '2026-12-15' },
            { event: 'Group Stage', event_date: '2026-12-17' },
            { event: 'Grand Final', event_date: '2026-12-19' }
        ],
        teams: [
            'CS Warriors',
            'Elite Five',
            'Night Raiders',
            'Cyber Squad'
        ]
    },
    {
        title: 'Dota 2 University Masters',
        game: 'Dota 2',
        format: '5V5',
        tournament_date: '2026-12-28',
        registered: 14,
        capacity: 16,
        status: 'closing',
        game_class: 'dota',
        schedules: [
            { event: 'Registration Opens', event_date: '2026-12-15' },
            { event: 'Registration Closes', event_date: '2026-12-27' },
            { event: 'Group Stage', event_date: '2026-12-28' },
            { event: 'Grand Final', event_date: '2026-12-30' }
        ],
        teams: [
            'Ancient Guardians',
            'Dire Wolves',
            'Radiant Stars',
            'The Invincibles'
        ]
    },
    {
        title: 'Rocket League Varsity Series',
        game: 'Rocket League',
        format: '3V3',
        tournament_date: '2027-01-04',
        registered: 12,
        capacity: 24,
        status: 'open',
        game_class: 'rocket',
        schedules: [
            { event: 'Registration Opens', event_date: '2026-12-20' },
            { event: 'Registration Closes', event_date: '2027-01-02' },
            { event: 'Qualification Matches', event_date: '2027-01-04' },
            { event: 'Grand Final', event_date: '2027-01-06' }
        ],
        teams: [
            'Rocket Riders',
            'Turbo United',
            'Goal Hunters',
            'Aerial Kings'
        ]
    },
    {
        title: 'BGMI Inter-College Showdown',
        game: 'BGMI',
        format: 'SQUADS',
        tournament_date: '2027-01-10',
        registered: 18,
        capacity: 25,
        status: 'open',
        game_class: 'bgmi',
        schedules: [
            { event: 'Registration Opens', event_date: '2026-12-25' },
            { event: 'Registration Closes', event_date: '2027-01-08' },
            { event: 'Qualifier Matches', event_date: '2027-01-10' },
            { event: 'Final Match', event_date: '2027-01-12' }
        ],
        teams: [
            'Battleground Kings',
            'Squad X',
            'Final Circle',
            'Chicken Dinner'
        ]
    },
    {
        title: 'Valorant Duelist Skirmish',
        game: 'Valorant',
        format: '1V1',
        tournament_date: '2027-01-15',
        registered: 30,
        capacity: 64,
        status: 'upcoming',
        game_class: 'valorant',
        schedules: [
            { event: 'Registration Opens', event_date: '2027-01-01' },
            { event: 'Registration Closes', event_date: '2027-01-13' },
            { event: 'Qualifier Matches', event_date: '2027-01-15' },
            { event: 'Final Duel', event_date: '2027-01-16' }
        ],
        teams: [
            'Shadow',
            'Phantom',
            'Reaper',
            'Viper'
        ]
    }
];

async function seedTournaments() {
    try {
        await sequelize.authenticate();
        console.log('Database connected successfully.');

        const existingCount = await Tournament.count();

        if (existingCount > 0) {
            console.log(
                'Tournament records already exist. Seeding cancelled to prevent duplicates.'
            );
            return;
        }

        await sequelize.transaction(async (transaction) => {
            for (const item of tournaments) {
                const { schedules, teams, ...tournamentData } = item;

                const tournament = await Tournament.create(
                    tournamentData,
                    { transaction }
                );

                await TournamentSchedule.bulkCreate(
                    schedules.map(schedule => ({
                        tournament_id: tournament.id,
                        ...schedule
                    })),
                    { transaction }
                );

                await TournamentTeam.bulkCreate(
                    teams.map(team => ({
                        tournament_id: tournament.id,
                        team_name: team
                    })),
                    { transaction }
                );
            }
        });

        console.log('Successfully inserted 6 tournaments.');
        console.log('Schedules and teams inserted successfully.');

    } catch (error) {
        console.error('Tournament seeding failed:', error);
        process.exitCode = 1;

    } finally {
        await sequelize.close();
    }
}

seedTournaments();
