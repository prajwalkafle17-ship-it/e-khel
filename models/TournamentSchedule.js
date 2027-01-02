
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const TournamentSchedule = sequelize.define(
    'TournamentSchedule',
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
        event: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        event_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
    },
    {
        tableName: 'tournament_schedules',
        timestamps: false,
    }
);

export default TournamentSchedule;
