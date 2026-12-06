const mongoose = require("mongoose")



const connectDB = (async () => {

    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("DB connected Sucessfully!");
    }
    catch(error){
        console.error("DB connection error");
    }

})


module.exports = connectDB