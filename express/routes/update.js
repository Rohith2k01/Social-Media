const router = require('express').Router();
const path = require('path');
const multer = require('multer');
const userSchema = require('../model/userSchema');


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../public/images'));
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

function authentication(req, res, next) {
    if (req.session.userId) {
        return next();
    }
    res.redirect('/');
}

// GET Update Page
router.get('/update/:userID', authentication, async (req, res) => {
    const userid = req.params.userID;
    if (userid) {
        const userdata = await userSchema.findById(userid);
        res.render('update', { user: userdata });
    } else {
        res.status(500).send('User ID is missing');
    }
});

//  POST Update with Profile Image
router.post('/update', authentication, upload.single('profileImage'), async (req, res) => {
    const { userid, name, email, age } = req.body;
    const profileImage = req.file ? req.file.filename : null; // Get uploaded image

    try {
        const updateData = { name, email, age };
        if (profileImage) {
            updateData.profileImage = profileImage; // Save new image
        }

        await userSchema.findByIdAndUpdate(userid, updateData);
        res.redirect(`/profile/${userid}`);
    } catch (err) {
        console.log(err);
        res.status(500).send(err);
    }
});

module.exports = router;





