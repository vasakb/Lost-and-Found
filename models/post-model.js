const mongoose=require('mongoose');

const postschema=new mongoose.Schema({
    type:{
        type:String,
        enum:["lost","found"],
        required:true
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },
    category:{
        type:String,
        required:true
    },
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    location:{
        type:String,
        required:true
    },
    date:{
        type:Date,
        required:true
    },
    main_image:String,
    box1_image:String,
    box2_image:String,
    box3_image:String,
    box4_image:String,

    //found or not resolved or unresolves ??
    status:{
        type:String,
        default:"unresolved"
    },
    Contact:{
        type:Number
    }

});

module
.exports=mongoose.model("post",postschema);

/* a post class will get created 
    class post{
        constructor(data){
            this.fullname = data.fullname;
            this.email = data.email;
            this.password = data.password;
        }

        save(){}

        static create(){}

        static find(){} etc....
    }

    in Mongo-DB "posts" collection will get created and 

    module.exports will export the post class to all the other files 
*/