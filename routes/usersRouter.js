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


    try {
        let user=await userModel.findOne({email:req.body.email});

        if(!user){
            req.flash("error","user does not exist !!");
            return res.redirect("/login");
        }

        if(!process.env.JWT_SECRET){
            throw new Error("JWT_SECRET environment variable is not set");
        }

        const result = await bcrypt.compare(req.body.password, user.password);
        if(result===true){
            let token=jwt.sign({email:user.email,userid:user._id},process.env.JWT_SECRET);
            res.cookie("token",token);
            return res.redirect("/dashboard");
        }
        else{
            req.flash("error","you cannot login wrong password!!");
            return res.redirect("/login");
        }
    } catch (err) {
        console.error("Login error:", err);
        req.flash("error","Unable to login: " + err.message);
        return res.redirect("/login");
    }

})

module.exports=router;