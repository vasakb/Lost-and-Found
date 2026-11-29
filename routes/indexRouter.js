const express=require('express');
const jwt=require('jsonwebtoken');
const bcrypt=require('bcrypt');
const cookorParser=require('cookie-parser');
const mongoose=require('mongoose');
const session=require('express-session');
const flash=require('connect-flash');
const postModel=require('../models/post-model.js');
const router=express.Router();
const notificationModel=require('../models/notification-model.js');
const {isLoggedIn}=require("../middlewares/isLoggedIn.js");
const userModel = require('../models/user-model.js');
const upload=require("../config/multer-config.js");

router.use(session({
    secret:"mysecret key",
    resave:false,
    saveUninitialized:false
}));

router.use(flash());


//express.Router creates a router object like this 

/*router={
    routes:[]
}  
*/

router.get("/",(req,res)=>{
    res.render("index.ejs");
})

router.get("/createaccount",(req,res)=>{
    /* req={
        method:GET,
        url:"/createaccount,
        body:{",
        headers:{---},
        session:{
            flash:{
                sucess:["user cerated sucessfully!!"]
            }
        }
    }*/

    const sucess=req.flash("sucess"); //sucess=["user created sucessfully!!"]
    const error=req.flash("error");

    res.render("createaccount.ejs",{sucess:sucess , error:error});

});

router.get("/login",(req,res)=>{
    /* req={
        method:get,
        url:"/login",
        headers:{----},
        body:{},
        session:{
            flash:{
                error:["you cannot login wrong password!!"]
            }
        }
    } */

    const error=req.flash("error");
    res.render("login.ejs",{error:error});
})

router.get("/dashboard",isLoggedIn,async(req,res)=>{

    /* req={
        method:GET,
        headers:{.....},
        url:"/dashboard",
        body:{},
        userinfo:{
            email:"----",
            userid:"-----"
        }
        cookie:{
            token:"abcdxyz123ddl....."
        }
    }*/

    const user=await userModel.findOne({email:req.userinfo.email}).populate("notifications");
    if(!user){
        res.cookie("token","");
        return res.redirect("/login");
    }

    const allposts=await postModel.find();

    res.render("dashboard.ejs",{allposts:allposts , user:user});
})

router.get("/newpost",(req,res)=>{
    /* req={
        method:GET,
        url:"/newpost",
        headers:{----},
        body:{},
        session:{
        flash:{
            session:{
                sucess:["post created sucessfully!!"],
                error:[]
            }
        }
    } */

    const sucess=req.flash("sucess"); //sucess="post created sucessfully!!"
    const error=req.flash("error");
    res.render("newpost.ejs",{sucess:sucess,error:error});
})

router.get("/postdetails/:postid",async(req,res)=>{
    /* req={
        method:GET,
        url:"/dashboard/postid",
        headers:{-----},
        body:{},
        params:{
            postid:"6axyz123.....",
        }
        cookie:{
            token:"vsndnclksdmz...."
        }
    } */

    //find the post with the tehlp of postid
    const post=await postModel.findOne({_id:req.params.postid});
    if(!post){
        return res.redirect("/dashboard");
    }
    res.render("postdetails.ejs",{post:post}); 

})

router.get("/contactowner/:postid",async(req,res)=>{

    /* req={
        method:GET,
        url:"/contactowner/6a7b....",
        headers:{---},
        body:{},
        params:{
            postid:"6a7c2e1ca6dfd0fa82500af4"
        },
        session:{
            flash:{
                sucess:["Notification sent sucessfully!!!"]
            }
        },
        cookie:{
            token:"----"
        }

    } */

    //find the post with the help of postid
    const post=await postModel.findOne({_id:req.params.postid});
    if(!post){
        return res.redirect("/dashboard");
    }
    const sucess=req.flash("sucess");
    //sucess="Notification sent sucessfully!!!"

    if(post.type.toLowerCase()==="lost"){
        res.render("contact_owner_for_lost_obj.ejs",{post:post ,sucess:sucess});
    }
    else{
        res.render("contact_owner_for_found_obj.ejs",{post:post , sucess:sucess});
    }

    
})

