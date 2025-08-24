const mongoose = require('mongoose')

const userPosts = new mongoose.Schema({
    postimage:{type: String, required:true},
    postbio:{type: String, required:true},
    userid:{type: String, required:true},
    likes: { type: Number, default: 0 }, // Store total likes
    likedBy: [{ type: String }] // Store users who liked the pos
    
})
module.exports = mongoose.model('userposts', userPosts)