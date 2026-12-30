
import sequelize from './database.js';
import User from '../models/User.js';

try {
    await sequelize.authenticate();

    const users = await User.findAll({
        attributes: ['id', 'full_name', 'email', 'role'],
        limit: 5,
    });

    console.log('User model connected successfully!');
    console.log('Users found:', users.length);
    console.table(users.map(user => user.toJSON()));
} catch (error) {
    console.error('User model test failed:', error.message);
} finally {
    await sequelize.close();
}
