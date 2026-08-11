const mongoose=require('mongoose');
const { none } = require('../config/multer-config');

let notificationSchema=new mongoose.Schema({
    senderId:String,
    sendersmsg:String,
    senders_contact:String,
    recieverId:String,
    notification_msg:String,
    postID:mongoose.Schema.Types.ObjectId,
    notification_status:{
        type:String,
        default:"unresolved"
    }
})

module.exports=mongoose.model("notification",notificationSchema);

/* notification class will get created 
    class notification{

        constructor(data){
            this.fullname = data.fullname;
            this.email = data.email;
            this.password = data.password;
        }

        save(){}

        static create(){}

        static find(){} etc....
    }

    in mongo-db "notifications" collection will get created and

    module.exports will export the notification class to all the other files!!!
*/