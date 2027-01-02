import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const TournamentRegistration = sequelize.define(
    'TournamentRegistration',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        tournament_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        captain_name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        team_name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        game_id: {
            type: DataTypes.STRING(30),
            allowNull: false,
        },
        team_members: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        registered_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    },
    {
        tableName: 'tournament_registrations',
        timestamps: false,
    }
);

export default TournamentRegistration;