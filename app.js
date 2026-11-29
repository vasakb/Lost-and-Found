require('dotenv').config();
const express=require('express');
const app=express();

const jwt=require('jsonwebtoken');
const bcrypt=require('bcrypt');
const path=require('path');
const cookorParser=require('cookie-parser');
const session=require('express-session');
const flash=require('connect-flash');
const indexRouter=require('./routes/indexRouter.js');
const usersRouter=require('./routes/usersRouter.js');
const postRouter=require('./routes/postRouter.js');

//middlewares
app.set("trust proxy", 1);
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookorParser());
app.use(session({
    secret: process.env.EXPRESS_SESSION_SECRET || "mysecret key",
    resave: false,
    saveUninitialized: false
}));
app.use(flash());
app.use(express.static(path.join(__dirname,"public")));

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));

//routes
app.use("/",indexRouter);
//if req url begins with /users then-->remove the /users part and got to usersRouter.js
app.use("/users",usersRouter);
app.use("/posts",postRouter);

app.use((err,req,res,next)=>{
    console.error("Unhandled error:", err);
    res.status(500).send("Something went wrong. Please try again.");
});

const PORT = process.env.PORT || 4000;
if (!process.env.VERCEL) {
    app.listen(PORT,()=>{
        console.log(`server is waiting for requests on port ${PORT}!!`);
    });
}

module.exports = app;

