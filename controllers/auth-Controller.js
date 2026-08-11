const express=require('express');
const jwt=require('jsonwebtoken');
const bcrypt=require('bcrypt');
require("dotenv").config();
const cookieParser=require('cookie-parser');
const session=require('express-session');
const flash=require('connect-flash');
const userModel=require('../models/user-model.js');
//const { route } = require('./indexRouter.js');
const router=express.Router();

router.use(session({
    secret:"mysecret key",
    resave:false,
    saveUninitialized:false
}));

router.use(flash());

router.use(cookieParser());


module.exports=async function createuser(req,res){
    /*req={
        method:POST,
        headers:{----},
        body:{
            fullname:"aksara",
            email:"aksaraguru123@gmail.com",
            password:"Vallalar999"
        }
    }*/

    //before creating the user first we have to check wether the user already exists or not

    const user =await userModel.findOne({email:req.body.email});
    
    if(user){
        req.flash("error","user already exists!!");
        res.redirect("/createaccount");
    }
    else{

        bcrypt.genSalt(10,(err,salt)=>{
            bcrypt.hash(req.body.password,salt,async(err,hash)=>{

                const user=await userModel.create({
                    fullname:req.body.fullname,
                    email:req.body.email,
                    password:hash
                })

                //create a token-->store it indise a cookie-->send the cookie to the browser
                
                //token should contain email userid 

                let token=jwt.sign({email:user.email,userid:user._id},process.env.JWT_SECRET);
                res.cookie("token",token);

                req.flash("sucess","user created sucessfully!!");
                res.redirect("/createaccount");
            })
        })

    }

}