if(process.env.NODE_ENV != "producton"){
    require("dotenv").config();
}


const express = require('express');
const app = express();
const mongoose = require('mongoose');
const listing = require('../TripCasa/modals/listing')
const path = require('path')
const methodoverride = require('method-override')
const ejsmate = require('ejs-mate')
const {listingschema} = require('./schema.js')
const review = require("./modals/review.js");
const {reviewschema} = require('./schema.js')
const session = require('express-session')
const mongostore = require('connect-mongo')
const flash = require('connect-flash')
const passport = require('passport')
const strategy = require('passport-local')
const User = require('./modals/user.js')
const multer = require('multer')
const {storage} = require('../TripCasa/cloudconfig.js');
const MongoStore = require("connect-mongo");
const upload = multer({storage})



app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "views"))
app.use(express.urlencoded({extended: true}))
app.use(methodoverride("_method"))
app.engine('ejs', ejsmate)
app.use(express.static(path.join(__dirname,"/public")))


//atlas DB connection
const dburl = process.env.atlasdb_url
main().then(()=>{
    console.log("connected to db");
    
})
.catch((err)=>{
    console.log(err);
    
})
async function main(){
    await mongoose.connect(dburl);
}

const store = MongoStore.create({
    mongoUrl: dburl ,
    crypto:{
        secret: process.env.secret,
    },
    touchAfter: 24 * 3600,
})
store.on("error",()=>{
     console.log("Error on MongoSessionStore",err);
     
})
//initalizing session and cookie
const sessionOption = {
    store,
    secret : process.env.secret,
    resave: false,
    saveUninitialized: true,
    cookie:{
        expires: Date.now()+ 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly: true
    },
};



app.use(session(sessionOption))
app.use(flash())
//initialize passport
app.use(passport.initialize())
app.use(passport.session())
passport.use(new strategy(User.authenticate()))

passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())


app.use((req,res,next)=>{
    res.locals.success = req.flash("success")
    res.locals.error = req.flash("error")
    res.locals.curruser = req.user;
   
    

    next();
})




//signup form
app.get("/signup",(req,res)=>{
    res.render("./users/signup")
})
app.post("/signup",async (req,res)=>{
    try {
        let {username,email,password} = req.body;
    const newuser = new User({email,username})
    const registereduser = await User.register(newuser,password)
    req.login(registereduser,(err)=>{
        if (err) {
            return next(err)
        }
        req.flash("success",`Welcome to TripCasa , ${username }`)
        res.redirect("/listings")

    })
    
    } catch (e) {
        req.flash("error", e.message)
        res.redirect("/signup")
    }
    

})
//login
app.get("/login",(req,res)=>{
    res.render("users/login.ejs")
})
app.post("/login",passport.authenticate("local",{failureRedirect: "/login",failureFlash:true}), async (req,res)=>{
    req.flash("success" , "Log in successfully")
     res.redirect("/listings")

})
//logout
app.get("/logout",(req,res)=>{
    req.logOut((e)=>{
        if (e) {
            next(e)
        }
        req.flash("success","Logout successfully")
        res.redirect("/listings")
    })
})
//index route
app.get("/listings", async (req,res)=>{
    const alllisting = await listing.find({})
   res.render("listings/index.ejs",{alllisting:alllisting})
})
//new route
app.get("/listings/new", (req,res)=> {
    if(req.isAuthenticated()){
        res.render("listings/new.ejs")

    }
    else{
        req.flash("error", "You must be logged in to create new listing!")
        return res.redirect("/login")
    }
    
})
//show id route
app.get("/listings/:id",async  (req,res)=>{
    let {id} = req.params;
    const list=   await listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner"); 
    if (!list) {
        req.flash("error", " Listing does not exist !");
        res.redirect("/listings")
    }
    res.render("listings/show.ejs",{listing: list})
})

//create route
app.post("/listings",upload.single('listing[image]'),async (req,res)=>{
   let result =  listingschema.validate(req.body)
  
   if (result.error) {
       return res.status(400).json({ success: false, message: result.error.details[0].message }); 
   }
    const newlist = new listing(req.body.listing)
    newlist.owner = req.user._id;
    let url = req.file.path
    let filename = req.file.filename
    newlist.image = {url,filename}
    await newlist.save()
    req.flash("success", "New Listing Created Successfully !");
   res.redirect("/listings")
   
   
   
  
   
})

//edit route
app.get("/listings/:id/edit",async  (req,res)=>{
     if(req.isAuthenticated()){
        let {id} = req.params;
    let list=    await listing.findById(id); 
    if (!list) {
        req.flash("error", " Listing does not exist !");
        res.redirect("/listings")
    }

    

     if (!list.owner.equals(res.locals.curruser._id)) {
        req.flash("error", "You don't have access to edit this listing!")
        return res.redirect(`/listings/${id}`)
    }
   
    res.render("listings/edit.ejs",{listing: list})

    }
    else{
        req.flash("error", "You must be logged in to edit listing!")
        return res.redirect("/login")
    }

    
})
//update route
app.put("/listings/:id",upload.single('listing[image]'), async(req,res)=>{
    let {id} = req.params;
    let list=    await listing.findById(id);

     if (!list.owner.equals(res.locals.curruser._id)) {
        req.flash("error", "You don't have access to edit this listing!")
        return res.redirect(`/listings/${id}`)
    }
   let updatedlist = await listing.findByIdAndUpdate(id,{...req.body.listing})
   if(typeof req.file !== undefined){
     let url = req.file.path
    let filename = req.file.filename
    updatedlist.image = {url,filename}
    await updatedlist.save()
   }
   req.flash("success", " Listing Updated Successfully !");
   res.redirect(`/listings/${id}`)
})

//Delete route
app.delete("/listings/:id", async(req,res)=>{
    let {id} = req.params;
    let list=    await listing.findById(id);

     if (!list.owner.equals(res.locals.curruser._id)) {
        req.flash("error", "You don't have access to delete this listing!")
        return res.redirect(`/listings/${id}`)
    }
   await listing.findByIdAndDelete(id)
   req.flash("success", " Listing Deleted Successfully !");
   res.redirect(`/listings`)
})

//reviews
app.post("/listings/:id/reviews", async(req,res)=>{

if(req.isAuthenticated()){
       let list = await listing.findById(req.params.id)
    let newreview = await new review(req.body.review);
    newreview.author = req.user._id;
    
    list.reviews.push(newreview);
    await newreview.save();
    await list.save();
    req.flash("success", "New Review Created Successfully !");
    res.redirect(`/listings/${list.id}`)

    }else{
        req.flash("error", "You must be logged in to create new review!")
        return res.redirect("/login")
    }

   


})
//delete review route
app.delete("/listings/:id/reviews/:review_id", async (req,res)=>{
    if(req.isAuthenticated()){
         let{id, review_id} = req.params
         let newreview = await review.findById(review_id);
         if(! newreview.author.equals(res.locals.curruser._id)){
                 req.flash("error","You are not the author of this review")
                 return res.redirect(`/listings/${id}`)
         }else{

            await listing.findByIdAndUpdate(id,{$pull: {reviews: review_id}})
    await review.findByIdAndDelete(review_id)
    req.flash("success", "Review Deleted Successfully !");
    res.redirect(`/listings/${id}`)
         }
       
    
    

    }else{
        req.flash("error", "You must be logged in to delete review!")
        return res.redirect("/login")
    }
    
    
    
    



})

app.listen(8080,()=>{
    console.log("hello from server");
    
})

