const router = require('express').Router()
const fs = require("fs");
const path = require('path')
const multer = require('multer')
const userSchema = require('../model/userSchema')
const postSchema = require('../model/postsSchema')

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadpath = path.join(__dirname, '../public/images')
        cb(null, uploadpath)
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname)
    }
})

const upload = multer({ storage: storage })

function authentication(req,res,next){
    if(req.session.userId){
        return next()
    }
    res.redirect('/')
}


router.post('/uploadPost', authentication, upload.single('postimage'), async (req, res) => {
    const { postbio, userid } = req.body

    try {
        const postimagename = req.file.originalname
        console.log(postimagename);


        const newPost = new postSchema({
            postbio: postbio,
            postimage: postimagename,
            userid: userid
        })
        await newPost.save()
        res.status(200).send('post uploaded')

    } catch (err) {
        console.log(err);
        res.status(500).send(err)


    }

})




router.post('/likePost', authentication, async (req, res) => {
    try {
        const { postId } = req.body;
        const userId = req.session.userId; // Get logged-in user ID

        const post = await postSchema.findById(postId);
        if (!post) return res.status(404).json({ message: "Post not found" });

        // Check if the user has already liked the post
        const likedIndex = post.likedBy.indexOf(userId);

        if (likedIndex === -1) {
            // User has not liked, so like the post
            post.likes += 1;
            post.likedBy.push(userId);
        } else {
            // User has already liked, so unlike the post
            post.likes -= 1;
            post.likedBy.splice(likedIndex, 1);
        }

        await post.save();
        res.json({ likes: post.likes });
    } catch (error) {
        console.error("Error liking post", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});






router.get('/getPosts', async (req, res) => {
    try {
        const userId = req.headers.userid; // Ensure frontend sends 'userid' in headers

        let allPosts = await postSchema.find().sort({ _id: -1 });

        if (!allPosts || allPosts.length === 0) {
            return res.json({ success: true, posts: [] }); // Return empty array if no posts exist
        }

        let postsWithUsers = await Promise.all(
            allPosts.map(async (post) => {
                let user = await userSchema.findById(post.userid);
                
                let userHasLiked = Array.isArray(post.likes) ? post.likes.includes(userId) : false;

                return {
                    _id: post._id,
                    postimage: post.postimage,
                    postbio: post.postbio,
                    username: user ? user.name : "Unknown User",
                    profileImage: user?.profileImage || null,
                    likes: post.likes ? post.likes.length : 0,  // Ensure likes exist
                    userHasLiked: userHasLiked
                };
            })
        );

        res.json({ success: true, posts: postsWithUsers });
    } catch (err) {
        console.error("Error fetching posts:", err);
        res.status(500).json({ success: false, message: "Error fetching posts", error: err.message });
    }
});




router.delete("/deletePost/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { postImage } = req.body;

        // Delete post from database
        const deletedPost = await postSchema.findByIdAndDelete(id);
        if (!deletedPost) return res.status(404).json({ message: "Post not found" });

        // Delete the image from the server
        const imagePath = path.join(__dirname, "../public/images", postImage);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        res.json({ message: "Post deleted successfully" });
    } catch (error) {
        console.error("Error deleting post:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


module.exports = router;