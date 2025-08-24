const router = require('express').Router()
const userSchema = require('../model/userSchema')
const postSchema = require('../model/postsSchema')


function authentication(req,res,next){
    if(req.session.userId){
        return next()
    }
    res.redirect('/')
}

// router.get('/home',authentication,(req,res)=>{
//     res.render('home',{userid:userdata._id})
// })


router.get('/home', authentication, (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login'); 
    }

    res.render('home', { 
        title: 'Home Page', 
        layout: 'layout', 
        userid: req.session.userId
    });
});


router.get('/logout',authentication,(req,res)=>{
    req.session.destroy(()=>{
        res.redirect('/')
    })
})

router.get('/profile/:userID',async(req,res)=>{
    const userid = req.params.userID
    console.log('from profile router',userid);
    if(userid){
        
        const userdata = await userSchema.findById(userid)
        var userPosts = await postSchema.find({ userid: userid})
        userPosts = userPosts.reverse()
        console.log(userdata);
        res.render('profile',{user:userdata,userPosts})
        

    }else{
        console.log('user id is missing');
        res.status(500).send('userid is missing')
        
    }
    
})






module.exports = router;





