const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
require('dotenv').config();
const userModel = require('../models/user-model.js');


module.exports = async function createuser(req, res) {
    /*req={
        method:POST,
        headers:{----},
        body:{
            fullname:"aksara",
            email:"aksaraguru123@gmail.com",
            password:"Vallalar999"
        }
    }*/

    // Temporary debug log (start)
    console.log('[SIGNUP START]', {
        email: req.body && req.body.email,
        dbReadyState: mongoose.connection.readyState
    });

    try {
        if (mongoose.connection.readyState === 0) {
            throw new Error("Database is not connected");
        }

        //before creating the user first we have to check wether the user already exists or not
        const existingUser = await userModel.findOne({ email: req.body.email });

        if (existingUser) {
            req.flash("error", "user already exists!!");
            console.log('[SIGNUP END - USER EXISTS]', req.body && req.body.email);
            return res.redirect("/createaccount");
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET environment variable is not set");
        }

        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(req.body.password, salt);

        const user = await userModel.create({
            fullname: req.body.fullname,
            email: req.body.email,
            password: hash
        });

        let token = jwt.sign({ email: user.email, userid: user._id }, process.env.JWT_SECRET);
        res.cookie("token", token);

        req.flash("sucess", "user created sucessfully!!");
        // Temporary debug log (end)
        console.log('[SIGNUP END - SUCCESS]', user._id.toString());
        return res.redirect("/createaccount");
    } catch (err) {
        console.error("Create user error:", err);
        req.flash("error", "Unable to create account: " + err.message);
        // Temporary debug log (error exit)
        console.log('[SIGNUP END - ERROR]', err.message);
        return res.redirect("/createaccount");
    }

}