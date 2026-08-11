
const cookieParser=require('cookie-parser');
const jwt=require('jsonwebtoken');

//creating the islogged in middleware
module.exports.isLoggedIn = async(req,res,next)=>{

    if(req.cookies.token===""){
        req.flash("error","your are logged out!!");
        return res.redirect("/");
    }
    try{
        let data = jwt.verify(req.cookies.token,process.env.JWT_SECRET);
        /*data={
            email:"abcdxyz...@mail.com",
            userid:4049p8549...
        }*/ 
        req.userinfo=data;
        next();
    }
    catch(err){
        req.flash("error","something went wrong...");
        res.redirect("/");
    }

}