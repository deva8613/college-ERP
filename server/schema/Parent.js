const mongoose=require('mongoose');
const parentSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true
    },
    age : {
        type : Number,
        required : true
    },
    student : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Student',
        required : true
    },
    Occupation : {
        type: String , 
        required : true
    }
})

const Parents = mongoose.model('Parent',parentSchema);
module.exports=Parents;