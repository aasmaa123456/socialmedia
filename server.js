const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { sequelize } = require('./src/models');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
sequelize.authenticate()
    .then(() => console.log('Database connected...'))
    .catch(err => console.log('Error: ' + err));

// Sync database (for development purposes)
sequelize.sync({ alter: true }) // Using alter to update schema
    .then(() => console.log('Database synced...'))
    .catch(err => console.log('Error syncing database: ' + err));

// Routes
const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const postRoutes = require('./src/routes/postRoutes');
const commentRoutes = require('./src/routes/commentRoutes');
const likeRoutes = require('./src/routes/likeRoutes');
const friendRoutes = require('./src/routes/friendRoutes');
const otpRoutes = require('./src/routes/otpRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/otp', otpRoutes);

app.get('/', (req, res) => {
    res.send('Social Media API is running...');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
