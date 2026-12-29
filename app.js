const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
require("dotenv").config({ path: path.join(__dirname, "email-credentials.env") });
const express = require("express");
const bodyParser = require("body-parser");
const app = express();
const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const authRoutes = require("./routes/auth");
const errorController = require("./controllers/errors");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoDBStore = require("connect-mongodb-session")(session);
const cookieParser = require("cookie-parser");
const { doubleCsrf } = require("csrf-csrf");
const flash = require("connect-flash");
// const Product = require("./models/products");
const User = require("./models/user");
const MONGODB_URI = process.env.MONGODB_URI;
const store = new MongoDBStore({uri:MONGODB_URI,collection:"sessions"});

const { doubleCsrfProtection, generateCsrfToken } = doubleCsrf({
    getSecret: () => "mysecretkey",
    getSessionIdentifier: (req) => req.session.id,
    cookieName: "csrf-token",
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: false },
    getCsrfTokenFromRequest: (req) => req.body._csrf,
});

// const Cart = require("./models/cart");
// const CartItem = require("./models/cat-item");
// const Order = require("./models/order");
// const OrderItem = require("./models/order-item");
app.use(bodyParser.urlencoded({extended:false}));
app.use(express.static(path.join(__dirname,"public")));
app.use(cookieParser("mysecretkey"));
app.use(session({secret:"mysecretkey",resave:false,saveUninitialized:true,store:store}));
app.use(doubleCsrfProtection);
app.use(flash());

app.set("view engine","ejs");
app.set("views","views");

app.use((req,res,next)=>{
    if(!req.session.user){
        return next();
    }
    User.findById(req.session.user._id).then((user)=>{
        req.user = user;
        next();
    }).catch((err)=>next(err));
});

app.use((req,res,next)=>{
    res.locals.isAuthenticated = req.session.isLoggedIn;
    res.locals.csrfToken = generateCsrfToken(req, res);
    next();
});

app.use(authRoutes);
app.use("/admin",adminRoutes);
app.use(shopRoutes);
app.use(errorController.get404);
app.use((err, req, res, next) => {
    // Errors raised before the res.locals middleware (e.g. a bad CSRF token) have no token yet.
    if (res.locals.csrfToken === undefined) {
        try { res.locals.csrfToken = generateCsrfToken(req, res); } catch (e) { res.locals.csrfToken = ""; }
    }
    errorController.get500(err, req, res, next);
});
mongoose.connect(MONGODB_URI).then((result)=>{
    app.listen(process.env.PORT || 3001);
}).catch((err)=>{
    console.log(err);
});

module.exports = app;

