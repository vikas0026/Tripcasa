const mongoose = require('mongoose');
const schema = mongoose.Schema;

const listingschema = new schema({
    title:{
        type: String,
        required: true,
    },
    description: String,
    image:{
        filename: String,
        url:{
        type: String,
        default: "https://images.unsplash.com/photo-1618140052121-39fc6db33972?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8bG9kZ2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60",
        set: (v) => v === "" ? "https://images.unsplash.com/photo-1618140052121-39fc6db33972?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8bG9kZ2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60": v,
        
    }},
    price: Number,
    location: String,
    country: String,
    reviews: [{
        type: schema.Types.ObjectId,
        ref:"review",
    }],
    owner: {
        type:schema.Types.ObjectId,
        ref:"User"
    }
});

const listing = mongoose.model("listing", listingschema);
module.exports = listing
