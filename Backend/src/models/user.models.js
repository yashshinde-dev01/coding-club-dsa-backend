const mongoose=require('mongoose')

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        require:true
    },
    password:{
        type:String,
        require:true
    },
    email:{
        type:String,
        require:true,
        unique:true
    },
    role:{
        type:String,
        enum:['user','admin'],
        default:'user'
    }
    
},{timestamps:true})

const UserModel=mongoose.model('user',userSchema)

module.exports=UserModel;