router.post("/sendmessage/:postid",isLoggedIn,async(req,res)=>{
    /* req={
        methd:POST,
        url:"/sendmessage",
        headers:{.....},
        body:{
            message:"Hi this is akshara this black purse belongs to me.....",
            contact:7010268337
        },
        params:{
            postid:"6a7c2e1ca6dfd0fa82500af4"
        }
        userinfo:{
            email:"aksharaguru123@gmail.com",
            userid:"r48e0iedkmsc...""
        },
        cookie:{
            token:"----"
        }
    } */

    let post=await postModel.findOne({_id:req.params.postid});

    if(post.type.toLocaleLowerCase()==="found"){
        //my message has to be sent to the finder
        //first: a notification should be sent to the finder

        const finders_post = await postModel.findOne({_id:req.params.postid});
        
        /*finders_post={

            _id:"438exndhjcc"--->(finders_post id),

            postedBy: "123dnkcsd7917238jbcjdck.."-->(findersid),
            title:found,
            description:"----",
            etc...

        }*/

        //whenever a notification is created for the reciever the notification-id has to be pushed into the 
        //notifications array of recievers-doc

        let reciever= await userModel.findOne({_id:finders_post.postedBy});

        let notification=await notificationModel.create({
            senderId:req.userinfo.userid,
            sendersmsg:req.body.message,
            senders_contact:req.body.contact,
            recieverId:finders_post.postedBy,
            notification_msg:"someone has contacts you regarding an item that you found...",
            postID:finders_post._id,
            notification_status:"unresolved"
        })

        reciever.notifications.push(notification._id);
        await reciever.save();

        req.flash("sucess","Notification sent sucessfully");
        res.redirect(`/contactowner/${req.params.postid}`);
    }
    else{
        
        const loosers_post = await postModel.findOne({_id:req.params.postid});

        //whenever a notification is created the notification-id has to be pushed into the 
        //notifications array of recievers-doc

        let reciever= await userModel.findOne({_id:loosers_post.postedBy});

        let notification=await notificationModel.create({
            senderId:req.userinfo.userid,
            sendersmsg:req.body.message,
            senders_contact:req.body.contact,
            recieverId:loosers_post.postedBy,
            notification_msg:"Hey someone has found your lost item !!!",
            postID:loosers_post._id,
            notification_status:"unresolved"
        })

        reciever.notifications.push(notification._id);
        await reciever.save();

        req.flash("sucess","Notification sent sucessfully");
        res.redirect(`/contactowner/${req.params.postid}`);
    }
    
})

router.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/")
})

router.get("/notification",isLoggedIn,async(req,res)=>{
    
    const sucess=req.flash("sucess");

    let user=await userModel.findOne({_id:req.userinfo.userid}).populate("notifications");
    if(!user){
        res.cookie("token","");
        return res.redirect("/login");
    }
    const notifications=user.notifications;

    res.render("notification.ejs",{notifications:notifications , sucess:sucess});

})

router.get("/notification_details/:notification_id",isLoggedIn,async(req,res)=>{
    /* req={
        method:GET,
        ur:"/notification",
        headers:{-----},
        body:{},
        params:{
            notification_id:"-----"
        },
        cookie:{
            token:"efoawjefxdpkor248ujfeidc....",
            sessionID:"3q9e0xisflsoidwksxp...."
        }
    }
    }*/
    
    //inside the ROM of server
    /*session:{
        flash:{
            sucess:"accepted sucessfully!!"
        }

    }*/

    const sucess=req.flash("sucess");

    const notification= await notificationModel.findOne({_id:req.params.notification_id});
    
    /* notification{
        _id:"----",
        sendersId:"---",
        sendersmsg:"---",
        recieverId:"-----",
        notification_msg:"----",
        satus:false
    } */

    const sender=await userModel.findOne({_id:notification.senderId});

    res.render("notification_details.ejs",{sender:sender , notification:notification , sucess:sucess});

})

router.get("/resolved/:notification_id",async(req,res)=>{
    /* req={
        method:GET,
        headers:{----},
        body:{},
        params:{
            notification_id:"----"
        },
        cookie:{
            sessionID:"----",
            token:"------"
        }
    } */

    //post-status  and notification-status should changed to "resolved"

    let notification=await notificationModel.findOne({_id:req.params.notification_id});

    notification.notification_status="resolved";

    await notification.save();

    /*notification={
        senderId:"---",
        sendersmsg:"----",
        senders_contact:"-----",
        recieverId:"----",
        notification_msg:"---",
        postID:"---",
    }*/

    //let post=await postModel.findOne({_id:notification.postID});
    //post.status="resolved";
    //await post.save();

    let post=await postModel.updateOne({ _id: notification.postID },{ status: "resolved" });

    res.render("happynote.ejs");

})

