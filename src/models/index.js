const sequelize = require('../config/database');
const User = require('./User');
const Post = require('./Post');
const Comment = require('./Comment');
const Like = require('./Like');
const Friendship = require('./Friendship');
const Otp = require('./Otp');

// Associations
User.hasMany(Post, { foreignKey: 'userId', onDelete: 'CASCADE' });
Post.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Comment, { foreignKey: 'userId', onDelete: 'CASCADE' });
Comment.belongsTo(User, { foreignKey: 'userId' });

Post.hasMany(Comment, { foreignKey: 'postId', onDelete: 'CASCADE' });
Comment.belongsTo(Post, { foreignKey: 'postId' });

User.hasMany(Like, { foreignKey: 'userId', onDelete: 'CASCADE' });
Like.belongsTo(User, { foreignKey: 'userId' });

Post.hasMany(Like, { foreignKey: 'postId', onDelete: 'CASCADE' });
Like.belongsTo(Post, { foreignKey: 'postId' });

Comment.hasMany(Like, { foreignKey: 'commentId', onDelete: 'CASCADE' });
Like.belongsTo(Comment, { foreignKey: 'commentId' });

User.hasMany(Friendship, { as: 'SentRequests', foreignKey: 'requesterId' });
User.hasMany(Friendship, { as: 'ReceivedRequests', foreignKey: 'addresseeId' });
Friendship.belongsTo(User, { as: 'Requester', foreignKey: 'requesterId' });
Friendship.belongsTo(User, { as: 'Addressee', foreignKey: 'addresseeId' });

module.exports = {
    sequelize,
    User,
    Post,
    Comment,
    Like,
    Friendship,
    Otp,
};
