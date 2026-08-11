require('dotenv').config();
const express=require('express');
const app=express();

const jwt=require('jsonwebtoken');
const bcrypt=require('bcrypt');
const path=require('path');
const cookorParser=require('cookie-parser');
const indexRouter=require('./routes/indexRouter.js');
const usersRouter=require('./routes/usersRouter.js');
const postRouter=require('./routes/postRouter.js');

//middlewares
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookorParser());
app.use(express.static(path.join(__dirname,"public")));

app.set("view-engine","ejs");

//routes
app.use("/",indexRouter);
//if req url begins with /users then-->remove the /users part and got to usersRouter.js
app.use("/users",usersRouter);
app.use("/posts",postRouter);

app.listen(4000,(req,res)=>{
    console.log("server is waiting for requests on port 4000!!");
})

