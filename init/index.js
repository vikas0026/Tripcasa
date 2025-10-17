const mongoose = require('mongoose');
const listing = require('../modals/listing')
const initdata = require('./data.js')
const mongo_url = "mongodb://127.0.0.1:27017/wanderlust";

main().then(()=>{
    console.log("connected to db");
    
})
.catch((err)=>{
    console.log(err);
    
})
async function main(){
    await mongoose.connect(mongo_url);
}

const initDB = async ()=> {
    await listing.deleteMany({})
    initdata.data = initdata.data.map((obj)=>({
        ...obj,
        owner:'68bae54bd9d62a65584e86cd', //Vikas
        
    }))
    await listing.insertMany(initdata.data)
    console.log("data is initialised");
    
    
}

initDB()