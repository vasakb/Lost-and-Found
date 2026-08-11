const mongoose=require('mongoose');
const mgooseConnection=require('../config/mongoose-connect.js');
const { array, none } = require('../config/multer-config.js');

/* mongooseConnection = mongoose.connection */

let userSchema=new mongoose.Schema({
    fullname:String,
    email:String,
    password:String,
    
    profilepic:{
        type:String,
        default:"none"
    },

    //Lostitems is an array of "(post-ids) of lost items" 

    Lost_posts:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"post",
        default:[]
    }],

    //Founditems is an array of "(post-ids) of found items !!! "

    Found_posts:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"post",
        default:[]
    }],

    //posts is an array of post-documents
    posts:{
        type:Array,
        default:[]
    },
    notifications:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: "notification"
    }]

})

module.exports=mongoose.model("user",userSchema);

/* a user class will get created 
    class user{
        constructor(data){
            this.fullname = data.fullname;
            this.email = data.email;
            this.password = data.password;
        }

        save(){}

        static create(){}

        static find(){} etc....
    }

    in Mongo-DB "users" collection will get created
*/