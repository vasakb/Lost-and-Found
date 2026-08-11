const express=require('express');
const jwt=require('jsonwebtoken');
const bcrypt=require('bcrypt');
const cookorParser=require('cookie-parser');
const mongoose=require('mongoose');
const session=require('express-session');
const flash=require('connect-flash');
const router=express.Router();
const postModel=require('../models/post-model.js');
//require the upload variable
const upload=require('../config/multer-config.js');
const { isLoggedIn } = require('../middlewares/isLoggedIn.js');
const userModel = require('../models/user-model.js');

router.use(session({
    secret:"mysecret key",
    resave:false,
    saveUninitialized:false
}));

router.use(flash());


router.post("/createpost",
    upload.fields([
        {name:"main_image",maxCount:1},
        {name:"box1_image",maxCount:1},
        {name:"box2_image",maxCount:1},
        {name:"box3_image",maxCount:1}
    ]),
    isLoggedIn,
    async(req,res)=>{
    /* req={
        method:POST,
        url:"/createpost",
        headers:{----},
        body:{
            type:"lost",
            category:"electronics",
            title:"lost mobile phone",
            loction:"pt ground",
            description:"lost my  apple mobile.....",
            date:"-----"
        },
        userinfo:{
            email:"----",
            userid:"----"
        }
        files:{
            main_image:[
                {
                    filename:___,
                    filedname:___,
                    encoding:____,
                    etc...
                }
            ],
            box1_image:[
                {
                    filename:___,
                    filedname:___,
                    encoding:____,
                    etc...
                }
            ],
            box2_image:[
                {
                    filename:___,
                    filedname:___,
                    encoding:____,
                    etc...
                }
            ],
            box3_image:[
                {
                    filename:___,
                    filedname:___,
                    encoding:____,
                    etc...
                }
            ]
        }
    } */

    console.log("BODY:", req.body);
    console.log("FILES:", req.files); 

    let post=await postModel.create({
            type:req.body.type,
            postedBy:req.userinfo.userid,
            category:req.body.category,
            title:req.body.title,
            location:req.body.location,
            description:req.body.description,
            date:req.body.date,
            Contact:req.body.contact,
            
            main_image: req.files.main_image
            ? req.files.main_image[0].filename : null,

            box1_image: req.files.box1_image
            ? req.files.box1_image[0].filename: null,

            box2_image: req.files.box2_image
            ? req.files.box2_image[0].filename: null,

            box3_image: req.files.box3_image
            ? req.files.box3_image[0].filename: null,

            box4_image: req.files.box4_image
            ? req.files.box4_image[0].filename: null
    })


    //either the postid  or the entire post-doc has to be pushed into the posts array of  user-doc:-
    let user = await userModel.findOne({_id:req.userinfo.userid});
    user.posts.push(post);
    await user.save();


    //if post.type==lost then item should be added to Lostitems , status:flase
    //ifpost.type===found then item should be added to found items

    if(post.type.toLowerCase()==="lost"){
        user.Lost_posts.push(post._id);
        await user.save()
    }
    else if(post.type.toLowerCase()==="found"){
        user.Found_posts.push(post._id);
        await user.save();
    }

    req.flash("sucess","post created sucessfully!!");
    res.redirect("/newpost");

})

module.exports=router;