router.get("/lostitems",isLoggedIn,async(req,res)=>{
    
    /* req={
        methid:GET,
        url:"/lostitems",
        headers:{---},
        body:{},
        userinfo:{
            email:"----",
            userid:"----"
        }
        params:{},
        cookie:{
            sessionID:"----",
            token:"----"
        } 
    */

    const user=await userModel.findOne({email:req.userinfo.email});
    if(!user){
        res.cookie("token","");
        return res.redirect("/login");
    }

    const all_lostitems=await postModel.find({type:"lost"});

    res.render("lostitems.ejs",{all_lostitems:all_lostitems , user:user});

})

router.get("/founditems",isLoggedIn,async(req,res)=>{
    
    /* req={
        methid:GET,
        url:"/lostitems",
        headers:{---},
        body:{},
        userinfo:{
            email:"----",
            userid:"----"
        }
        params:{},
        cookie:{
            sessionID:"----",
            token:"----"
        } 
    */
   
    const user=await userModel.findOne({email:req.userinfo.email});
    if(!user){
        res.cookie("token","");
        return res.redirect("/login");
    }

    const all_founditems=await postModel.find({type:"found"});

    res.render("founditems.ejs",{all_founditems:all_founditems , user:user});

})

router.get("/profile",isLoggedIn,async(req,res)=>{
    /* req={
        method:GET,
        url:"/profile",
        headers:{---},
        body:{},
        userinfo:{
            email:"----",
            userid:"----"
        }
        params:{},
        cookie:{
            sessionID:"----",
            token:"----"
        }
    } */
 
    //in our servers memory session-object will get created

    /*session{
        flash:{
            sucess:["saved changes sucessfully"]
        }
    }*/

    const sucess=req.flash("sucess");
   
    const user = await userModel.findOne({email:req.userinfo.email});
    if(!user){
        res.cookie("token","");
        return res.redirect("/login");
    }

    res.render("profile.ejs",{user:user , sucess:sucess});
})

router.post("/profile_update",isLoggedIn,upload.single("profileImage"),async(req,res)=>{
    /* req={
        method:POST,
        headers:{---},
        body:{
            profileImage:"abcdxyzsdxiejs.jpeg",
            fullname:"akshara",
            email:"aksharaguru123@gmail.com"
        },
        userinfo:{
            email:"----",
            userid:"----"
        }
        cookie:{
            sessionID:"----",
            token:"lmnopxyz9954$#...."
        },
        file:{
            fullname:"-----",
            fulldname:"----",
            encoding:"-----",
            mimetype:"-----"
        }
    } */

    //find the loggen-in user
    let user = await userModel.findOne({email:req.userinfo.email});
    if(!user){
        res.cookie("token","");
        return res.redirect("/login");
    }

    if(req.file){
        user.profilepic=req.file.filename;
    }
    user.fullname=req.body.fullname;
    user.email=req.body.email;

    await user.save();

    req.flash("sucess","changes saved sucessfully!!");

    res.redirect("/profile");

})

router.get("/myposts",isLoggedIn,async(req,res)=>{
    /* req={
        method:GET,
        url:"/myposts",
        headers:{----},
        body:{},
        userinfo:{
            email:"----",
            userid:"----"
        },
        cookie:{
            sessionID:"-----",
            teoken:"38urxem3q0xroemu...."
        }
    } */

    const user=await userModel.findOne({email:req.userinfo.email});
    if(!user){
        res.cookie("token","");
        return res.redirect("/login");
    }
    const users_posts= user.posts;
     
    res.render("myposts.ejs",{users_posts:users_posts});
})

router.post("/searchbar",isLoggedIn,async(req,res)=>{
    /* req={
        method:"POST",
        url:"/searchbar",
        headers:{----},
        body:{
            search:"Mobile Phone"
        },
        cookie:{
            sessionID:"-----",
            token:"lmnopqrs$...."
        }
    } */

    //finding the coorect post:-

    let searched_word=req.body.search;

    let posts= await postModel.find();

    const required_posts=[];

    let user=await userModel.findOne({email:req.userinfo.email});

    posts.forEach((post)=>{

        if(post.title.toLowerCase().includes(searched_word.toLowerCase())){
            
            required_posts.push(post);

        }
    })

    //required_post should be sent to dashboard.ejs
    res.render("dashboard.ejs",{allposts:required_posts,user:user});

})

router.get("/about",(req,res)=>{
    res.render("about.ejs");
})

module.exports=router;

