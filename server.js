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

// Homepage route
app.get('/', (req, res) => {
    res.render('index');
});

// Login page route
app.get('/login', (req, res) => {
    res.render('login');
});

// Registration Page
app.get('/register', (req, res) => {
    res.render('register');
});
// Start server
app.listen(PORT, () => {
    console.log(`E-KHEL server running at http://localhost:${PORT}`);
});
