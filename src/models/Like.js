const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Like = sequelize.define('Like', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    // We'll use simple foreign keys for simplicity instead of polymorphic for this scale
    postId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    commentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    }
});

module.exports = Like;
