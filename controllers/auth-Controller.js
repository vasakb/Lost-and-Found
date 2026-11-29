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

    try {
        //before creating the user first we have to check wether the user already exists or not
        const existingUser = await userModel.findOne({email: req.body.email});

        if(existingUser){
            req.flash("error","user already exists!!");
            return res.redirect("/createaccount");
        }

        if(!process.env.JWT_SECRET){
            throw new Error("JWT_SECRET environment variable is not set");
        }

        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(req.body.password, salt);

        const user = await userModel.create({
            fullname: req.body.fullname,
            email: req.body.email,
            password: hash
        });

        let token = jwt.sign({email: user.email, userid: user._id}, process.env.JWT_SECRET);
        res.cookie("token", token);

        req.flash("sucess","user created sucessfully!!");
        return res.redirect("/createaccount");
    } catch (err) {
        console.error("Create user error:", err);
        req.flash("error", "Unable to create account: " + err.message);
        return res.redirect("/createaccount");
    }

}