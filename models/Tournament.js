
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Tournament = sequelize.define(
    'Tournament',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        title: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },
        game: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        format: {
            type: DataTypes.STRING(30),
            allowNull: false,
        },
        tournament_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        registered: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
        },
        capacity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM(
                'open',
                'live',
                'closing',
                'upcoming',
                'completed'
            ),
            allowNull: false,
            defaultValue: 'upcoming',
        },
        game_class: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
    },
    {
        tableName: 'tournaments',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
    }
);

export default Tournament;
