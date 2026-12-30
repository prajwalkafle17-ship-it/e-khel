
import sequelize from './database.js';

try {
    await sequelize.authenticate();
    console.log('MySQL connection successful!');
} catch (error) {
    console.error('Unable to connect to MySQL:', error.message);
} finally {
    await sequelize.close();
}
