const express=require('express');
const jwt=require('jsonwebtoken');
const bcrypt=require('bcrypt');
require("dotenv").config();
const cookieParser=require('cookie-parser');
const mongoose=require('mongoose');
const session=require('express-session');
const flash=require('connect-flash');
const userModel=require('../models/user-model.js');
const { route } = require('./indexRouter.js');
const router=express.Router();

const createuser=require('../controllers/auth-Controller.js');

router.use(session({
    secret:"mysecret key",
    resave:false,
    saveUninitialized:false
}));

router.use(flash());

router.use(cookieParser());

//express.Router creates a router object like this 

/*router={
    routes:[]
}  
*/

router.post("/createuser",createuser);

router.post("/loginuser",async(req,res)=>{
    /* req={
        method:POST,
        url:"/login",
        headers:{-----},
        body:{
            email:"aksharaguru123@gmail.com",
            password:"Vallalar999"
        }
    }*/


    let user=await userModel.findOne({email:req.body.email});

    if(!user){
        req.flash("error","user does not exist !!");
        return res.redirect("/login");
    }

    //password verification

    bcrypt.compare(req.body.password,user.password,(err,result)=>{
        if(result===true){
            //create a token-->store it inside a cookie-->send the cookie to the browser
            let token=jwt.sign({email:user.email,userid:user._id},process.env.JWT_SECRET);
            res.cookie("token",token);
            res.redirect("/dashboard");
        }
        else{
            req.flash("error","you cannot login wrong password!!");
            res.redirect("/login");
        }
    })

})

module.exports=router;