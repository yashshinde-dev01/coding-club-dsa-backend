const mongoose=require('mongoose')

async function connectdb(){
    try{
         await mongoose.connect(process.env.MONGO_URI)
         console.log(`db connected succesfully `);
    }catch(err){
        console.log('failed to connect with db',err);
    }
}

module.exports=connectdb;