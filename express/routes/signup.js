const router = require('express').Router()
const userSchema = require('../model/userSchema')



router.get('/signup',(req,res)=>{
    res.render('signup', { title: 'Signup', hideSidebar: true, layout: 'layout' })
    
})


router.post('/signup',async(req,res)=>{
    console.log('signup',req.body);
    try{
        const newUser= new userSchema({
            name: req.body.fullname,
            email: req.body.email,
            age: req.body.age,
            password: req.body.password
        })
        await newUser.save()
        res.redirect('/')

    }catch (err){
        console.log(err);
        res.status(500).send(err)
        
    }
    
})



module.exports = router;
