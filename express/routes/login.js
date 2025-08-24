const router = require('express').Router()
const userSchema = require('../model/userSchema')

router.get('/',(req,res)=>{
    res.render('login', { title: 'Login', hideSidebar: true, layout: 'layout' })
})

router.post('/login', async(req,res)=>{
    console.log('login',req.body);
    try{
        const userdata = await userSchema.findOne({email: req.body.email})
        if (userdata){
            console.log('from database',userdata);
            if(userdata.password==req.body.password){

                req.session.userId=userdata._id
                req.session.username=userdata.name

                res.render('home',{userid:userdata._id})
            }else{
                res.status(404).send('password is wrong')
            }
            

        }else{
            res.status(404).send('email is wrong')

        }


    }catch (err){
        console.log(err);
        res.status(500).send(err)
        

    }
    
})



module.exports = router;