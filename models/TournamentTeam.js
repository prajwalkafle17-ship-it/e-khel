
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const TournamentTeam = sequelize.define(
    'TournamentTeam',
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
        team_name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
    },
    {
        tableName: 'tournament_teams',
        timestamps: false,
    }
);

export default TournamentTeam;
