const mongodb = require("mongodb");
let _db;
const MongoClient = mongodb.MongoClient;
const mongoURI = process.env.MONGODB_URI;



const mongoClient = callback=> MongoClient.connect(mongoURI)
.then((client)=>{
    console.log("Connected successfully to Database");
    _db = client.db();
    callback();
}).catch((err)=>{
    console.log(err);
});

const getDb = () => {
    if (_db) {
        return _db;
    }
    throw new Error("No database found");
};


exports.mongoClient = mongoClient;
exports.getDb = getDb;
 