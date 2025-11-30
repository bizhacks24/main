const express =  require ('express');
const compression = require('compression');
const mysql = require('mysql2/promise');  
const cors = require('cors');

const http = require("http");
const { Server } = require("socket.io");
const cron = require("node-cron");


const path = require('path');
const fs = require('fs');
const {format: formatDt} = require('date-fns');



const multer = require('multer');

const Axios = require('axios');

const dotenv = require("dotenv");  // require("dotenv").config(); 
dotenv.config({ path: "./.env" });

const moment = require('moment');

// *** IMPORTANT - DATE MANIPULATIONS *** 
//     To make sure your 'YYYY-MM-DD' string is parsed as a true local date (without UTC drift), use customParseFormat.
//     parsed as local date without time zone shift
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const customParseFormat = require('dayjs/plugin/customParseFormat');
const isSameOrBefore = require('dayjs/plugin/isSameOrBefore'); // 🔁 IMPORT

dayjs.extend(utc);
dayjs.extend(customParseFormat); // 🔁 EXTEND
dayjs.extend(isSameOrBefore); // 🔁 EXTEND




const {Buffer} = require('buffer');


const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');

// const session = require('express-session');
// const RedisStore = require('connect-redis')(session);
// const redis = require('redis');
// const redisClient = redis.createClient();

// const session = require('express-session');
// const Redis = require('connect-redis');
// const redis = require('redis');
// const client = redis.createClient(); // Create a Redis client
// const RedisStore = Redis(session); // Pass session object to connect-redis

const app = express();
const portNum = process.env.REACT_APP_PORT_EXPRESS || 8825;   // process.env.PORT || 8880;

const corsOptions = {
    origin: [process.env.REACT_APP_PUBLIC_URL, 'http://localhost:3125'],  // Allow these origins
    credentials:true,            
    optionSuccessStatus:200
}


// app.use(cors());
app.use(cors(corsOptions));

// ✅ Enable trust for X-Forwarded-For headers
app.set('trust proxy', true);
app.use(cookieParser(process.env.SESSION_SECRET || 'Godislove'))


// app.use(express.json());
// app.use(express.json({limit: '1024mb'}));  //  Failed to load resources: the server responded with a status of 413 (Payload Too Large)

// Use express's built-in JSON parser (Express 4.16.0 and Later )
app.use(express.json({ limit: '1024mb' })); // Parse JSON payloads
app.use(express.urlencoded({ limit: '50mb', extended: true })); // Parse URL-encoded payloads

app.use((req, res, next) => {
  res.setTimeout(500000, () => {  // Set to a higher timeout value (in ms)
    console.log('Request timed out');
    res.status(504).send('Gateway Timeout');
  });
  next();
});


// Enable gzip compression
app.use(compression()); // Compress all HTTP responses






const server = http.createServer(app); // Attach Express app to HTTP server

// Initialize Socket.IO
// const io = new Server(server, {
//     cors: {
//         origin: "*", // Allow connections from any frontend
//         methods: ["GET", "POST"] // This is now inside the correct place
//     }, 
//     pingInterval: 10000,  // Send a ping every 10 seconds
//     pingTimeout: 90000    // Wait 90 seconds before disconnecting
// });

// // Listen for WebSocket connections
// io.on("connection", (socket) => {
//     console.log("🔥 New WebSocket Connection:", socket.id);

//     // ✅ Handle "resync_data" request from client
//     socket.on("resync_data", () => {
//         console.log(`♻️ Resyncing data for ${socket.id}...`);
//         socket.emit("restore_previous_state", { 
//             message: "Here’s the data you missed while offline!" 
//         });
//     });
    
//     socket.emit("welcome", { message: "🎉 Welcome to WebSocket!" });
    
//     // ✅ Listen for "ping" from the client
//     socket.on("ping", () => {
//         console.log("📡 Received 'ping' from client, sending 'pong'");
//         socket.emit("pong"); // 🔥 Send "pong" back to the client
//     });
    
//     // ✅ Handle disconnections
//     socket.on("disconnect", (reason) => {
//         console.log(`❌ Client Disconnected: ${socket.id}, Reason: ${reason}`);
        
//         if (reason === "ping timeout") {
//             console.warn(`⚠️ Client ${socket.id} disconnected due to ping timeout. They may reconnect soon.`);
//         }
//     });
    
    

// });




const session = require('express-session');
const redis = require('redis');
const connectRedis = require('connect-redis');


// Create a Redis client 
const redisClient = redis.createClient({
  host: '127.0.0.1',
  port: 6381,    // default Redis port
  retry_strategy: function(options) {
    // Retry a few times before completely giving up on the Redis connection
    if (options.attempt > 5) {
      return undefined;  // Stop retrying after 5 attempts
    }
    return Math.min(options.attempt * 100, 3000);
  }
}); // Use default Redis connection options or configure as needed


// Create a Redis store using the connect-redis
const RedisStore = connectRedis(session);

// Setup the session with Redis store
app.use(session({
    store: new RedisStore({
        client: redisClient ,  // Set the Redis client here
        ttl: 3600,  // Session TTL (time to live: 1hour), adjust if needed
        disableTouch: true,  // Option to disable automatic session touch
    }),
    
    name: 'ePortalHRIS_SID', // <-- Specify your new cookie name here

    secret: process.env.SESSION_SECRET || 'Godislove',
    resave: false,  // Do not resave session if it has not been modified
    saveUninitialized: false,  // Do not save empty sessions
    cookie: {
        // domain: '.example.com', // Allows cookie sharing between subdomains
        secure: false,  // Set to `true` if using https in production
        httpOnly: true,  // Prevents JavaScript access to cookies
        // maxAge:  1000 * 60 * 60 * 24,  // Optional: Set the session cookie expiry time (Session expires after 1 day)
    }
}));

redisClient.on('connect', () => console.log('Connected to Redis.'));
redisClient.on('error', (err) => {console.error('Redis connection error: ', err);});



const bcryptjs = require('bcryptjs');
const { start } = require('repl');
const e = require('express');
const saltRounds = 10;

let curUser = {profile: {}, gateways: [] }


// Middleware to ensure the user is logged in, use as Callback function, Ex. app.get('/protected-resource', authenticate, (req, res) => {
function authenticate(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Unauthorized access.' });
    }
  }

// Function to hash the password
async function encryptPassword(password) {
    
    const salt = await bcryptjs.genSalt(saltRounds); // Generate salt
    const hashedPassword = await bcryptjs.hash(password, salt); // Hash password
    
    return hashedPassword;

}




// import generatePdf from '../client/src/api-eportal/ts/generatePdf';
// const generatePdf = require('../client/src/api-eportal/generatePdf');
// import generatePdf from '../client/src/api-eportal/generatePdf';



// =======================================================================================================================================
//  MIDDLE WARE
// =======================================================================================================================================

// 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
// res.setHeader("Authorization", "AUTHCODE")

// res.setHeader("Content- ", "application/json") orig ito

// app.use((req, res, next) => {
//         res.setHeader("Access-Control-Allow-Origin", "*");   // http://localhost:3000
//         res.setHeader("Access-Control-Allow-Credentials", "true");
//         res.setHeader("Access-Control-Allow-Methods", "OPTIONS,HEAD,GET,POST,PUT,PATCH,DELETE");
//         res.setHeader("Access-Control-Allow-Headers", "Host, Content-Type,X-Amz-Date,Authorization,X-api-hrportal-Key,X-Amz-Security-Token,X-XSRF-TOKEN, Origin, Access-Control-Request-Origin, Access-Control-Request-Method, Access-Control-Request-Headers, Access-Control-Allow-Origin, access-control-allow-origin, Access-Control-Allow-Credentials, access-control-allow-credentials, Access-Control-Allow-Headers, access-control-allow-headers, Access-Control-Allow-Methods, access-control-allow-methods");   // Content-Type, X-Requested-With, Authorization
//         res.setHeader("Content-Type", "application/x-www-form-urlencoded; charset=UTF-8")
//         res.setHeader("Access-Option-Success-Status", "200")
       
//         next();
//   });

// 

// origin: `${process.env.REACT_APP_PUBLIC_URL}`, 
// 'access-control-allow-credentials': 'X-Requested-With, content-type',



  





  // app.use(bodyParser.json({ limit: '1024mb' }));
  // app.use(bodyParser.urlencoded({ limit: '100mb', extended: true }));
      
        
   

//   app.use(cors(
//     {
//         allRoutes: true,
//         allowOrigins: '*',
//         allowCredentials: true,
//         allowAnyOriginWithCredentialsUnsafe: true,
//         allowRequestHeaders : 'Content-Type, X-Requested-With Authorization',
//         atoptionSuccessStatus: 200
//     }));
  


// var corsOptions = {
//     allRoutes: true,
//     allowOrigins: '*',
//     allowCredentials: true,
//     allowAnyOriginWithCredentialsUnsafe: true,
//     methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
//     allowRequestHeaders : 'Content-Type, X-Requested-With Authorization',
//     atoptionSuccessStatus: 200
//   }



 // =======================================================================================================================================
//METHOD #1 (this is working!!!):
// =======================================================================================================================================

// const _dirname =  path.resolve(__dirname);
// const buildPath = path.join(_dirname, '..', 'client' , 'build');  // the path directory of your build package!

// console.log(`_dirname: ${_dirname}`)
// console.log(`buildPath: ${buildPath}`)

// app.use(express.static(buildPath));

// app.get('/', (req, res) => {
//    res.sendFile(buildPath + '/index.html');

//})

        



// =======================================================================================================================================
// METHOD #2 (this is working!!!):
// =======================================================================================================================================

let root = "";

if (process.env.REACT_APP_NODE_ENV === 'development') {
  
        root = require('path').join( __dirname, '../../','public')

        console.log (`__dirname: ${__dirname}`)
        console.log (`development root: ${root}`)
        console.log(`res.sendfile ${path.join(__dirname,'../../', 'public', 'index.html')}`)

        app.use(express.static(root));
        
        app.get('/', (req, res) => {
                            res.sendFile(path.join(__dirname,'../../', 'public', 'index.html'));  
                });

} else if (process.env.REACT_APP_NODE_ENV === 'production') {
    
        root = require('path').join(__dirname, '../', 'build');
        // root = require('path').join(__dirname, './');
        
        console.log (`production root: ${root}`)
        console.log (`sendFile: ${root}`)

        app.use(express.static(root));

        app.get('/', (req, res) => {
                             res.sendFile(path.join(root, 'index.html'));
                            // res.sendFile(path.join(__dirname, './', 'index.html'));
                     
                }); 
                
                
        app.next;        
}








// ================================================================================================================================================================
// Database Connection
// ================================================================================================================================================================

var db = null;

// createConnection versus createPool

if (process.env.REACT_APP_NODE_ENV === 'development') {

        // db = mysql.createConnection(
        //     {
        //         host:       "127.0.0.1",
        //         port:       "3306",
        //         user:        "u580469651_root",
        //         password:    "Admin101#",
        //         database:    "u580469651_archway",
        //     }
        // );
        db = mysql.createPool(
            {
                
                host:        "127.0.0.1",
                port:        "3306",
                user:        "root",
                password:    "Admin101#",
                database:    "bernales",
                connectionLimit: 10,
                waitForConnections: true,        // ✅ Recommended
                queueLimit: 0,                   // 0 = unlimited queued connections
                connectTimeout: 10000,
                acquireTimeout: 10000
                
                // queryFormat:  function (query, values) {
                             
                //                     if (!values) return query;

                //                     return query.replace (/\:(\w+)/g, function (txt, key) 
                //                                                     {
                //                                                             if (values.hasOwnProperty(key)) {
                //                                                                 return this.escape (values[key]);
                //                                                             }              
                //                                                             return txt;     
                //                                                         }.bind(this)
                //                                         );

                //                }
            }
        );

        console.log(``) ;
        console.log(`Accessing Localhost Database ... Done.`) ;
        console.log(`------------------------------------------------`) ;
        console.log(``) ;

} else {

        // db = mysql.createConnection(
        //     {
        //         host:       "127.0.0.1",
        //         port:       "3306",
        //         user:       "root",
        //         password:   "EliteAccess101#",
        //         database:   "archway-plus", 
        //     }
        // );
        
     
        db = mysql.createPool(
                {
                    // cloud connect
                    // connectionLimit : 10,
                    // host:       "127.0.0.1",
                    // port:       "3306",
                    // user:       "root",
                    // password:   "EliteAccess101#",
                    // database:   "uprising-plus",
                    
                    // local connect
                    
                    host:        "127.0.0.1",
                    port:        "3306",
                    user:        "root",
                    password:    "Admin101#",
                    database:    "bernales", 
                    connectionLimit: 10,
                    waitForConnections: true,        // ✅ Recommended
                    queueLimit: 0,                   // 0 = unlimited queued connections
                    connectTimeout: 10000,
                    acquireTimeout: 10000
            



                    // queryFormat: function (query, values) {
                             
                    //                     if (!values) return query;

                    //                     return query.replace (/\:(\w+)/g, function (txt, key) 
                    //                                                     {
                    //                                                         if (values.hasOwnProperty(key)) {
                    //                                                             return this.escape (values[key]);
                    //                                                         }              
                    //                                                         return txt;     
                    //                                                     }.bind(this)
                    //                                         );

                    //              }
                }
        );
     
    
        console.log(``) ;
        console.log(`Production but Accessing Localhost Database ... Done.`) ;
        console.log(`------------------------------------------------`) ;
        console.log(``) ;


        // console.log(``) ;
        // console.log(`Accessing Remote Database ... Done.`) ;
        // console.log(`------------------------------------------------`) ;
        // console.log(``) ;

}
    



const storageEngine  = multer.diskStorage({
      destination: (req, file, cb) => {
          cb(null, `${root}/assets/images/etc`);
      },
      filename: (req, file, cb) => {
          cb(null, file.filename + "_" + Date.now() + path.extname(file.originalname));
      }
});

const storageMu = multer(
            {   
                storage: storageEngine,
                 
            }            
        )



        



         
// app.post ('/api-eportal/upload', storageMu.single('file'), (req, res) => {
// app.post ('/api-eportal/upload', storageMu.fields([{name: 'file'},{name: 'photo'}]),  (req, res) => {
// app.post ('/api-eportal/upload', storageMu.any(),  (req, res) => {

// ================================================================================================================================================================
// SMPP Connection to dinstar
// ================================================================================================================================================================






app.post ('/api-eportal/upload',  storageMu.array('files'), (req, res) => {

        console.log ('req.files ...');
        console.log (req.files [0]); // This will print all information about the file being passed in to the console.
        console.log (`req.files.length ${req.files.length}`)
        //console.log ('req.body ... -------------------------------------');

        const ID = req.files[0].originalname;
        const Filename =  req.files[0].filename;   // req.files.file[0];   //image_12345.png
        const Remarks = 'THE GREAT 102!';

        console.log(`ID ${ID}`)

        // method 1: reserved codes
        // fs.readFileSync(req.files[0].path,  (err, Photo) => {                  

        //     const sqlUpdate = ` UPDATE tblephotos SET Filename = ?, Photo = ?, Remarks = ? 
        //                         WHERE EmployeeID = TRIM('${ID}')
        //                         `;

        //         db.query (sqlUpdate, [Filename, Photo, Remarks], (err, result) => {
                    
        //             if (err) return res.json({Message: err});
                    
        //             return res.json({Status: "Success"});
                
        //         })

        // });        

    
        // method 2: Bufferize the file before saving to database table with blob column. (Important)
        const dataBuffer =  Buffer.from(fs.readFileSync(req.files[0].path))
        const Photo = dataBuffer;
            
        const sqlSelect = ` SELECT * FROM tblephotos WHERE EmployeeID = TRIM('${ID}') `;     // IF ID's exist

        const sqlInsert = ' INSERT INTO tblephotos (EmployeeID, Filename, Photo, Remarks) VALUES(?,?,?,?) ';

        const sqlUpdate = ` UPDATE tblephotos SET Filename = ?, Photo = ?, Remarks = ? 
                            WHERE EmployeeID = TRIM('${ID}')
                        `;
    
        db.query (sqlSelect , (err, result) => {
            
            // console.log (`result ${JSON.stringify(result[0])}`)
            // console.log (`result ${result.length}`)
            
            if (err) return res.json({Message: err});

            if (result.length > 0 ) {
                    db.query (sqlUpdate, [Filename, Photo, Remarks], (err, result) => {
                    
                        if (err) return res.json({Message: err});
                        
                        return res.json({Status: "Success"});
                    
                    })
            } else {
                db.query (sqlInsert, [ID, Filename, Photo, Remarks], (err, result) => {
                    
                    if (err) return res.json({Message: err});
                    
                    return res.json({Status: "Success"});
                
                })

            }
        
        });
                        

})





/*
app.get ('/api-hrportal', (req, res) => res.send(JSON.stringify(req.params)));

const formdata = new FormData();

formdata.append ("idko", 12323) 

Axios.get ('http://localhost:8000/api-hrportal',  { params: { answer: 42 } })
     .then (res => console.log (`res.result ${JSON.stringify(res.params)}`))
     .catch (err => console.log (`err ${err}`) )

*/
             



// ================================================================================================================================================================
// User Authentication: http://localhost:8800/api-eportal/users
// ================================================================================================================================================================


app.post ('/api-eportal/users/register', (req, res) => {
   
   const Username = req.body.Username;
   const Password = req.body.Password;
   
   bcrypt.hash(Password, saltRounds, (err, hash) => {
        
        if (err) {
           console.log (err)
        }
        
        db.query("INSERT INTO users (Username, Password) VALUES (?, ?)", [Username, hash], (err, result) => {
           console.log (err)  
        })   

   })


})

// --- reserve code ----
// app.post('/api-eportal/users', (req, res) => {
   
//    const Username = req.body.Username;
//    const Password = req.body.Password;

//    db.query ("SELECT * FROM tblusers WHERE Username = ?;", Username, (err, result) => {

//           if (err) {
//               return res.send({err: err});   
//           } 
          
//           if (result.length > 0) {
          
//              bcrypt.compare(Password, result[0].Password, (err, response) => {
//                 if (response) {
//                      req.session.user = result;
//                      res.send(result);
//                 } else {
//                      res.send({message: 'Wrong username/password combination!'});
//                 }
//              });  
            
//           } else {
//               res.send ({message: 'User does not exist!'});
//           }
//     })

// })


app.post("/api-eportal/generatePdf", async (req, res) => {
    // Calling the template render func with dynamic data
    const result = await generatePdf(req.body);
  
    // Setting up the response headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=export.pdf`);
  
    // Streaming our resulting pdf back to the user
    result.pipe(res);
});




app.get ('/api-eportal/areacodes', (req, res) => {
    
     db.query( `SELECT AreaCode, Location
                FROM tblareacode
                ORDER BY ID ASC;`

            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});

app.get('/api-eportal/userAuthentication/validate---OLDCODES-0501-2025',  (req, res) => {
   
        const Username         =    req.query.Username;
        const Password         =    req.query.Password;    
        const isValidate       =    req.query.isValidate;
        const isAdminAccess    =    req.query.isAdminAccess;
      
        
        // const hash ='$2a$10$QsZ2622x/hZzHGEYilLObOS2ullsUd/sMCEHdl6Yi5zGhMc7jhF/W';
        
        
        // const qry = `SELECT USRCode, Username, Password, GrpCode, isRecordLevelRightsAccess FROM tblusers WHERE isAdminAccess = ${isAdminAccess} And Username = ? AND Password = ?` ;
        const qry = `SELECT USRCode, Username, Password, Photo, tblusergroups.GrpCode, tblusergroups.GrpName, isRecordLevelRightsAccess, isLimitedAccess, isAdminAccess , tblusers.EmployeeID
                     FROM (tblusers LEFT JOIN tblusergroups ON tblusers.GrpCode = tblusergroups.GrpCode) 
                     WHERE Username = ? ` ;

        const options = [Username, Password]; 
        
        db.query( qry , [...options],  (err, result) => {
    
            if (err) {
                    console.log(`server-db side (err): ${err}`)
                    return res.send({Username, isValidate: false, err: err});   
            } 
            
            
            if (result.length > 0) { 
                    // console.log ({USRCode:  result[0].USRCode, Username, isValidate: true, GrpCode:  result[0].GrpCode , isRecordLevelRightsAccess: result[0].isRecordLevelRightsAccess });
                    
                    const pass =  
                    result.map( (user, idx) => {
    
                            bcryptjs.compare(Password, user.Password, function(err, result) {
                                
                                if (err) { 
                                    console.log(`server failed to give an access right to a user: ${ Username.replace(/\s/g, '')  !== ''? Username : '?'  } `)  
                                    throw (err); 
                                }
                                
                                if (result) {
                                    
                                     if (user.Username === Username) {
                                          
                                          console.log(`PASSWORD MATCHED !!!`);
                                          console.log(`server granted access to a user: ${user.Username}`);
                                          
                                          curUser = {profile: {USRCode: user.USRCode, Username}, gateways: [] }
                                          
                                          // Store user data in session
                                           req.session.user = { USRCode: user.USRcode, Username, GrpCode: user.GrpCode, isAdminAccess: user.isAdminAccess, message: 'Access granted!' }
                                          
                                          return res.send ({USRCode: user.USRCode, Username, Password, ConfirmedPassword: Password, GrpCode: user.GrpCode, GrpName: user.GrpName, EmployeeID: user.EmployeeID, isRecordLevelRightsAccess: user.isRecordLevelRightsAccess,  isLimitedAccess: user.isLimitedAccess, isAdminAccess: user.isAdminAccess,   isValidate: true, message: 'Access granted!'})
                                          // return res.send ({USRCode: result[0].USRCode, Username, GrpCode: result[0].GrpCode, isRecordLevelRightsAccess: result[0].isRecordLevelRightsAccess, isValidate: true, message: 'Access granted!'})

                                     } else {
                                        
                                         return res.send ({isValidate: false, message: 'Access denied!, Username and Password are not matched!'})
                                          console.log(`Username and Password are not matched, Please try again.`);
                                          console.log(`Hint: USERNAME AND PASSWORD ARE CASE SENSITIVE !!!`);
                                     }
                                
                                }
    
                            });
                    
                        // return false;    
                        return res.send ({isValidate: false, message: 'Access denied!'})
    
                    });
    
                    // console.log (`pass ${JSON.stringify(pass)}`)
                    if (!pass.every(Boolean)) { 
                        console.log(`PASSWORD NOT MATCHED !!!`);
                        return res.send ({isValidate: false, message: 'Access denied!, Password not matched!'})
                    }
                  
    
    
            } else {
    
                    console.log(`server failed to give an access right to a user: "${ Username.replace(/\s/g, '')  !== ''? Username : '?'  }" , not exist!`)  
                    return res.send( {Username, Password, isValidate: false, message: 'Wrong username/password combination!'} );
            } 
        }); 
    
    
})

app.get('/api-eportal/userAuthentication/validate-OLD1',  (req, res) => {
   
    const Username         =    req.query.Username;
    const Password         =    req.query.Password;    
    const isValidate       =    req.query.isValidate;
    const isAdminAccess    =    req.query.isAdminAccess;
  
    
    // const hash ='$2a$10$QsZ2622x/hZzHGEYilLObOS2ullsUd/sMCEHdl6Yi5zGhMc7jhF/W';
    
    
    // const qry = `SELECT USRCode, Username, Password, GrpCode, isRecordLevelRightsAccess FROM tblusers WHERE isAdminAccess = ${isAdminAccess} And Username = ? AND Password = ?` ;
    const qry = `SELECT USRCode, Username, Password, Photo, tblusergroups.GrpCode, tblusergroups.GrpName, isRecordLevelRightsAccess, isLimitedAccess, isAdminAccess , tblusers.EmployeeID
                 FROM (tblusers LEFT JOIN tblusergroups ON tblusers.GrpCode = tblusergroups.GrpCode) 
                 WHERE Username = ? ` ;

    const options = [Username, Password]; 
    
    db.query(qry, [Username], (err, result) => {
        if (err) {
            console.log(`server-db side (err): ${err}`);
            return res.send({ Username, isValidate: false, err });
        }
    
        if (result.length === 0) {
            console.log(`server failed to give access to "${Username}" - user does not exist.`);
            return res.send({ Username, Password, isValidate: false, message: "Wrong username/password combination!" });
        }
    
        const user = result[0]; // Get the first matched user
      
        bcryptjs.compare(Password, user.Password, (err, isMatch) => {
            if (err) {
                console.log(`server failed to give access to user: ${Username}`);
                return res.send({ isValidate: false, message: "Server error during password validation!" });
            }
    
            if (!isMatch) {
                console.log(`Username and password are not matched. Try again.`);
                return res.send({ isValidate: false, message: "Access denied! Incorrect username or password." });
            }
    
            console.log(`PASSWORD MATCHED! Access granted to: ${user.Username}`);
    
            req.session.user = {
                USRCode: user.USRCode,
                Username: user.Username,
                GrpCode: user.GrpCode,
                isAdminAccess: user.isAdminAccess,
                message: "Access granted!"
            };
    
            return res.send({
                USRCode: user.USRCode,
                Username: user.Username,
                GrpCode: user.GrpCode,
                GrpName: user.GrpName,
                EmployeeID: user.EmployeeID,
                isRecordLevelRightsAccess: user.isRecordLevelRightsAccess,
                isLimitedAccess: user.isLimitedAccess,
                isAdminAccess: user.isAdminAccess,
                isValidate: true,
                message: "Access granted!"
            });
        });
    });


})


app.get('/api-eportal/userAuthentication/validate-OLD2', (req, res) => {

    const { Username, Password, isValidate, isAdminAccess } = req.query;

    const qry = `
        SELECT USRCode, Username, Password, Photo, tblusergroups.GrpCode, 
            tblusergroups.GrpName, isRecordLevelRightsAccess, 
            isLimitedAccess, isAdminAccess, tblusers.EmployeeID
        FROM tblusers 
        LEFT JOIN tblusergroups ON tblusers.GrpCode = tblusergroups.GrpCode
        WHERE Username = ?
    `;

    db.query(qry, [Username], (err, result) => {

        if (err) {
            console.error("🔴 Database error:", err);
            return res.status(500).send({ isValidate: false, message: "Database error", err });
        }

        if (result.length === 0) {
            console.log(`❌ No user found with username: "${Username}"`);
            return res.send({ isValidate: false, message: "Invalid username or password" });
        }

        const user = result[0]; // Get the first matched user

        bcryptjs.compare(Password, user.Password, (err, isMatch) => {

            if (err) {
                console.error("🔴 bcryptjs error:", err);
                return res.status(500).send({ isValidate: false, message: "Internal error during authentication" });
            }

            if (!isMatch) {
                console.log("❌ Password mismatch");
                return res.send({ isValidate: false, message: "Invalid username or password" });
            }

            console.log(`✅ Access granted to user: ${user.Username}`);

            req.session.user = {
                USRCode: user.USRCode,
                Username: user.Username,
                GrpCode: user.GrpCode,
                isAdminAccess: user.isAdminAccess,
                message: "Access granted"
            };

            return res.send({
                USRCode: user.USRCode,
                Username: user.Username,
                GrpCode: user.GrpCode,
                GrpName: user.GrpName,
                EmployeeID: user.EmployeeID,
                isRecordLevelRightsAccess: user.isRecordLevelRightsAccess,
                isLimitedAccess: user.isLimitedAccess,
                isAdminAccess: user.isAdminAccess,
                isValidate: true,
                message: "Access granted"
            });
        });
    });

});

app.get('/api-eportal/userAuthentication/validate-OLDORIG-1127-2025', async (req, res) => {

    const { Username, Password } = req.query;

    const qry = `
        SELECT USRCode, Username, Password, Photo, tblusergroups.GrpCode, 
            tblusergroups.GrpName, isRecordLevelRightsAccess, 
            isLimitedAccess, isAdminAccess, tblusers.EmployeeID
        FROM tblusers 
        LEFT JOIN tblusergroups ON tblusers.GrpCode = tblusergroups.GrpCode
        WHERE Username = ?
    `;

    try {
        const result = await dbUtils.query(qry, [Username]);

        if (result.length === 0) {
            console.log(`❌ No user found with username: "${Username}"`);
            return res.status(200).send({
                isValidate: false,
                message: "Invalid username or password"
            });
        }
        console.log('user/validate: ', result[0])
        const user = result[0];

        const isMatch = await bcryptjs.compare(Password, user.Password);

        if (!isMatch) {
            console.log("❌ Password mismatch");
            return res.status(200).send({
                isValidate: false,
                message: "Invalid username or password"
            });
        }

        console.log(`✅ Access granted to user: ${user.Username}`);

        // Store session (optional depending on session config)
        req.session.user = {
                            USRCode: user.USRCode,
                            Username: user.Username,
                            GrpCode: user.GrpCode,
                            isAdminAccess: user.isAdminAccess,
                            message: "Access granted!"
        };

        return res.status(200).send({
                            USRCode: user.USRCode,
                            Username: user.Username,
                            GrpCode: user.GrpCode,
                            GrpName: user.GrpName,
                            EmployeeID: user.EmployeeID,
                            isRecordLevelRightsAccess: user.isRecordLevelRightsAccess,
                            isLimitedAccess: user.isLimitedAccess,
                            isAdminAccess: user.isAdminAccess,
                            isValidate: true,
                            message: "Access granted!"
        });

    } catch (err) {
        console.error("🔴 Server error during validation:", err);
        return res.status(500).send({
                                        isValidate: false,
                                        message: "Internal server error",
                                        error: err.message
        });
    }

})


app.post('/api-eportal/userAuthentication/validate', async (req, res) => {

  const { Username, Password, DeviceID, isAdminAccess = false } = req.body || {};
  const startTime = Date.now();

  if (!Username || !Password) {
    return res.status(400).json({ isValidate: false, message: 'Username and Password are required.' });
  }

  const timeout = setTimeout(() => {
    if (!res.headersSent) {
      console.error("❌ Auth validate timed out");
      res.status(504).json({ isValidate: false, message: "Authentication timed out" });
    }
  }, 20000);

  try {
    // Step 1: Fetch user with retry
    let rows;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        
        console.time('DB:UserLookup');

        [rows] = await db.execute(`
          SELECT u.USRCode, u.Username, u.Password, u.Photo, u.EmployeeID, g.GrpCode, g.GrpName,
                 u.isRecordLevelRightsAccess, u.isLimitedAccess, u.isAdminAccess
          FROM tblusers u
          LEFT JOIN tblusergroups g ON u.GrpCode = g.GrpCode
          WHERE u.Username = ?
          LIMIT 1
        `, [Username.trim()]);
        
        console.timeEnd('DB:UserLookup');
        break;

      } catch (err) {
        console.warn(`⚠️ DB retry ${attempt} failed:`, err.message);
        if (attempt === 3) throw err;
        await new Promise(res => setTimeout(res, 300));
      }
    }

    if (!rows || rows.length === 0) {
      clearTimeout(timeout);
      return res.status(401).json({ isValidate: false, message: 'Wrong username/password combination!' });
    }

    const user = rows[0];

    // Step 2: Password check
    let isMatch = false;
    try {
      isMatch = bcryptjs.compareSync(Password, user.Password);
    } catch (err) {
      console.warn("⚠️ bcrypt fallback:", err.message);
      isMatch = Password === user.Password;
    }

    if (!isMatch) {
      clearTimeout(timeout);
      return res.status(401).json({ isValidate: false, message: 'Access denied! Incorrect username or password.' });
    }

    // Step 3: Gateway lookup (no cache)
    // console.time('DB:GatewayLookup');
    // const [result] = await db.query(`
    //   SELECT s.Gateway, s.Type
    //   FROM tblsmssettings s
    //   INNER JOIN tblUserGateways ug ON s.ID = ug.ID
    //   WHERE ug.IsAssign = 1 AND ug.IsDefault = 1 AND ug.USRCode = ?
    //   ORDER BY ug.UGTWID ASC
    //   LIMIT 1
    // `, [user.USRCode]);
    // console.timeEnd('DB:GatewayLookup');

    // let gateway = result.length ? result[0].Gateway : null;
    // let gatewayType = result.length ? result[0].Type : 'Dinstar';

    // // Fallback if no default gateway
    // if (!gateway) {
    //   const [fallback] = await db.query(`
    //     SELECT s.Gateway, s.Type
    //     FROM tblsmssettings s
    //     INNER JOIN tblUserGateways ug ON s.ID = ug.ID
    //     WHERE ug.IsAssign = 1 AND ug.USRCode = ?
    //     ORDER BY ug.UGTWID ASC
    //     LIMIT 1
    //   `, [user.USRCode]);
    //   gateway = fallback.length ? fallback[0].Gateway : null;
    //   gatewayType = fallback.length ? fallback[0].Type : 'Dinstar';
    // }

    // Step 4: Save session
    req.session.user = {
            USRCode: String(user.USRCode || ''),
            Username: String(user.Username || ''),
            GrpCode: String(user.GrpCode || ''),
            GrpName: String(user.GrpName || ''),
            EmployeeID: String(user.EmployeeID || ''),
            isRecordLevelRightsAccess: Number(user.isRecordLevelRightsAccess || 0),
            isLimitedAccess: Number(user.isLimitedAccess || 0),
            isAdminAccess: Number(user.isAdminAccess || 0),
            isValidate: true,
            DeviceID: DeviceID || ''
    };

    await new Promise(resolve => {
      req.session.save(err => {
        if (err) console.error("❌ Session save error:", err);
        resolve();
      });
    });

    // Step 5: Respond
    clearTimeout(timeout);
    const { Password: _pw, Photo: _photo, ...userSafe } = user;

    const elapsed = Date.now() - startTime;
    if (elapsed > 1000) console.warn(`🐢 Slow login (${elapsed}ms): ${Username}`);


    console.log('✅ Access granted to user:', {
      ...userSafe,
      isValidate: true,
      message: 'Access granted!'
    });

    return res.status(200).json({
      ...userSafe,
      isValidate: true,
      message: 'Access granted!'
    });

  } catch (err) {
    clearTimeout(timeout);
    console.error('❌ Auth error:', err);
    return res.status(500).json({ isValidate: false, message: 'Server error' });
  }
});


app.get('/api-eportal/userAuthentication/validatePwd',  (req, res) => {
   
    const Username         =    req.query.Username;
    const Password         =    req.query.Password;    
    const isValidate       =    req.query.isValidate;
    const isAdminAccess    =    req.query.isAdminAccess;
  
    
    // const hash ='$2a$10$QsZ2622x/hZzHGEYilLObOS2ullsUd/sMCEHdl6Yi5zGhMc7jhF/W';
    
    const qry = ` SELECT USRCode, Username, Password, Photo, tblusergroups.GrpCode, tblusergroups.GrpName, isRecordLevelRightsAccess, isLimitedAccess, isAdminAccess, tblusers.EmployeeID
                  FROM (tblusers LEFT JOIN tblusergroups ON tblusers.GrpCode = tblusergroups.GrpCode) 
                  WHERE Username <> ? `;

    const options = [Username, Password]; 
    
    db.query(qry, [Username], (err, result) => {
        if (err) {
            console.log(`server-db side (err): ${err}`);
            return res.send({ Username, isValidate: false, err });
        }
    
        if (result.length === 0) {
            console.log(`User does not exist.`);
            return res.send({ Username, Password, isValidate: false, message: "Wrong username/password combination!" });
        }
    
        const user = result[0]; // Get the first matched user
    
        bcryptjs.compare(Password, user.Password, (err, isMatch) => {
            if (err) {
                console.log(`server failed to give access to user: ${Username}`);
                return res.send({ isValidate: false, message: "Server error during password validation!" });
            }
    
            if (!isMatch) {
                console.log(`Username and password are not matched. Try again.`);
                return res.send({ isValidate: false, message: "Access denied! Incorrect username or password." });
            }
    
            console.log(`PASSWORD MATCHED! Access granted to: ${user.Username}`);
    
            req.session.user = {
                USRCode: user.USRCode,
                Username: user.Username,
                GrpCode: user.GrpCode,
                isAdminAccess: user.isAdminAccess,
                message: "Access granted!"
            };
    
            return res.send({
                USRCode: user.USRCode,
                Username: user.Username,
                GrpCode: user.GrpCode,
                GrpName: user.GrpName,
                EmployeeID: user.EmployeeID,
                isRecordLevelRightsAccess: user.isRecordLevelRightsAccess,
                isLimitedAccess: user.isLimitedAccess,
                isAdminAccess: user.isAdminAccess,
                isValidate: true,
                message: "Access granted!"
            });
        });
    });


})




app.get('/api-eportal/logout', (req, res) => {

    console.log('Logout route triggered');

    const { path } = req.query;
    
    // IMPORTANT: Define the secure setting once
    const isProductionHttps = process.env.NODE_ENV === 'production' && req.protocol === 'https';


    // --- 1. Define Cookie Options to Match Creation ---
    
    // Options for the 'device_id' (Application Cookie)
    const deviceIdCookieOptions = {
        signed: true,
        sameSite: 'Lax', 
        secure: isProductionHttps, 
        // NOTE: If you used 'path' or 'domain' on creation, they MUST be here.
    };
    
    // Options for the 'connect.sid' (Session Cookie)
    // NOTE: We only include secure here to match the dynamic setting.
    const sessionCookieOptions = {
        secure: isProductionHttps,
        // If you were using the optional maxAge, you would omit it here.
    };
    
    // --- 2. Clear Application Cookie (Synchronous) ---
    res.clearCookie('device_id', deviceIdCookieOptions);

    // --- 3. Destroy Session (Asynchronous) ---
    req.session.destroy((err) => {
        
        // 4. Explicitly clear the Session Cookie
        res.clearCookie('ePortalHRIS_SID', sessionCookieOptions);
        
        if (err) {
            console.error('❌ Session destruction error:', err);
            // Even if the session store fails, the client's cookies are clear.
        }
        
        // 5. Send Success Response
        res.json({ 
            success: true, 
            message: 'Logged out successfully', 
            redirectPath: path || '/'
        });
    });

});    
  


app.get('/api-eportal/userAuthentication/privileges/usertype',  (req, res) => {
   
    const GrpCode = req.query.GrpCode;
    const qry = "SELECT * FROM tbluserprivileges WHERE `GrpCode` = ?" 
    
    db.query( qry , [GrpCode],  (err, result) => {

          if (err) {
                console.log(`server-db side(err): ${err}`)
                return res.send({err: err});   
          } 
          
          if (result.length > 0) { 
              
                //console.log(`server side-db w/ record found ==> /api-eportal/userAuthentication/privileges/usertype`);
                //console.log (JSON.stringify(result));
              
                return res.send (result)
          
          } else {
                // console.log(`server side-db no record (/api-eportal/userAuthentication/privileges/usertype)`)  
                return res.send( {GrpCode, message: 'No Privileges Found!'} );
          } 
    }); 



})


app.get('/api-eportal/userAuthentication/userrecordlevelrights/usercode',  (req, res) => {
   
    const USRCode = req.query.USRCode;
    const qry = "SELECT RR.USRCode, RR.AreaCode, AR.Location, RR.CompanyID, RR.DeptID, RR.UnitID,RR.Payperiod,RR.IsPermit FROM (tbluserrecordlevel_rights As RR LEFT JOIN tblareacode As AR on RR.areacode = AR.areacode)  WHERE RR.IsPermit = 1 AND RR.USRCode = ?" 

    db.query( qry , [USRCode],  (err, result) => {

          if (err) {
                console.log(`server-db side 3 (err): ${err}`)
                return res.send({err: err});   
          } 
          
          if (result.length > 0) { 
              
                //console.log(`server side-db w/ record found ==> /api-eportal/userAuthentication/userrecordlevelrights/usercode`);
                //console.log (JSON.stringify(result));
                // console.log (`/api-eportal/userAuthentication/userrecordlevelrights/usercode ${JSON.stringify(result)}`);
              
                return res.send (result)
          
          } else {
                console.log(`server side-db no record (/api-eportal/userAuthentication/userrecordlevelrights/usercode)`)  
                return res.send( {USRCode, isRecordLevelRightsAccess: 0 , message: 'No User Record-level Right Access Privileges Found!, No Records Restrictions - Recommended for Admin Users Only.'} );
          } 
    }); 

})



app.get('/api-eportal/userAuthentication/systemprivileges/role',  (req, res) => {
   
    const GrpCode = req.query.GrpCode;

    const qry = ` SELECT tblsystemprivileges.ID, FormWindowMenuFunction, tblsystemprivileges.Description, Permit, tblusergroups.GrpCode, tblusergroups.GrpName 
                  FROM (tblusergroups LEFT JOIN tblsystemprivileges ON tblusergroups.GrpCode = tblsystemprivileges.GrpCode)  
                  WHERE tblusergroups.GrpCode = ? ` 

    db.query( qry , [GrpCode],  (err, result) => {

          if (err) {
                console.log(`server-db side 3 (err): ${err}`)
                return res.send({err: err});   
          } 
          
          if (result.length > 0) { 
              
                //console.log(`server side-db w/ record found ==> /api-eportal/userAuthentication/userrecordlevelrights/usercode`);
                // console.log (JSON.stringify(result));
                // console.log (`/api-eportal/userAuthentication/userrecordlevelrights/usercode ${JSON.stringify(result)}`);
              
                return res.send (result)
          
          } else {
                // console.log(`server side-db no record (/api-eportal/userAuthentication/userrecordlevelrights/usercode)`)  
                return res.send( {GrpCode, isSystemPrivilegesRightAccess: 0 , message: 'No System Access Privileges Found!'} );
          } 
    }); 

})




//==================================================================================================================================
// USERS
//==================================================================================================================================

app.get ('/api-eportal/users', (req, res) => {
    
    db.query( `SELECT USRCode, Username, Password, Password as ConfirmedPassword, Photo, isRecordLevelRightsAccess, isLimitedAccess, isAdminAccess, tblusers.GrpCode, tblusergroups.GrpName
               FROM (tblusers LEFT JOIN tblusergroups ON tblusers.GrpCode = tblusergroups.GrpCode  )
               ORDER BY USRCode ASC;`
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});

app.get ('/api-eportal/users/newid', (req, res) => {
    
    db.query( ` SELECT CONCAT('USR',  LPAD( (IF( ISNULL( MAX( CAST( RIGHT(USRCode, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(USRCode, 4) AS UNSIGNED)),  0) + 1), 4, '0') )  AS NewID 
                FROM tblusers 
                ORDER BY USRCode ASC; `
            , (err, result) => {
                      // res.send (result)
                      //  console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)
                      // console.log (` result.data.NewID, 4) : ${result.data.NewID}`)
                      console.log ('result.data.NewID, 4) :', result)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (`SRC: /api-eportal/users/newid: err, ${err}`)
                      }

    })   

});


app.get ('/api-eportal/users/data-entry/data', (req, res) => {
    
    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID = req.query.id;
  
    // console.log (` server: tmpID: ${tmpID}`)

    db.query( ` SELECT USRCode, Username, Password, Password as ConfirmedPassword, Photo, isRecordLevelRightsAccess, isLimitedAccess, isAdminAccess, tblusers.GrpCode, tblusergroups.GrpName
                FROM (tblusers inner join tblusergroups on tblusers.GrpCode = tblusergroups.GrpCode ) 
                WHERE USRCode = '${tmpID}'
                ORDER BY USRCode ASC; `

            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
         

});







  app.post ('/api-eportal/users/changepassword/:id', (req, res) => {
    
    // console.log(req.params.status)
   // let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
   let tmpID = req.params.id;
   let tmpData = req.body;
   
   console.log (`req.body: ${ JSON.stringify(req.body) } `)
   console.log (`tmpID: ${ tmpID} `)
    
   encryptPassword(tmpData.Password)
                   .then(hashedPassword => {
                         
                         console.log("Hashed Password:", hashedPassword);
                          // Save hashedPassword to your database here
                         Save (hashedPassword)
                         
                         
                   })
                   .catch(error => {
                       console.error("Error hashing password:", error);
                       return 0
                   });
   
  
   function Save (hashedPassword) {
           
        db.query( ` UPDATE tblusers  
                    SET 
                    Username='${tmpData.Username}', Password = '${hashedPassword}' ${tmpData?.Photo ? ", Photo = '${tmpData.Photo}' " : "" }
                    WHERE USRCode = '${tmpID}' `  

                , (err, result) => {
                    // res.send (result)
                    if (result){
                        res.send({status: 'Success', message: 'Password has been changed successfully!'})
                        console.log (`EditRecord: Record has successfuly been updated!!! tmpID: ${tmpID}`)
                    } 

                    if (err) {
                        res.send({status: 'Failed', message: 'Change Password Failed!'})
                        console.log (err)
                    }

        });   
    

   
   }
   
   

});


app.get ('/api-eportal/users/gateways', (req, res) => {

    let tmpID = req.query.USRCode;
 
    console.log (` ServerIndex::/api-eportal/users/gateways:tmpID: ${ JSON.stringify(tmpID) }`)
 
    db.query( ` SELECT tblsmssettings.ID, tblsmssettings.Gateway, tblsmssettings.Notes, tblusergateways.USRCode, tblusergateways.IsAssign, tblusergateways.IsDefault
                FROM tblsmssettings LEFT JOIN (tblusers INNER JOIN tblusergateways on tblusers.USRCode = tblusergateways.USRCode) 
                     on tblsmssettings.ID = tblusergateways.ID 
                WHERE tblusers.USRCode = '${tmpID}'
                ORDER BY tblusergateways.IsDefault DESC, tblusers.USRCode ASC; `

            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

    // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.put ('/api-eportal/users/assign-gateways', (req, res) => {

    let USRCode  =  req.body.USRCode;
    let ID       =  req.body.ID;
    let IsAssign =  !(req.body.IsAssign);
    let IsDefault =  !(req.body.IsDefault);
   

    console.log (` server: tmpID: 11 ${ JSON.stringify(req.body) } IsAssign===> ${IsAssign} IsDefault===> ${IsDefault}`)
 
    
    db.query( ` UPDATE tblusergateways  
                SET IsAssign=${IsAssign}, IsDefault=IF(ID='${ID}', ${IsDefault}, 0)
                WHERE USRCode = '${USRCode}' And ID = ${ID}
                ORDER BY USRCode ASC; `

            , (err, result) => {
                      res.send (result)
    
                      db.query( ` UPDATE tblusergateways  
                        SET IsDefault=0
                        WHERE USRCode = '${USRCode}' And ID <> ${ID}
                        ORDER BY USRCode ASC; `
        
                      , (err, result) => {
                              if (err) {
                                  console.log (err)
                              }
        
                      })   

            
                      if (err) {
                          console.log (err)
                      }

    })   

    // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.post ('/api-eportal/users/reload-gateways', (req, res) => {

    // let {USRCode}  =  {...req.body[0]};
    let Profile  =  req.body;
    
    console.log (` server: USRCode: ${Profile.USRCode} --- ${ JSON.stringify(req.body) } `)
 
    // Gateway 
    // db.query( `INSERT INTO tblusergateways (USRCode, ID) SELECT DISTINCT '${Profile.USRCode}', ID FROM tblsmssettings WHERE NOT EXISTS (SELECT 1 FROM tblusergateways WHERE tblusergateways.ID = tblsmssettings.ID);`
    db.query( `INSERT INTO tblusergateways (USRCode, ID) SELECT DISTINCT '${Profile.USRCode}', S.ID FROM tblsmssettings S WHERE ( EXISTS ( SELECT S.ID FROM tblusergateways G WHERE ((S.ID = G.ID) AND (G.USRCode = '${Profile.USRCode}'))) = FALSE);`
        , (err, result) => {
            // res.send (result)
            if (result && !err) {
                console.log ('Assigning gateways to user has been established!')
                res.status(202).json({Status: 'INSERT successful', Server: JSON.stringify(result)})
            } 

            if (err) {
                console.log (`Assigning gateways to user failed!, err: ${err}`)
                
            }
    });   

    // WHERE ee.EmployeeID = '${tmpID}'  
         

});



app.post ('/api-eportal/users/:mode/:id', (req, res) => {
    
     // console.log(req.params.status)
    let tmpID = req.params.id;
     
    
    console.log (`req.body: ${ JSON.stringify(req.body) } `)
    console.log (`tmpID: ${ tmpID} `)


    let tmpData = req.body
     
     
    encryptPassword(tmpData.Password)
                    .then(hashedPassword => {
                          
                          console.log("Hashed Password:", hashedPassword);
                           // Save hashedPassword to your database here
                          Save (hashedPassword)
                          
                          
                    })
                    .catch(error => {
                        console.error("Error hashing password:", error);
                        return 0
                    });
    
   
    function Save (hashedPassword) {
            
            // ADDNEW RECORD  ================================================================================================================================================================
            if (req.params.mode === "AddNewRecord") {
                
                db.query( `INSERT INTO tblusers
                            (USRCode, Username, Password, Photo, GrpCode, isRecordLevelRightsAccess, isLimitedAccess, isAdminAccess, EmployeeID) 
                            VALUES('${tmpID}','${tmpData.Username}', '${hashedPassword}','${tmpData.Photo}','${tmpData.GrpCode}',${tmpData.isRecordLevelRightsAccess},${tmpData.isLimitedAccess},${tmpData.isAdminAccess},'${tmpData.EmployeeID}');`  
                        , (err, result) => {
                            // res.send (result)
                            if (result){
                                console.log ('AddNewRecord: Record has successfuly been saved!!!')
                            } 
        
                            if (err) {
                                console.log (err)
                            }
        
                });  
            };


            // EDIT RECORD  ================================================================================================================================================================
            if (req.params.mode === "EditRecord") {
                
                db.query( `UPDATE tblusers  
                        SET 
                        Username = '${tmpData.Username}', Password = '${hashedPassword}', Photo = '${tmpData.Photo}', isRecordLevelRightsAccess = ${tmpData.isRecordLevelRightsAccess}, isLimitedAccess = ${tmpData.isLimitedAccess}, isAdminAccess = ${tmpData.isAdminAccess}, GrpCode = '${tmpData.GrpCode}'
                        WHERE USRCode = '${tmpID}' `  

                        , (err, result) => {
                            // res.send (result)
                            if (result){
                                console.log (`EditRecord: Record has successfuly been updated!!! tmpID: ${tmpID}`)
                            } 

                            if (err) {
                                console.log (err)
                            }

                });   
            }
    
    
    }
    
});


app.get('/api-eportal/users/:userId/hasPassword', async (req, res) => {
    try {
        const { userId } = req.params;
       
        console.log(`Checking password for userId: ${userId}`);

        // Query database to check if password exists
        const [rows] = await db.promise().execute('SELECT EmployeeID, Password FROM tblusers WHERE Password IS NOT NULL AND EmployeeID = ? LIMIT 1', [String(userId)] );
        console.log (`rows ${JSON.stringify(rows)}`)
        
        // Check if any rows were returned
        if (!rows || rows.length === 0) {
            return res.json({ hasPassword: false, message: 'User not found' });
        }
        
        const hasPassword = !!rows[0]?.Password; // Convert to boolean
        res.json({ hasPassword });

    } catch (error) {
        console.error('Error checking user password:', error);
        res.status(500).json({ message: 'Internal server error' });
    }

});

app.get('/api-eportal/users/:userId/:userName/existUsername', async (req, res) => {
    try {
        const { userId, userName } = req.params;
       
        console.log(`Checking Username for userId: ${userId}`);

        // Query database to check if password exists
        const [rows] = await db.promise().execute('SELECT Username FROM tblusers WHERE EmployeeID <> ? AND Username = ? LIMIT 1', [String(userId), String(userName)] );
        console.log (`rows 101: ${JSON.stringify(rows)}`)
        
        // Check if any rows were returned
        if (!rows || rows.length === 0) {
            return res.json({ isUsernameExist: false, message: 'User not found' });
        }
        
        const isUsernameExist = !!rows[0]?.Username; // Convert to boolean
        res.json({ isUsernameExist });

    } catch (error) {
        console.error('Error checking user password:', error);
        res.status(500).json({ isUsernameExist: false, message: 'Internal server error' });
    }

});



app.get('/api-eportal/users/:userName/:password/existPassword', async (req, res) => {
    
    const { userName, password } = req.params;


    const qry = `SELECT USRCode, Username, Password FROM tblusers WHERE Username <> ? `;

    const options = [userName, password]; 

    db.query( qry , [...options],  (err, result) => {

        if (err) {
            console.log(`server-db side (err): ${err}`)
            return res.send({userName, isValidate: false, err: err});   
        } 

        if (result.length > 0) { 
            
            const pass =  
                  result.map( (user, idx) => {

                        bcryptjs.compare(password, user.Password, function(err, result) {
                                            
                            if (err) { 
                                console.log(`Password validation failed for : ${ username.replace(/\s/g, '')  !== ''? username : '?'  } `)  
                                throw (err); 
                            }

                            if (result) {
                                // Password matched
                                return res.send ({existPassword: true, message: 'Password matched!'})
                            }

                        });
                });
        }

    });

    return res.send ({existPassword: false, message: 'Password not matched!'})

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/users/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";

    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `USRCode = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
     console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblusers
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});

//==================================================================================================================================
// USER-GROUPS
//==================================================================================================================================

app.get ('/api-eportal/usergroups', (req, res) => {
    
    db.query(` SELECT GrpCode, GrpName, Description 
               FROM tblusergroups      
               ORDER BY GrpCode ASC;`
             , (err, result) => {
                    res.send (result)

                    if (err) {
                        console.log (err)
                    }

    })   

});

app.get ('/api-eportal/usergroups/newid', (req, res) => {
    
    let newID = req.query.newid;
    
    db.query( `SELECT IF( ISNULL( MAX( CAST( RIGHT(GrpCode, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(GrpCode, 4) AS UNSIGNED)),  0) + 1  AS NewID 
               FROM tblusergroups 
               WHERE LEFT(GrpCode, 2) = '${newID}' 
               ORDER BY GrpCode ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/usergroup/api-eportal', (req, res) => {

    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID = req.query.id;
  
    // console.log (` server: tmpID: ${tmpID}`)

    db.query( `SELECT GrpCode, GrpName, Description  
               FROM tblusergroups 
               WHERE GrpCode = '${tmpID}'
               ORDER BY GrpCode ASC;`

            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.post ('/api-eportal/usergroups/:mode/:id', (req, res) => {
    
     // console.log(req.params.status)
     let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body
     
     
     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === ":mode='AddNewRecord'") {
         
         db.query( `INSERT INTO tblusergroups
                    (GrpCode,GrpName,Description) 
                    VALUES('${tmpData.GrpCode}','${tmpData.GrpName}', '${tmpData.Description}');`  
                   , (err, result) => {
                       // res.send (result)
                       if (result){
                          console.log ('AddNewRecord: Record has successfuly been saved!!!')
                       } 
 
                       if (err) {
                           console.log (err)
                       }
 
         });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === ":mode='EditRecord'") {
        
        db.query( `UPDATE tblusergroups  
                   SET 
                   GrpName = '${tmpData.GrpName}', Description = '${tmpData.Description}'
                   WHERE GrpCode = '${tmpData.GrpCode}' `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('EditRecord: Record has successfuly been updated!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/usergroups/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `GrpCode = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblusergroups
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});


//==================================================================================================================================
// USER-GROUP PRIVILEGES
//==================================================================================================================================

app.get ('/api-eportal/userprivileges', (req, res) => {
    
    db.query( `SELECT tbluserprivileges.ID, FormWindowMenu, tbluserprivileges.Description, AddRec,EditRec,DelRec, ListViewSearch, Export, Permit, Remark, tblusergroups.GrpCode, tblusergroups.GrpName  
               FROM (tbluserprivileges INNER JOIN tblusergroups ON tbluserprivileges.GrpCode = tblusergroups.GrpCode )
               ORDER BY RecNo ASC;`
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});

app.get ('/api-eportal/userprivileges/newid', (req, res) => {
    
    let newID = req.query.newid;
    
    db.query( `SELECT IF( ISNULL( MAX( CAST( RIGHT(RecNo, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(RecNo, 4) AS UNSIGNED)),  0) + 1  AS NewID 
               FROM tbluserprivileges 
               WHERE LEFT(RecNo, 2) = '${newID}' 
               ORDER BY RecNo ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/userprivilege/api-eportal', (req, res) => {

    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID = req.query.id;
  
    // console.log (` server: tmpID: ${tmpID}`)

    db.query( ` SELECT ID, FormWindowMenu,  Description, AddRec,EditRec,DelRec, ListViewSearch, Export, Permit, Remark,GrpCode 
                FROM tbluserprivileges 
                WHERE RecNo = '${tmpID}'
                ORDER BY RecNo ASC;`

            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.post ('/api-eportal/userprivileges/:mode/:id', (req, res) => {
    
     // console.log(req.params.status)
     let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body
     
     
     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === ":mode='AddNewRecord'") {
         
         db.query( `INSERT INTO tbluserprivileges
                    (RecNo,'FormWindowMenu',Description, AddRec,EditRec,DelRec, ListViewSearch, Export, Permit, Remark, GrpCode) 
                    VALUES('${tmpData.RecNo}','${tmpData.FormWindowMenu}', '${tmpData.Description}', ${tmpData.Add},${tmpData.Edit},${tmpData.Del},${tmpData.ListViewSearch},${tmpData.Export},'${tmpData.GrpCode}');`  
                   , (err, result) => {
                       // res.send (result)
                       if (result){
                          console.log ('AddNewRecord: Record has successfuly been saved!!!')
                       } 
 
                       if (err) {
                           console.log (err)
                       }
 
         });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === ":mode='EditRecord'") {
        
        db.query( ` UPDATE tbluserprivileges  
                    SET 
                    'FormWindowMenu' = '${tmpData.FormWindowMenu}', Description = '${tmpData.Description}', AddRec = ${tmpData.Add}, Edit = ${tmpData.Edit}, Del = ${tmpData.Del}, ListViewSearch = ${tmpData.ListViewSearch}, Export = ${tmpData.Export}, Remark = '${tmpData.Remark}', GrpCode = '${tmpData.GrpCode}'
                    WHERE ID = '${tmpID}' `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('EditRecord: Record has successfuly been updated!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/userprivileges/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `ID = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tbluserprivileges
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});




//==================================================================================================================================
// SYSTEM PRIVILEGES
//==================================================================================================================================

app.get ('/api-eportal/systemprivileges', (req, res) => {
    
    let GrpCode = req.query?.GroupProfile?.GrpCode && req.query.GroupProfile.GrpCode;
    let Qry = GrpCode !== ''? ` WHERE tblsystemprivileges.GrpCode = '${GrpCode}' `: ''

    // console.log(`Index: GrpCode: ${GrpCode}`)
    // console.log(`Index: req.query: ${JSON.stringify(req.query)}`)
    // console.log(`Index: Qry: ${Qry}`)

    db.query( `SELECT tblsystemprivileges.ID, FormWindowMenuFunction, tblsystemprivileges.Description, Permit, Remark, tblusergroups.GrpCode, tblusergroups.GrpName  
               FROM (tblsystemprivileges INNER JOIN tblusergroups ON tblsystemprivileges.GrpCode = tblusergroups.GrpCode)
               ${Qry}
               ORDER BY RecNo ASC;`
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});



app.get ('/api-eportal/systemprivileges/newid', (req, res) => {
    
    let newID = req.query.newid;
    
    db.query( `SELECT IF( ISNULL( MAX( CAST( RIGHT(RecNo, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(RecNo, 4) AS UNSIGNED)),  0) + 1  AS NewID 
               FROM tblsystemprivileges 
               WHERE LEFT(RecNo, 2) = '${newID}' 
               ORDER BY RecNo ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/systemprivilege/api-eportal', (req, res) => {

    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID = req.query.id;
  
    // console.log (` server: tmpID: ${tmpID}`)

    db.query( ` SELECT ID, FormWindowMenuFunction,  Description, Permit, Remark,GrpCode 
                FROM tblsystemprivileges 
                WHERE RecNo = '${tmpID}'
                ORDER BY RecNo ASC;`

            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.post ('/api-eportal/systemprivileges/:mode/:id', (req, res) => {
    
     // console.log(req.params.status)
     let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body
     
     
     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === ":mode='AddNewRecord'") {
         
         db.query( `INSERT INTO tblsystemprivileges
                    (RecNo,'FormWindowMenuFunction',Description, Permit, Remark, GrpCode) 
                    VALUES('${tmpData.RecNo}','${tmpData.FormWindowMenuFunction}', '${tmpData.Description}', ${tmpData.Permit},'${tmpData.GrpCode}');`  
                   , (err, result) => {
                       // res.send (result)
                       if (result){
                          console.log ('AddNewRecord: Record has successfuly been saved!!!')
                       } 
 
                       if (err) {
                           console.log (err)
                       }
 
         });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === ":mode='EditRecord'") {
        
        db.query( ` UPDATE tblsystemprivileges  
                    SET 
                    'FormWindowMenu' = '${tmpData.FormWindowMenu}', Description = '${tmpData.Description}', Permit = ${tmpData.Permit}, Remark = '${tmpData.Remark}', GrpCode = '${tmpData.GrpCode}'
                    WHERE ID = '${tmpID}' `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('EditRecord: Record has successfuly been updated!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// app.post ('/api-eportal/systemprivileges/update/:id', (req, res) => {
    
app.post (`/api-eportal/systemprivileges/updaterights`, (req, res) => {    

    const { ID, Permit } = req.body.params; // Access the parameters
    
    db.query( ` UPDATE tblsystemprivileges  
                SET 
                Permit = ${Number(Permit)}  
                WHERE ID = '${ID}' `  

                , (err, result) => {
                    // res.send (result)
                    if (result){
                        console.log ('UpdateRecord: Record has successfuly been updated!!!')
                    } 

                    if (err) {
                        console.log (err)
                    }
                }
            );   

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/systemprivileges/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `ID = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblsystemprivileges
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});




//==================================================================================================================================
// SMS CAMPAIGNS
//==================================================================================================================================

app.get ('/api-eportal/smscampaigns', (req, res) => {
    
    db.query(` SELECT CID, DATE_FORMAT(EntryDate, '%Y-%m-%d') As EntryDate, Name, Purpose, Audience, Timing, ContentType, Priority , BlastMessage
               FROM tblsmscampaign      
               ORDER BY CID ASC;`
             , (err, result) => {
                    res.send (result)

                    if (err) {
                        console.log (err)
                    }

    })   

});

app.get ('/api-eportal/smscampaigns/newid', (req, res) => {
    
    // let newID = req.query.newid;
    // WHERE LEFT(CID, 2) = '${newID}' 

    db.query( `SELECT CONCAT('CID',  LPAD( (IF( ISNULL( MAX( CAST( RIGHT(CID, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(CID, 4) AS UNSIGNED)),  0) + 1), 4, '0') )  AS NewID 
               FROM tblsmscampaign 
               ORDER BY CID ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/smscampaign/api-eportal', (req, res) => {

    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID = req.query.id;
  
    // console.log (` server: tmpID: ${tmpID}`)

    db.query( `SELECT CID, DATE_FORMAT(EntryDate, '%Y-%m-%d') as EntryDate, Name, Purpose, Audience, Timing, ContentType, Priority, BlastMessage
               FROM tblsmscampaign 
               WHERE CID = '${tmpID}'
               ORDER BY CID ASC;`

            , (err, result) => {
                    
                    // console.log (` server: res.send (result): ${JSON.stringify(result)}`)
                    res.send (result)
    
                    if (err) {
                        console.log (err)
                    }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
        
         

});


app.post ('/api-eportal/smscampaigns/:mode/:id', (req, res) => {
    
     
     let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body
     
    //  console.log(`tmpData.EntryDate: ${tmpData.EntryDate}`)
    //  console.log(`formatDt(tmpData.EntryDate, 'yyyy-MM-dd'): ${formatDt(tmpData.EntryDate, 'yyyy-MM-dd')}`)
     
     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === ":mode='AddNewRecord'") {
         
         db.query( `INSERT INTO tblsmscampaign
                    (CID, EntryDate, Name, Purpose, Audience, Timing, ContentType, Priority , BlastMessage) 
                    VALUES('${tmpData.CID}','${formatDt(tmpData.EntryDate? tmpData.EntryDate: new Date(), 'yyyy-MM-dd')}', '${tmpData.Name}','${tmpData.Purpose}', '${tmpData.Audience}', '${tmpData.Timing}','${tmpData.ContentType}', '${tmpData.Priority}', '${tmpData.BlastMessage}');`  
                   , (err, result) => {
                       // res.send (result)
                       if (result){
                          console.log ('AddNewRecord: Record has successfuly been saved!!!')
                       } 
 
                       if (err) {
                           console.log (err)
                       }
 
         });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === ":mode='EditRecord'") {
        
        db.query( `UPDATE tblsmscampaign  
                   SET 
                   Name = '${tmpData.Name}',
                   Purpose = '${tmpData.Purpose}',
                   Audience = '${tmpData.Audience}', Timing = '${tmpData.Timing}',
                   ContentType = '${tmpData.ContentType}', Priority = '${tmpData.Priority}', BlastMessage = '${tmpData.BlastMessage}'
                   WHERE CID = '${tmpID}' `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('EditRecord: Record has successfuly been updated!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/smscampaigns/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `CID = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblsmscampaign
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});


//==================================================================================================================================
// SMS Sync Manager
//==================================================================================================================================

app.get ('/api-eportal/smssync/data-entry/data', (req, res) => {

    let tmpID = req.query.id;
  
    db.query( `SELECT SyncInboxTime,SyncInboxFreq,IsSyncInbox,IsSyncInboxStats, SyncOutboxTime,SyncOutboxFreq,IsSyncOutbox,IsSyncOutboxStats, SyncDbaseTime,SyncDbaseFreq,IsSyncDbase
               FROM tblsmssync;`
              , (err, result) => {
                   res.send (result)

                   if (err) {
                      console.log (err)
                   }
        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.post ('/api-eportal/smssync/:mode/:id', (req, res) => {
    
    // let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
    let tmpData = req.body
    
    console.log (`tmpData : ${JSON.stringify(tmpData)}`)
   
    // EDIT RECORD  ================================================================================================================================================================
    // if (req.params.mode === ":mode='EditRecord'") {
       
        db.query( `UPDATE tblsmssync  
                   SET 
                   SyncInboxTime = '${tmpData?.SyncInboxTime || "12:00:00"}',
                   SyncInboxFreq = '${tmpData?.SyncInboxFreq || "Daily"}',
                   IsSyncInbox = ${tmpData?.IsSyncInbox || 0},
                   IsSyncInboxStats = ${tmpData?.IsSyncInboxStats || 0},

                   SyncOutboxTime = '${tmpData?.SyncOutboxTime || "12:00:00"}',
                   SyncOutboxFreq = '${tmpData?.SyncOutboxFreq || "Daily"}',
                   IsSyncOutbox = ${tmpData?.IsSyncOutbox || 0},
                   IsSyncOutboxStats = ${tmpData?.IsSyncOutboxStats || 0},

                   SyncDbaseTime = '${tmpData?.SyncDbaseTime || "12:00:00"}',
                   SyncDbaseFreq = '${tmpData?.SyncDbaseFreq || "Daily"}',
                   IsSyncDbase = ${tmpData?.IsSyncDbase || 0}
                  `
                  , (err, result) => {
                        // res.send (result)
                        if (result){
                           console.log ('EditRecord: Record has successfuly been updated!!!')
                        } 

                        if (err) {
                            console.log (err)
                        }

       });   
    // }

});



//==================================================================================================================================
// SMS SETTINGS
//==================================================================================================================================

app.get ('/api-eportal/smssettings', (req, res) => {
    
    db.query(` SELECT ID, Gateway, Notes
               FROM tblsmssettings      
               ORDER BY ID ASC;`
             , (err, result) => {
                    res.send (result)

                    if (err) {
                        console.log (err)
                    }

    })   

});

app.get ('/api-eportal/smssettings/isrecordexist', (req, res) => {
    
    let Gateway = req.query.Gateway;
    // WHERE LEFT(CID, 2) = '${newID}' 

    db.query( `SELECT Gateway
               FROM tblsmssettings 
               WHERE Gateway = ?
               ORDER BY Gateway ASC;`, [Gateway]
            , (err, result) => {
                   
                console.log (`/api-eportal/smssettings/isRecordExist, Gateway: ${Gateway}}`)
                res.send (result)

                if (err) {
                    console.log (err)
                }

    })   

});


app.get ('/api-eportal/smssettings/newid', (req, res) => {
    
    // let newID = req.query.newid;
    // WHERE LEFT(CID, 2) = '${newID}' 

    db.query( `SELECT CONCAT('ID',  LPAD( (IF( ISNULL( MAX( CAST( RIGHT(CID, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(CID, 4) AS UNSIGNED)),  0) + 1), 4, '0') )  AS NewID 
               FROM tblsmssettings 
               ORDER BY CID ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/smssetting/api-eportal', (req, res) => {

    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID =  req.query.id;
  
    console.log (` serverSMS: /api-eportal/smssetting/api-eportal:: tmpID: ${tmpID}`)
    // WHERE ID = '${tmpID}'
    
    db.query( `SELECT ID, Gateway, Notes
               FROM tblsmssettings 
               WHERE ID = ${tmpID}
               ORDER BY ID ASC;`

            , (err, result) => {
                    
                    console.log (` server: res.send (result): ${JSON.stringify(result)}`)
                    res.send (result)
    
                    if (err) {
                        console.log (err)
                        res.send(err)
                    }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
        
         

});

app.get ('/api-eportal/smssettings/data', (req, res) => {

    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
    
   
   
   // let tmpID = curUser.profile.USRCode  // req.query.id ? req.query.id: '';
   let tmpID = req.query.id ? req.query.id: '';   // id === USRCode
   
   // console.log (` index 101: /api-eportal/smssettings/data::curUser.profile.USRCode: ${curUser.profile.USRCode}`) 
   // console.log (` index 101: /api-eportal/smssettings/data:: tmpID: ${tmpID}`)
    // WHERE ID = '${tmpID}'
    
    db.query( `SELECT S.ID, S.Gateway, S.Notes,  U.IsAssign, U.IsDefault
               FROM (tblusergateways U INNER JOIN tblsmssettings S ON U.ID=S.ID) 
               WHERE U.USRCode = '${tmpID}'
               ORDER BY U.USRCode ASC;`

            , (err, result) => {
                    
                    // console.log (` server: res.send (result): ${JSON.stringify(result)}`)
                    if (result && !err) {
                        
                        curUser = {...curUser, gateways: [...result] }
                      //  console.log(`curUser : ${JSON.stringify(curUser)}`)
                        res.send (result)

                    }
                    
                    if (err) {
                        console.log (`Index::/api-eportal/smssettings/data:: ERR: `, err)
                        res.send(err)
                    }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
        
         

});



app.post ('/api-eportal/smssettings/:mode/:id', (req, res) => {
    
     
     let tmpID = req.body.ID //  req.params.id.substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body
     
    //  console.log(`tmpData.EntryDate: ${tmpData.EntryDate}`)
    //  console.log(`formatDt(tmpData.EntryDate, 'yyyy-MM-dd'): ${formatDt(tmpData.EntryDate, 'yyyy-MM-dd')}`)
     
     console.log(`req.params.mode ${req.params.mode}`)

     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === ":mode='AddNewRecord'") {
         
         db.query( `INSERT INTO tblsmssettings
                    (Gateway, Notes) 
                    VALUES('${tmpData.Gateway}', '${tmpData.Notes}');`  
                   , (err, result) => {
                       // res.send (result)
                       if (result){
                          console.log ('AddNewRecord: Record has successfuly been saved!!!')
                       } 
 
                       if (err) {
                           console.log (err)
                       }
 
         });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === ":mode='EditRecord'") {
        
        db.query( `UPDATE tblsmssettings  
                   SET 
                   Gateway = '${tmpData.Gateway}',
                   Notes = '${tmpData.Notes}'
                   WHERE ID = ${tmpID}`  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log (`EditRecord: Record has successfuly been updated!!!, ID: ${tmpID}`)
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/smssettings/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `ID = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblsmssettings
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});




// ================================================================================================================================================================
// HR PAGES / MODULES
// ================================================================================================================================================================

app.get ('/api-eportal/employees/status', async (req, res) => {
    
    // console.log(req.params.status)
    // console.log(`req 1211 ${ JSON.stringify(req.body) }`)

  
    // let qryRecordRights = '';
    // let UserRecordLevelRights = req.query.UserRecordLevelRights;
    
    // if (UserRecordLevelRights instanceof Array) {

    //             UserRecordLevelRights.map ( (item, idx) => {
                    
    //                 if (item.CompanyID !== 'undefined') { 
    //                     qryRecordRights = qryRecordRights + `tblemployees.CompanyID = '${item.CompanyID}' ${ idx < UserRecordLevelRights.length - 1 ? ' Or ' : '' }`
    //                 }
    //             })
    // }
    
    // console.log (`qryRecordRights:  ${qryRecordRights}`)
    // console.log (`UserRecordLevelRights:  ${UserRecordLevelRights}`)
    
    // db.query( `SELECT tblemployees.EmployeeID, CONCAT(LastName, ', ', FirstName, ' ', LEFT(MiddleName, 1), '.') As Fullname,  EmployeeNo AS EnrollNo, LastName,FirstName,MiddleName,Suffix as Title,Gender, HireDate, CivilStatus, tblposition.Position, tblemployees.Address, City, Active, Status,  tblemployees.StatusID, tblemployees.PosID, tblemployees.DeptID, tblemployees.CompanyID, tbldepartment.Department,tblsubdepartment.SubDeptName As Section, tblunits.Unit, tblemployees.CompanyID  As ClientID 
    //            FROM((((((tblemployees LEFT JOIN tblemployeemisc ON tblemployees.EmployeeID=tblemployeemisc.EmployeeID ) LEFT JOIN tblstatus ON tblemployees.StatusID=tblstatus.StatusID) LEFT JOIN tblposition ON tblemployees.PosID=tblposition.PosID )  LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) LEFT JOIN tblsubdepartment ON tblemployees.SubDeptID=tblsubdepartment.SubDeptID) LEFT JOIN tblunits ON tblemployees.UnitID=tblunits.UnitID) LEFT JOIN tblcompany ON tblemployees.CompanyID=tblcompany.CompanyID 
    //            WHERE ${ req.query.Status === 'active' ? '(tblemployees.active = 1)': req.query.Status === 'inactive' ? '(tblemployees.active = 0)': '(tblemployees.active=1 or tblemployees.active=0)'  } 
    //                  ${ qryRecordRights.length > 0 ? ' And ( ' + qryRecordRights + ' ) ' : ''}   
    //            ORDER BY LastName Asc, FirstName Asc, MiddleName Asc, tblemployees.EmployeeID Asc;`
    //         , (err, result) => {
    //                   res.send (result)
    
    //                   if (err) {
    //                       console.log (err)
    //                   }

    // }) 
    try {
        const { Status = '', UserRecordLevelRights = [] } = req.query;

        const filters = [];
        const params = [];

        // Active status condition
        if (Status === 'active') {
            filters.push('tblemployees.active = 1');
        } else if (Status === 'inactive') {
            filters.push('tblemployees.active = 0');
        } else {
            filters.push('(tblemployees.active = 1 OR tblemployees.active = 0)');
        }

        // Record-level rights filtering
        if (Array.isArray(UserRecordLevelRights) && UserRecordLevelRights.length > 0) {
            const companyConditions = UserRecordLevelRights
                .filter(item => item?.CompanyID && item.CompanyID !== 'undefined')
                .map(item => {
                    params.push(item.CompanyID);
                    return 'tblemployees.CompanyID = ?';
                });

            if (companyConditions.length > 0) {
                filters.push(`(${companyConditions.join(' OR ')})`);
            }
        }

        const sql = `
            SELECT 
                tblemployees.EmployeeID,
                CONCAT(LastName, ', ', FirstName, ' ', LEFT(MiddleName, 1), '.') AS Fullname,
                EmployeeNo AS EnrollNo, LastName, FirstName, MiddleName, Suffix AS Title, Gender,
                HireDate, CivilStatus, tblposition.Position, tblemployees.Address, City, Active, Status,
                tblemployees.StatusID, tblemployees.PosID, tblemployees.DeptID, tblemployees.CompanyID,
                tbldepartment.Department, tblsubdepartment.SubDeptName AS Section, tblunits.Unit,
                tblemployees.CompanyID AS ClientID
            FROM tblemployees
            LEFT JOIN tblemployeemisc ON tblemployees.EmployeeID = tblemployeemisc.EmployeeID
            LEFT JOIN tblstatus ON tblemployees.StatusID = tblstatus.StatusID
            LEFT JOIN tblposition ON tblemployees.PosID = tblposition.PosID
            LEFT JOIN tbldepartment ON tblemployees.DeptID = tbldepartment.DeptID
            LEFT JOIN tblsubdepartment ON tblemployees.SubDeptID = tblsubdepartment.SubDeptID
            LEFT JOIN tblunits ON tblemployees.UnitID = tblunits.UnitID
            LEFT JOIN tblcompany ON tblemployees.CompanyID = tblcompany.CompanyID
            WHERE ${filters.join(' AND ')}
            ORDER BY LastName ASC, FirstName ASC, MiddleName ASC, tblemployees.EmployeeID ASC;
        `;

        const result = await dbUtils.query(sql, params);

        res.status(200).json(result);

    } catch (err) {
        console.error('❌ Error fetching employees:', err);
        res.status(500).json({ error: 'Server error', details: err });
    }

});


app.get ('/api-eportal/employees/newid', (req, res) => {
    
    let AreaCode = req.query.AreaCode;
    
    db.query( `SELECT IF( ISNULL( MAX( CAST( RIGHT(EmployeeID, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(EmployeeID, 4) AS UNSIGNED)),  0) + 1  AS NewID 
               FROM tblemployees 
               WHERE LEFT(EmployeeID, 2) = '${AreaCode}' 
               ORDER BY EmployeeID ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.post ('/api-eportal/employee/photo/:id', (req, res) => {
    
         let tmpID = req.params.id.substring(5, req.params.id.length-1) ;

          db.query( `SELECT Photo
                     FROM tblephotos 
                     WHERE EmployeeID = '${tmpID}'  
                     ORDER BY EmployeeID ASC;`
     
                 , (err, result) => {
                           res.send (result)
         
                           if (err) {
                               console.log (err)
                           }
     
         })   
     
});

//app.get ('/api-eportal/sms/dataentry/:id', (req, res) => {
// app.get ('/api-eportal/sm/api-eportal/:id', (req, res) => {    
    
app.get ('/api-eportal/employees/data-entry/data', async (req, res) => {

//     // console.log (`/api-eportal/sms/dataentry/:id ${req.params.id}`);
//    // console.log (`/api-eportal/sms/dataentry/:id ${req.body}`)
//    // const EmployeeID = req.body.EmployeeID;
   
//    //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
//     let {EmployeeID} = req.query;
  
//     if (!EmployeeID) {
//         return res.status(400).json({ error: 'EmployeeID is required' });
//     }

//     console.log (`server: EmployeeID: ${JSON.stringify(EmployeeID)}`)

//     db.query( `SELECT ee.EmployeeID, ee.EmployeeNo as EnrollNo, CONCAT(ee.LastName, ', ', ee.FirstName, ' ', LEFT(ee.MiddleName, 1), '.') As FullName,  ee.LastName,ee.FirstName,ee.MiddleName,ee.Suffix as Title,ee.Gender, DATE_FORMAT(ee.DateBirth, '%m/%d/%Y') as Birthdate, DATE_FORMAT(ee.HireDate, '%m/%d/%Y') as Hiredate,  IF(ee.DateofResignation is not null, DATE_FORMAT(ee.DateofResignation, '%m/%d/%Y'), null) As DateofResignation, ee.CivilStatus, tblposition.Position, ee.Address, ee.City, ee.Active, tblstatus.Status, ee.Notes,
//                 tblephotos.Photo, 
//                 ee.RestMon, ee.RestTue, ee.RestWed,ee.RestThu,ee.RestFri,ee.RestSat,ee.RestSun, ee.AllowLeave, ee.AutoOTComputation, ee.AutoEarlyOTComputation, ee.LatesEx, ee.UTEx, ee.OTEx, ee.NDiffEx, ee.AbsentEx, ee.RestDayEx, ee.HolidayEx, ee.HolidayRestEx,
//                 ee.Shift as ShiftID, ee.SPCode, ee.StatusID, ee.PosID, ee.DeptID, ee.CompanyID,   tbldepartment.Department,tblsubdepartment.SubDeptName As Section, tblunits.Unit, ee.CompanyID  As ClientID, 
//                 misc.BankAcctName as BankAcctName1, misc.BankAcctNo As BankAcctNo1, 'n/a' as BankAcctName2, 'n/a' As BankAcctNo2, misc.TIN, misc.PagIBIGNo, misc.SSSNo, misc.PhilHealthNo, ee.ProvAdd, ee.MobileNo, ee.EmailAddress, ee.ZipCode, ee.TelNo as Landline, ee.EmergencyContactPerson, ee.EmergencyContactNumber,
//                 misc.BasicRPM, misc.BasicRPD, misc.No_Of_Days, misc.No_Of_Hrs, \`Payment Option\` as PaymentOption, misc.PayPeriod, misc.DeductionPeriod, IF(misc.RateDay=1, 'DailyRate' , 'MonthlyRate') As RateDay,  misc.RateHour, ee.EEMR_ID, ee.isEEMR, 
//                 SSSContSet,SSSContTableSet,PagIbigContSet,PagIbigContTableSet,PhilHealthContSet,PhilHealthContTableSet,ETaxSet,ETaxTableSet,
//                 misc.SSS_ER ,misc.EC_ER  , misc.SSS_EE  , misc.MED_ER, misc.MED_EE, misc.PagIbigERCont,misc.PagIbigECont, misc.ETax
                
//                 FROM (((((((tblemployees as ee LEFT JOIN tblemployeemisc misc ON ee.EmployeeID=misc.EmployeeID ) 
//                 LEFT JOIN tblstatus ON ee.StatusID=tblstatus.StatusID) 
//                 LEFT JOIN tblposition ON ee.PosID=tblposition.PosID )  
//                 LEFT JOIN tbldepartment ON ee.DeptID=tbldepartment.DeptID) 
//                 LEFT JOIN tblsubdepartment ON ee.SubDeptID=tblsubdepartment.SubDeptID) 
//                 LEFT JOIN tblunits ON ee.UnitID=tblunits.UnitID) 
//                 LEFT JOIN tblephotos ON ee.EmployeeID = tblephotos.EmployeeID)
//                 LEFT JOIN tblcompany ON ee.CompanyID=tblcompany.CompanyID 
                
//                 WHERE ee.EmployeeID = ?
//                 ORDER BY LastName Asc, FirstName Asc, MiddleName Asc, ee.EmployeeID Asc;`

//             ,[EmployeeID], (err, result) => {
                    
//                     if (err) {
//                         console.error('DB Query Error:', err);
//                         return res.status(500).json({ error: 'Database query failed', details: err });
//                     }

//                     console.log (`*** server *** :`, result)

//                     res.json (result);
                    
//                     if (err) {
//                           console.log (err)
//                     }

//         })   

//         // WHERE ee.EmployeeID = '${tmpID}'  
    const { EmployeeID } = req.query;

    if (!EmployeeID) {
        return res.status(400).json({ error: 'EmployeeID is required' });
    }

    console.log(`server: EmployeeID: ${JSON.stringify(EmployeeID)}`);

    const query = `
                    SELECT ee.EmployeeID, ee.EmployeeNo as EnrollNo, 
                        CONCAT(ee.LastName, ', ', ee.FirstName, ' ', LEFT(ee.MiddleName, 1), '.') AS FullName,
                        ee.LastName, ee.FirstName, ee.MiddleName, ee.Suffix AS Title, ee.Gender,
                        DATE_FORMAT(ee.DateBirth, '%m/%d/%Y') AS Birthdate,
                        DATE_FORMAT(ee.HireDate, '%m/%d/%Y') AS Hiredate,
                        IF(ee.DateofResignation IS NOT NULL, DATE_FORMAT(ee.DateofResignation, '%m/%d/%Y'), NULL) AS DateofResignation,
                        ee.CivilStatus, tblposition.Position, ee.Address, ee.City, ee.Active, tblstatus.Status, ee.Notes,
                        tblephotos.Photo,
                        ee.RestMon, ee.RestTue, ee.RestWed, ee.RestThu, ee.RestFri, ee.RestSat, ee.RestSun,
                        ee.AllowLeave, ee.AutoOTComputation, ee.AutoEarlyOTComputation,
                        ee.LatesEx, ee.UTEx, ee.OTEx, ee.NDiffEx, ee.AbsentEx, ee.RestDayEx, ee.HolidayEx, ee.HolidayRestEx,
                        ee.Shift AS ShiftID, ee.SPCode, ee.StatusID, ee.PosID, ee.DeptID, ee.CompanyID,
                        tbldepartment.Department, tblsubdepartment.SubDeptName AS Section, tblunits.Unit,
                        ee.CompanyID AS ClientID,
                        misc.BankAcctName AS BankAcctName1, misc.BankAcctNo AS BankAcctNo1,
                        'n/a' AS BankAcctName2, 'n/a' AS BankAcctNo2,
                        misc.TIN, misc.PagIBIGNo, misc.SSSNo, misc.PhilHealthNo,
                        ee.ProvAdd, ee.MobileNo, ee.EmailAddress, ee.ZipCode, ee.TelNo AS Landline,
                        ee.EmergencyContactPerson, ee.EmergencyContactNumber,
                        misc.BasicRPM, misc.BasicRPD, misc.No_Of_Days, misc.No_Of_Hrs, \`Payment Option\` AS PaymentOption,
                        misc.PayPeriod, misc.DeductionPeriod,
                        IF(misc.RateDay=1, 'DailyRate', 'MonthlyRate') AS RateDay,
                        misc.RateHour, ee.EEMR_ID, ee.isEEMR,
                        SSSContSet, SSSContTableSet, PagIbigContSet, PagIbigContTableSet,
                        PhilHealthContSet, PhilHealthContTableSet, ETaxSet, ETaxTableSet,
                        misc.SSS_ER, misc.EC_ER, misc.SSS_EE, misc.MED_ER, misc.MED_EE,
                        misc.PagIbigERCont, misc.PagIbigECont, misc.ETax
                    FROM tblemployees AS ee
                    LEFT JOIN tblemployeemisc misc ON ee.EmployeeID = misc.EmployeeID
                    LEFT JOIN tblstatus ON ee.StatusID = tblstatus.StatusID
                    LEFT JOIN tblposition ON ee.PosID = tblposition.PosID
                    LEFT JOIN tbldepartment ON ee.DeptID = tbldepartment.DeptID
                    LEFT JOIN tblsubdepartment ON ee.SubDeptID = tblsubdepartment.SubDeptID
                    LEFT JOIN tblunits ON ee.UnitID = tblunits.UnitID
                    LEFT JOIN tblephotos ON ee.EmployeeID = tblephotos.EmployeeID
                    LEFT JOIN tblcompany ON ee.CompanyID = tblcompany.CompanyID
                    WHERE ee.EmployeeID = ?
                    ORDER BY ee.LastName ASC, ee.FirstName ASC, ee.MiddleName ASC, ee.EmployeeID ASC
                `;

    try {
        const result = await dbUtils.query(query, [EmployeeID]);
        console.log('/api-eportal/employees/data-entry/data::result', result)
        res.status(200).json(result);

    } catch (err) {
        console.error('DB Query Error:', err);
        res.status(500).json({ error: 'Database query failed', details: err });
    }      

});


// app.post ('/api-eportal/sms/:mode/:id/:data', (req, res) => {
app.post ('/api-eportal/employees/:mode/:id', (req, res) => {
    
    // console.log(req.params.status)
    let tmpID = req.params.id
    // let tmpData = req.params.data.substring(5, req.params.data.length-1) ;
    let tmpData = req.body
    
    // console.log('/api-eportal/employees/:mode/:id::tmpID: ', tmpID)
    
    // console.log (`tmpData.Notes ${ tmpData.Notes}`)
    // return 0; 

    // let dbirth = dayjs(tmpData?.Birthdate || dayjs(), "YYYY-MM-DD", true).format("YYYY-MM-DD");
    // let dhire = dayjs(tmpData?.Hiredate || dayjs(), "YYYY-MM-DD", true).format("YYYY-MM-DD");
    

    let dbirth = dayjs(tmpData?.Birthdate, 'YYYY-MM-DD', true);
    let dhire = dayjs(tmpData?.Hiredate, 'YYYY-MM-DD', true);

    dbirth = dbirth.isValid() ? dbirth.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
    dhire = dhire.isValid() ? dhire.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');


    console.log('this is dbirth, ======================>>>> ', dbirth)
    
    let dDateofResignation = null;
    
    if (tmpData.DateofResignation != null ) {
        dDateofResignation = dayjs(tmpData.DateofResignation || dayjs(), true).format("YYYY-MM-DD")
     }

    console.log  (`dDateofResignation ${dDateofResignation}`)
    console.log  (`tmpData.DateofResignation ${tmpData.DateofResignation}`)

    // console.log (`tmpID ${tmpID}  ===> req.params.mode: ${req.params.mode}`)
    
    // ADDNEW RECORD  ================================================================================================================================================================
    
    if (req.params.mode === "AddNewRecord") {
        
        // console.log(`tmpData.Birthdate ${tmpData.Birthdate} dbirth ${dbirth}`);
        

        db.query( `INSERT INTO tblemployees 
                   (EmployeeID, EmployeeNo, LastName, FirstName, MiddleName, Gender, DateBirth, Address, City, Hiredate,  Active, PosID, DeptID, StatusID, Shift, SPCode, DateofResignation, RestMon, RestTue, RestWed, RestThu, RestFri, RestSat, RestSun, AutoEarlyOTComputation, AutoOTComputation, AllowLeave, LatesEx, UTEx, OTEx, AbsentEx, NDiffEx, RestDayEx, HolidayEx, HolidayRestEx, Notes,  ProvAdd, MobileNo, EmailAddress, ZipCode, TelNo, EmergencyContactPerson, EmergencyContactNumber, CivilStatus ) 
                   VALUES('${tmpData.EmployeeID}','${tmpData.EnrollNo}', '${tmpData.LastName}', '${tmpData.FirstName}', '${tmpData.MiddleName}', '${tmpData.Gender}','${dbirth}', '${tmpData.Address}', '${tmpData.City}', '${dhire}', ${tmpData.Active}, '${tmpData.PosID}', '${tmpData.DeptID}', '${tmpData.StatusID}', '${tmpData.ShiftID}', '${tmpData.SPCode}', ${ dDateofResignation !== null? "".concat('\'', dDateofResignation, '\'') : null }, ${tmpData.RestMon}, ${tmpData.RestTue}, ${tmpData.RestWed}, ${tmpData.RestThu}, ${tmpData.RestFri}, ${tmpData.RestSat}, ${tmpData.RestSun}, ${tmpData.AutoEarlyOTComputation}, ${tmpData.AutoOTComputation}, ${tmpData.AllowLeave}, ${tmpData.LatesEx}, ${tmpData.UTEx}, ${tmpData.OTEx}, ${tmpData.AbsentEx}, ${tmpData.NDiffEx}, ${tmpData.RestDayEx}, ${tmpData.HolidayEx}, ${tmpData.HolidayRestEx}, '${tmpData.Notes}',  '${tmpData.ProvAdd}', '${tmpData.MobileNo}', '${tmpData.EmailAddress}', '${tmpData.ZipCode}', '${tmpData.Landline}', '${tmpData.EmergencyContactPerson}', '${tmpData.EmergencyContactNumber}', '${tmpData.CivilStatus}')
                  `  
                  , (err, result) => {
                      // res.send (result)
                      if (result){
                         console.log ('AddNewRecord: Record has successfuly been saved!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });  

        db.query( `INSERT INTO tblemployeemisc
                    ( EmployeeID, BankAcctName, BankAcctNo, TIN, PagIBIGNo, SSSNo, PhilHealthNo,
                      BasicRPM, BasicRPD, No_Of_Days, No_Of_Hrs, PayPeriod, DeductionPeriod, RateHour, RateDay, EEMR_ID, isEEMR, 'Payment Option', PagIbigECont, PagIbigERCont, MED_EE, MED_ER, ETax, SSS_ER, EC_ER, SSS_EE,
                      SSSContSet, SSSContTableSet, PagIbigContSet, PagIbigContTableSet, PhilHealthContSet, PhilHealthContTableSet, ETaxSet, ETaxTableSet
                    ) 
                   VALUES('${tmpData.EmployeeID}', '${tmpData.BankAcctName1}', '${tmpData.BankAcctNo1}', '${tmpData.TIN}', '${tmpData.PagIBIGNo}', '${tmpData.SSSNo}', '${tmpData.PhilHealthNo}',
                           ${tmpData.BasicRPM}, ${tmpData.BasicRPD}, ${tmpData.No_Of_Days}, ${tmpData.No_Of_Hrs}, '${tmpData.PayPeriod}', '${tmpData.DeductionPeriod}', ${tmpData.RateHour}, ${tmpData.RateDay}, '${tmpData.EEMR_ID}', ${tmpData.isEEMR}, '${tmpData.PaymentOption}', ${tmpData.PagIbigECont}, ${tmpData.PagIbigERCont}, ${tmpData.MED_EE}, ${tmpData.MED_ER}, ${tmpData.ETax}, ${tmpData.SSS_ER}, ${tmpData.EC_ER}, ${tmpData.SSS_EE},
                           ${tmpData.SSSContSet}, ${tmpData.SSSContTableSet}, ${tmpData.PagIbigContSet}, ${tmpData.PagIbigContTableSet}, ${tmpData.PhilHealthContSet}, ${tmpData.PhilHealthContTableSet}, ${tmpData.ETaxSet}, ${tmpData.ETaxTableSet} 
                           )`  
                  , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('AddNewRecord: Record has successfuly been saved!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });

        db.query( `INSERT INTO tblattendancerates
                   (EmployeeID) 
                   VALUES('${tmpData.EmployeeID}')
                   `  
                  , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('AddNewRecord: Record has successfuly been saved!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });

         
       
    }


     
    // EDIT RECORD  ================================================================================================================================================================

    if (req.params.mode === "EditRecord") {
        
        console.log(`"===> data:image/png;base64, ${tmpData.Photo}"`);
        // console.log(`"===> data:image/png;base64, {Buffer.from(tmpData.Photo).toString('Base64')}"`);
        
        // return 0 
       // tblephotos.Photo = ${Buffer.from(tmpData.Photo).toString('Base64')}
       // tblephotos.Photo = "data:image/png;base64, ${tmpData.Photo}"
       // tblephotos.Photo = ${new Buffer(tmpData.Photo)}"
       
       // DateofResignation = dDateofResignation && "".concat('\'', dDateofResignation, '\'') } ,
        console.log(`DateBirth: ${dbirth} *********************************`)
        let sql = `UPDATE ((tblemployees INNER JOIN tblEmployeeMisc ON  tblemployees.EmployeeID = tblEmployeeMisc.EmployeeID) LEFT JOIN tblattendancerates ON tblemployees.EmployeeID = tblattendancerates.EmployeeID) LEFT JOIN tblephotos ON tblemployees.EmployeeID = tblephotos.EmployeeID 
                   SET 
                   EmployeeNo = ?, LastName = ?, FirstName = ?, MiddleName = ?, Gender = ?, DateBirth = ?, DateofResignation = ? ,
                   Address = ?, City = ?, Hiredate = ?, Payperiod = ?, Deductionperiod = ?, Active = ?, 
                   PosID = ?, DeptID = ?, StatusID = ?, Shift = ?, SPCode = ?,  
                   RestMon = ?, RestTue = ?, RestWed = ?, RestThu = ?, RestFri = ?, RestSat = ?, RestSun = ?,   
                   AutoEarlyOTComputation = ?, AutoOTComputation = ?, AllowLeave = ?, LatesEx = ?, UTEx = ?, OTEx = ?, AbsentEx = ?, NDiffEx = ?, RestDayEx = ?, HolidayEx = ?, HolidayRestEx = ?, 
                   ProvAdd = ?, MobileNo = ?, EmailAddress = ?, ZipCode = ?, TelNo = ?, EmergencyContactPerson = ?, EmergencyContactNumber = ?, CivilStatus = ? ,
                   Notes = ?, BankAcctName = ?, BankAcctNo = ?, 
                   TIN = ?, PagIBIGNo = ?, SSSNo = ?, PhilHealthNo = ?, 
                   BasicRPM = ?, BasicRPD = ?, No_Of_Days = ?, No_Of_Hrs = ?, PayPeriod = ?, DeductionPeriod = ?, RateHour = ?, RateDay = ?, EEMR_ID = ?, isEEMR = ?, \`Payment Option\` = ?, PagIbigECont = ?, PagIbigERCont = ?, MED_EE = ?, MED_ER = ?, ETax = ?, SSS_ER = ?, EC_ER = ?, SSS_EE = ?,
                   SSSContSet = ?, SSSContTableSet = ?, PagIbigContSet = ?, PagIbigContTableSet = ?, PhilHealthContSet = ?, PhilHealthContTableSet = ?, ETaxSet = ?, ETaxTableSet = ? 
                   
                   WHERE tblemployees.EmployeeID = ?`

        const params = [ tmpData.EnrollNo, tmpData.LastName, tmpData.FirstName, tmpData.MiddleName, tmpData.Gender, dbirth, dDateofResignation, tmpData.Address, tmpData.City, 
                        dhire, tmpData.Payperiod, tmpData.Deductionperiod, tmpData.Active, tmpData.PosID, tmpData.DeptID, tmpData.StatusID, tmpData.ShiftID,  tmpData.SPCode,
                        tmpData.RestMon, tmpData.RestTue, tmpData.RestWed, tmpData.RestThu, tmpData.RestFri, tmpData.RestSat, tmpData.RestSun,
                        tmpData.AutoEarlyOTComputation, tmpData.AutoOTComputation, tmpData.AllowLeave, tmpData.LatesEx,  tmpData?.UTEx || 0 ,tmpData.OTEx || 0,
                        tmpData.AbsentEx || 0, tmpData.NDiffEx || 0, tmpData.RestDayEx || 0, tmpData.HolidayEx || 0, tmpData.HolidayRestEx || 0,  
                        tmpData.ProvAdd, tmpData.MobileNo, tmpData.EmailAddress, tmpData.ZipCode, tmpData.Landline, tmpData.EmergencyContactPerson,tmpData.EmergencyContactNumber, tmpData.CivilStatus,
                        tmpData.Notes, tmpData.BankAcctName1, tmpData.BankAcctNo1, tmpData.TIN, tmpData.PagIBIGNo, tmpData.SSSNo, tmpData.PhilHealthNo,  
                        tmpData.BasicRPM, tmpData.BasicRPD, tmpData.No_Of_Days, tmpData.No_Of_Hrs, tmpData.PayPeriod, tmpData.DeductionPeriod, tmpData.RateHour, tmpData.RateDay === 'DailyRate'? 1: 0 , tmpData.EEMR_ID, tmpData.isEEMR || 0, tmpData.PaymentOption, tmpData.PagIbigECont || 0, tmpData.PagIbigERCont || 0, tmpData.MED_EE || 0, tmpData.MED_ER || 0, tmpData.ETax || 0, tmpData.SSS_ER || 0, tmpData.EC_ER || 0, tmpData.SSS_EE || 0,
                        tmpData.SSSContSet || 0, tmpData.SSSContTableSet || 0, tmpData.PagIbigContSet || 0, tmpData.PagIbigContTableSet || 0, tmpData.PhilHealthContSet || 0, tmpData.PhilHealthContTableSet || 0, tmpData.ETaxSet || 0, tmpData.ETaxTableSet || 0, 
                        tmpID
        ];


        db.query( sql, params, (err, result) => {
            // res.send (result)
            if (err) {
                console.log('Update employee record failed!', err);
                return res.status(500).json({ message: 'Database error, EditRecord: ', error: err.message });
            }

            console.log ('EditRecord: Record has successfuly been updated!!!')
       
        });   

    }

});

// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/sms/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `EmployeeID = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblemployees
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('Delete/tblemployees: Record has successfuly been deleted!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
    db.query( `DELETE FROM tblemployeeMisc 
        WHERE ${WQry} `  

            , (err, result) => {
               // res.send (result)
               if (result){
                 console.log ('Delete/tblemployeeMisc: Record has successfuly been deleted!!!')
               } 

               if (err) {
                   console.log (err)
               }

    });
 
    db.query( `DELETE FROM tblattendancerates 
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('Delete/tblattendancerates: Record has successfuly been deleted!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

    });

    db.query( `DELETE FROM tblephotos 
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('Delete/tblephotos: Record has successfuly been deleted!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

    });

    

});


app.get ('/api-eportal/sms/query-criteria', (req, res) => {
    
    let qryCriteria = req.query.criteria;

    switch(qryCriteria)
    {
        case 'Statistics':

                db.query( `SELECT 
                    Count(EmployeeID) AS TotalEmps, 
                    SUM(IF(ACTIVE=1,1,0)) AS TotalEmps_Active, 
                    SUM(IF(ACTIVE=0,1,0)) AS TotalEmps_Inactive,
                    SUM(IF(((Active = 1) AND (HireDate >= (NOW() - INTERVAL 180 DAY))), 1, 0)) AS  TotalEmps_newlyhired 
                    FROM tblemployees;`
    
                , (err, result) => {
                        // res.send (result)
                        // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                        
                        // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)
    
                        // res.send ({newID: `${areacode}-${result.data}`})
                        res.send (result)
        
                        if (err) {
                            console.log (err)
                        }
        
            })
        
        case '':

        default:

    }
       

});


app.post('/api-eportal/sms/sendinbox', async (req, res) => {
    const inboxes = req.body.inboxes;

    if (!inboxes || inboxes.length === 0) {
        return res.status(400).json({ message: 'No inbox data provided.' });
    }

    console.log('📥 Incoming inboxes:', inboxes);

    const insertSmsInbox = async (smsArray) => {
        const results = [];

        for (const tmpData of smsArray) {
            const query = `
                INSERT INTO tblinbox (Incoming_Sms_ID, Port, Number, Smsc, TimeStamp, Text, Imsi, Slot)
                SELECT ?, ?, ?, ?, ?, ?, ?, ?
                WHERE NOT EXISTS (
                    SELECT 1 FROM tblinbox
                    WHERE Incoming_Sms_ID = ?
                      AND Port = ?
                      AND Number = ?
                      AND Smsc = ?
                      AND TimeStamp = ?
                      AND Text = ?
                      AND Imsi = ?
                      AND Slot = ?
                )
            `;

            const values = [
                tmpData.incoming_sms_id, tmpData.port, tmpData.number, tmpData.smsc, tmpData.timestamp, tmpData.text, tmpData.imsi, tmpData.slot,
                tmpData.incoming_sms_id, tmpData.port, tmpData.number, tmpData.smsc, tmpData.timestamp, tmpData.text, tmpData.imsi, tmpData.slot
            ];

            try {
                const [result] = await db.promise().query(query, values); // Using promise-based queries
                if (result.affectedRows > 0) {
                    console.log(`✅ Record saved: Incoming_Sms_ID = ${tmpData.incoming_sms_id}`);
                    results.push({ id: tmpData.incoming_sms_id, status: 'saved' });
                } else {
                    console.log(`⚠️ Duplicate skipped: Incoming_Sms_ID = ${tmpData.incoming_sms_id}`);
                    results.push({ id: tmpData.incoming_sms_id, status: 'duplicate' });
                }
            } catch (err) {
                console.error(`❌ Error saving record for Incoming_Sms_ID: ${tmpData.incoming_sms_id}`, err);
                results.push({ id: tmpData.incoming_sms_id, status: 'error', error: err.message });
            }
        }

        return results;
    };

    try {
        const saveResults = await insertSmsInbox(inboxes);
        return res.status(200).json({ message: 'Processing complete', results: saveResults });
    } catch (error) {
        console.error('❌ Server error:', error);
        return res.status(500).json({ message: 'Internal server error', error: error.message });
    } 

});


app.get ('/api-eportal/sms/dbase/inboxrecords', (req, res) => {
     
    console.log("req.query", req.query)

    let startPort = req.query.reportProfile.startPort;
    let endPort = req.query.reportProfile.endPort;
    let startDate = req.query.reportProfile.startDate;
    let endDate = req.query.reportProfile.endDate;
        
    db.query( ` SELECT TransID, Incoming_Sms_ID, Port, Number, Smsc, TimeStamp, Text, Imsi, Slot
                FROM tblinbox
                WHERE Port >= ? AND Port <= ? AND TimeStamp >= ? AND TimeStamp <= ?             
                ORDER BY TimeStamp DESC;`

                , [startPort, endPort, startDate, endDate], (err, result) => {
                        res.send (result)
        
                        if (err) {
                            console.log ('ERROR: ',err)
                        }

            })   

});


app.post('/api-eportal/sms/sendoutbox', async (req, res) => {
    const outboxes = req.body.outboxes;

    if (!outboxes || outboxes.length === 0) {
        return res.status(400).json({ message: 'No outboxes data provided.' });
    }

    console.log('📥 Outgoing outboxes:', outboxes);

    const insertSmsOutbox = async (smsArray) => {
        const results = [];

        for (const tmpData of smsArray) {
            const query = `
                INSERT INTO tbloutbox (Port, Imsi, SendDate, Number, Status, UserID, Count, SuccessCount, RefID, Slot)
                SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
                WHERE NOT EXISTS (
                    SELECT 1 FROM tbloutbox
                    WHERE Port = ?
                      AND Imsi = ?
                      AND SendDate = ?
                      AND Number = ?
                      AND Status = ?
                      AND UserID = ?
                      AND Count = ?
                      AND SuccessCount = ?
                      AND RefID = ?
                      AND Slot = ?
                )
            `;

            const values = [

                    tmpData.port, tmpData.imsi, tmpData.time, tmpData.number, tmpData.status, tmpData.user_id, tmpData.count, tmpData.succ_count, tmpData.ref_id, tmpData.slot, 
                    tmpData.port, tmpData.imsi, tmpData.time, tmpData.number, tmpData.status, tmpData.user_id, tmpData.count, tmpData.succ_count, tmpData.ref_id, tmpData.slot
            ];

            try {
                const [result] = await db.promise().query(query, values); // Using promise-based queries
                if (result.affectedRows > 0) {
                    console.log(`✅ Record saved: RefID = ${tmpData.ref_id}`);
                    results.push({ id: tmpData.ref_id, status: 'saved' });
                } else {
                    console.log(`⚠️ Duplicate skipped: RefID = ${tmpData.ref_id}`);
                    results.push({ id: tmpData.ref_id, status: 'duplicate' });
                }
            } catch (err) {
                console.error(`❌ Error saving record for RefID: ${tmpData.ref_id}`, err);
                results.push({ id: tmpData.ref_id, status: 'error', error: err.message });
            }
        }

        return results;
    };


    try {
        const saveResults = await insertSmsOutbox(outboxes);
        return res.status(200).json({ message: 'Processing complete', results: saveResults });
    } catch (error) {
        console.error('❌ Server error:', error);
        return res.status(500).json({ message: 'Internal server error', error: error.message });
    } 

    
});


app.get ('/api-eportal/sms/dbase/outboxrecords', (req, res) => {

     let startPort = req.query.reportProfile.startPort;
     let endPort = req.query.reportProfile.endPort;
     let startDate = req.query.reportProfile.startDate;
     let endDate = req.query.reportProfile.endDate;
     
    
    db.query( ` SELECT TransID, Port, Imsi, SendDate, Number, Status, UserID, Count, SuccessCount, RefID, Slot
                FROM tbloutbox
                WHERE Port >= ? AND Port <= ? AND SendDate >= ? AND SendDate <= ?             
                ORDER BY SendDate DESC;`

              , [startPort, endPort, startDate, endDate ], (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});



// // // app.post ('/api-eportal/files/upload', upload.single('file'), (req, res) => {
    
// // //     const file = req.file.filename;

// // //     if (req.body = "Employee's Photo") {

// // //             const sql = "UPDATE tblephotos SET Photo = ?";

// // //             db.query(sql, [photo], (err, result) => {
// // //                 if (err) return res.json({message: "Error"});
// // //                 return res.json({Status:  "Success"});
// // //             })

// // //     }
    
    
// // //     if (req.body = "Employee's Attachments") {

// // //             const sql = "UPDATE accountabilities SET File_Attachment = ?";

// // //             db.query(sql, [photo], (err, result) => {
// // //                 if (err) return res.json({message: "Error"});
// // //                 return res.json({Status:  "Success"});
// // //             })

// // //       }
    
// // // })


// app.post('/api-eportal/sms/files/attachment')



app.get ('/api-eportal/signatories', (req, res) => {
    
    db.query(` SELECT *
               FROM tblsignatories  
               ORDER BY Fullname ASC;`
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});

// app.get ('/api-eportal/accountabilities/:id', (req, res) => {
    
//     let tmpID = req.params.id.substring(5, req.params.id.length-1) ;

//     db.query(` SELECT AccntNo, AccntName, Description, DateReceived, File_Attachment, Notes, EmployeeID 
//                FROM tblemployeeaccountabilities  
//                WHERE EmployeeID = '${tmpID}'      
//                ORDER BY AccntNo ASC;`
//             , (err, result) => {
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });
app.get('/api-eportal/accountabilities/:id', async (req, res) => {
    try {
        // Extract and clean up the EmployeeID
        console.log('req.params *** 333 ', req.params)
        const rawId = req.params.id;
        const tmpID = rawId.substring(5, rawId.length - 1);

        const sql = `
            SELECT 
                AccntNo, 
                AccntName, 
                Description, 
                DateReceived, 
                File_Attachment, 
                Notes, 
                EmployeeID 
            FROM tblemployeeaccountabilities  
            WHERE EmployeeID = ? 
            ORDER BY AccntNo ASC;
        `;

        const rows = await dbUtils.query(sql, [tmpID]);
        res.status(200).json(rows);

    } catch (err) {
        console.error('❌ Error fetching accountabilities:', err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
});


// app.get ('/api-eportal/separationcodes', (req, res) => {
    
//     db.query(` SELECT SPCode, Attrision_Reason, Description,  Notes 
//                FROM tblseparationcodes  
//                ORDER BY SPCode ASC;`
//             , (err, result) => {
//                       // console.log (`/api-eportal/separationcodes ==> result: ${JSON.stringify(result)}` )
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });
// Assuming you're using mysql2/promise and have dbUtils.query() available

app.get('/api-eportal/separationcodes', async (req, res) => {
    const sql = `
        SELECT SPCode, Attrision_Reason, Description, Notes
        FROM tblseparationcodes
        ORDER BY SPCode ASC;
    `;

    try {
        const result = await dbUtils.query(sql);  // or: const [result] = await db.query(sql);
        res.status(200).json(result);
    } catch (err) {
        console.error('❌ Error fetching separation codes:', err);
        res.status(500).json({
            message: 'Failed to fetch separation codes',
            error: err.message
        });
    }
});



app.get ('/api-eportal/separationcodes/:id', (req, res) => {
    
    let tmpID = req.params.id.substring(5, req.params.id.length-1) ;

    db.query(` SELECT SPCode, Attrision_Reason, Description,  Notes 
               FROM tblseparationcodes  
               WHERE SPCode = '${tmpID}'      
               ORDER BY SPCode ASC;`
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});
  

app.get('/api-eportal/positions', async (req, res) => {
    const sql = `
        SELECT PosID, Position
        FROM tblposition
        ORDER BY Position ASC
    `;

    try {
        const rows = await dbUtils.query(sql);
        res.status(200).json(rows);
    } catch (err) {
        console.error("❌ Failed to fetch positions:", err);
        res.status(500).json({ error: "Database query failed", details: err.message });
    }

});


app.get('/api-eportal/departments', async (req, res) => {
    
    const sql = `
        SELECT DeptID, Department, Description, Notes
        FROM tbldepartment
        ORDER BY Department ASC;
    `;

    try {
        const result = await dbUtils.query(sql);
        console.log('/api-eportal/departments::result', result)
        res.status(200).json(result);
    } catch (err) {
        console.error("❌ Failed to fetch departments:", err);
        res.status(500).json({
            error: "Database query failed",
            details: err.message
        });
    }
});



app.get('/api-eportal/branches', async (req, res) => {
    const sql = `
        SELECT BranchID, Branch, Address, Phone, Email, ContactPerson, Notes
        FROM tblbranches
        ORDER BY Branch ASC;
    `;

    try {
        const result = await dbUtils.query(sql);
        res.status(200).json(result);

    } catch (err) {
        console.error("❌ Failed to fetch branches:", err);
        res.status(500).json({
            error: "Database query failed",
            details: err.message
        });
    }
});



app.get('/api-eportal/sections', async (req, res) => {
    const sql = `
        SELECT SubDeptID, SubDeptName, Description
        FROM tblsubdepartment
        ORDER BY SubDeptName ASC;
    `;

    try {
        
        const result = await dbUtils.query(sql);
        res.status(200).json(result);

    } catch (err) {
        console.error("❌ Failed to fetch sections:", err);
        res.status(500).json({
            error: "Database query failed",
            details: err.message
        });
    }
});


//==================================================================================================================================
// STATUS
//==================================================================================================================================

// app.get ('/api-eportal/status', (req, res) => {
    
//     db.query(" SELECT StatusID, `Status`, Description, AllowLeave, ComputeLegal, ComputeSpecial " +
//              " FROM tblstatus " +     
//              " ORDER BY `Status` Asc;"
//             , (err, result) => {
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });
app.get('/api-eportal/status', async (req, res) => {
    const sql = `
        SELECT 
            StatusID, \`Status\`, Description, 
            AllowLeave, ComputeLegal, ComputeSpecial 
        FROM tblstatus 
        ORDER BY \`Status\` ASC;
    `;

    try {
        const result = await dbUtils.query(sql);  // or: const [result] = await db.query(sql);
        res.status(200).json(result);
    } catch (err) {
        console.error('❌ Error fetching status list:', err);
        res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        });
    }
});



//==================================================================================================================================
// TYPE OF WARNINGS
//==================================================================================================================================
// app.get ('/api-eportal/typeofwarnings', (req, res) => {
    
//     db.query(" SELECT WSTypeID, WS_Name as wsName, Description,CreditPerYear " +
//              " FROM tbltypeofwarning_and_suspension " +     
//              " ORDER BY WS_Name Asc;"
//             , (err, result) => {
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });
app.get('/api-eportal/typeofwarnings', async (req, res) => {
    const sql = `
        SELECT 
            WSTypeID, 
            WS_Name AS wsName, 
            Description, 
            CreditPerYear 
        FROM tbltypeofwarning_and_suspension 
        ORDER BY WS_Name ASC;
    `;

    try {
        const result = await dbUtils.query(sql);  // Assuming you have dbUtils.query set up
        res.status(200).json(result);
    } catch (err) {
        console.error('❌ Error fetching types of warnings:', err);
        res.status(500).json({
            message: 'Internal server error',
            error: err.message
        });
    }
});








//==================================================================================================================================
// TYPE OF LEAVES
//==================================================================================================================================
// app.get ('/api-eportal/typeofleaves', (req, res) => {
    
//     db.query(" SELECT LVType, LVDesc, LVPYear, isMonetizable " +
//              " FROM tblleavetype " +     
//              " ORDER BY LVType Asc;"
//             , (err, result) => {
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   y

// });

app.get ('/api-eportal/typeofleaves', async (req, res) => {
    const query = `
        SELECT LVType, LVDesc, LVPYear, isMonetizable
        FROM tblleavetype
        ORDER BY LVType ASC;
    `;

    try {
        
        const results = await dbUtils.query(query);
        res.status(200).json(results);

    } catch (err) {
        
        console.error('🔴 Error fetching leave types:', err);
        res.status(500).json({
            message: 'Server error retrieving leave types.',
            error: err.message
        });
    }
});



//==================================================================================================================================
// HOLIDAY
//==================================================================================================================================

app.get('/api-eportal/holidays', async (req, res) => {
    
    // const { firstDate: DateFrom, lastDate: DateTo } = req.query.DateRange; // Assuming you want to filter by date range
    // // WHERE DateFrom >= ? AND DateTo <= ? 
    
    // db.query (` SELECT HolidayName, DateFrom, DateTo, HolidayType, Description
    //             FROM tblholidaymaster 
                
    //             ORDER BY DateFrom ASC, DateTo ASC; `
    //           ,(err, result) => {
                    
    //                  res.send (result)
                    
    //                 if (err) {
    //                     console.log (err)
    //                 }
    //         })
    const { firstDate: DateFrom, lastDate: DateTo } = req.query.DateRange || {};

    try {
        
        let query = `
            SELECT HolidayName, DateFrom, DateTo, HolidayType, Description
            FROM tblholidaymaster
        `;
        const params = [];

        if (DateFrom && DateTo) {
            query += ` WHERE DateFrom >= ? AND DateTo <= ?`;
            params.push(DateFrom, DateTo);
        }

        query += ` ORDER BY DateFrom ASC, DateTo ASC`;
 
        const result = await dbUtils.query(query, params);
        // console.log ('*** result ***', result)
        res.status(200).json(result);

    } catch (err) {
        console.error("🔴 Error fetching holidays:", err);
        res.status(500).json({ error: "Failed to fetch holiday data", details: err.message });
    }
 
 })




















 //==================================================================================================================================
 // EVENTS
 //==================================================================================================================================

 app.get('/api-eportal/events', (req, res) => {
    
    db.query (" SELECT ID, DecDayName, DecDayDfrom, DecDayDto, isApply_LATERules as isApplyLateRules, isApply_UTRules as isApplyUtRules,  isPaid, Remarks " +
              " FROM tbldeclarationdaymaster;"
              , (err, result) => {
                    
                     res.send (result)
                    
                    if (err) {
                        console.log (err)
                    }
            })
 
 })

 
 //==================================================================================================================================
 // LEAVES
 //==================================================================================================================================
 
//  app.get('/api-eportal/leavecredits', (req, res) => {
    
//     const EmployeeID = req.query.EmployeeID;
//     const lvType = req.query.LVType;

//     db.query ( ` SELECT SUM(IF(UCASE(LVType) = 'VL', LeaveCredit, 0)) AS VLCredits,
//                         SUM(IF(UCASE(LVType) = 'SL', LeaveCredit, 0)) AS SLCredits,
//                         SUM(IF(UCASE(LVType) = 'SIL', LeaveCredit, 0)) AS SILCredits
//                  FROM tblempleavecredits
//                  WHERE EmployeeID = ? ${lvType? ' AND LVType = ?' : ''}
//                  ORDER BY EmployeeID ASC;`, lvType? [EmployeeID, lvType ] : [EmployeeID] 
//               , (err, result) => {
//                     console.log (`/api-eportal/leavecredits, ID: ${EmployeeID} ==> result: ${JSON.stringify(result)}` )
//                      res.send (result)
                    
//                     if (err) {
//                         res.send (result)
//                         console.log (err)
//                     }
//             })
 
//  })

 app.get('/api-eportal/leavecredits-OLDS', (req, res) => {
   
    console.log ('req.query',req.query) 
    const { EmployeeID, LVType } = req.query;

     if (!EmployeeID) {
         return res.status(400).send({ error: 'EmployeeID is required.' });
     }

    const sql = `
                  SELECT 
                    SUM (IF(UCASE(LVType) = 'VL', LeaveCredit, 0)) AS VLCredits,
                    SUM (IF(UCASE(LVType) = 'SL', LeaveCredit, 0)) AS SLCredits,
                    SUM (IF(UCASE(LVType) = 'SIL', LeaveCredit, 0)) AS SILCredits,
                    SUM ( LeaveCredit) AS lvTotalCredits
                  FROM tblempleavecredits
                  WHERE EmployeeID = ?
                    ${LVType ? ' AND LVType = ?' : ''}
                  ORDER BY EmployeeID ASC;
                `;

    const params = LVType ? [EmployeeID, LVType] : [EmployeeID];

    db.query(sql, params, (err, result) => {
        if (err) {
            console.error(`❌ DB error for ID ${EmployeeID}:`, err);
            return res.status(500).send({ error: 'Internal server error', details: err });
        }

        console.log(`/api-eportal/leavecredits → ID: ${EmployeeID} → result:`, result);
        res.send(result);
    });

});

app.get('/api-eportal/leavecredits', async (req, res) => {
    const { EmployeeID, LVType } = req.query;

    if (!EmployeeID) {
        return res.status(400).json({ error: 'EmployeeID is required.' });
    }

    // Base SQL with conditional filter for LVType
    const sql = `
        SELECT 
            SUM(IF(UCASE(LVType) = 'VL', LeaveCredit, 0)) AS VLCredits,
            SUM(IF(UCASE(LVType) = 'SL', LeaveCredit, 0)) AS SLCredits,
            SUM(IF(UCASE(LVType) = 'SIL', LeaveCredit, 0)) AS SILCredits,
            SUM(LeaveCredit) AS lvTotalCredits
        FROM tblempleavecredits
        WHERE EmployeeID = ?
        ${LVType ? 'AND LVType = ?' : ''}
    `;

    const params = LVType ? [EmployeeID, LVType] : [EmployeeID];

    try {
        const rows = await dbUtils.query(sql, params);

        // Return the first object instead of an array
        res.status(200).json(rows || {
            VLCredits: 0,
            SLCredits: 0,
            SILCredits: 0,
            lvTotalCredits: 0
        });

    } catch (err) {
        console.error(`❌ DB error for ID ${EmployeeID}:`, err);
        res.status(500).json({ error: 'Internal server error', details: err.message });
    }
});


 

//  app.get('/api-eportal/leaveApplications/status', (req, res) => {
    
//     const EmployeeID = req.query.EmployeeID;

//     db.query ( ` SELECT count(*) AS TotalLeaves,
//                         SUM(IF(IsApprovedLeave != 0, 1, 0)) AS ApprovedLeaves,
//                         SUM(IF(IsApprovedLeave = 0, 1, 0)) AS PendingLeaves
//                  FROM tblleave
//                  WHERE EmployeeID = ? 
//                  ORDER BY EmployeeID ASC, LDFrom ASC, LDTo ASC;`, [EmployeeID]
//               , (err, result) => {
//                     // console.log (`/api-eportal/leaveApplications/status, ID: ${EmployeeID} ==> result: ${JSON.stringify(result)}` )
//                      res.send (result)
                    
//                     if (err) {
//                         console.log (err)
//                     }
//             })
 
//  })
app.get('/api-eportal/leaveApplications/status', async (req, res) => {
    const { EmployeeID } = req.query;

    if (!EmployeeID) {
        return res.status(400).json({ message: "EmployeeID is required" });
    }

    const query = `
        SELECT 
            COUNT(*) AS TotalLeaves,
            SUM(IF(IsApprovedLeave != 0, 1, 0)) AS ApprovedLeaves,
            SUM(IF(IsApprovedLeave = 0, 1, 0)) AS PendingLeaves
        FROM tblleave
        WHERE EmployeeID = ?
    `;

    try {
        const rows = await dbUtils.query(query, [EmployeeID]);

        // Optional: Protect against empty result
        if (rows.length === 0) {
            return res.status(404).json({ message: "No leave records found." });
        }
        console.log('rows: ', rows)
        return res.status(200).json(rows); // return as object, not array

    } catch (err) {
        console.error("Error fetching leave status:", err);
        return res.status(500).json({ message: "Failed to fetch leave status", error: err.message });
    }

});


 app.get('/api-eportal/leaves/applied', async (req, res) => {
    
     const EmployeeID = req.query.EmployeeID || '';
     const { firstDate: DFrom, lastDate: DTo } = req.query.DateRange || {};

     let qry = `
            SELECT 
                LeaveID, EntryDate, EmployeeID, EmployeeNo, LastName, FirstName, MI, 
                LDFrom, LDTo, TimeIn, TimeOut, CntLVas, LvWPay, LvWoPay, tblleave.LVType, 
                Reason, PreparedBy, CheckedBy, ApprovedBy, IsApprovedLeave, 
                tblstatus.Status, tblleavetype.LVDesc 
            FROM 
                ((tblleave 
                LEFT JOIN tblleavetype ON tblleave.LVType = tblleavetype.LVType) 
                LEFT JOIN tblstatus ON tblleave.StatusID = tblstatus.StatusID) 
            WHERE 
                EmployeeID = ?
     `;

     const params = [EmployeeID];

    //  if (DFrom && DTo) {
    //      qry += ` AND LDFrom >= ? AND LDTo <= ? `;
    //      params.push(DFrom, DTo);
    //  }

     qry += `
        ORDER BY 
            LastName ASC, FirstName ASC, MI ASC, EmployeeID ASC, LDFrom ASC, LDTo ASC
     `;

     try {
        console.log('*** params 111***', params)

        const results = await dbUtils.query(qry, params);
        res.status(200).json(results);

     } catch (err) {
         console.error("🔴 Error fetching applied leaves:", err);
         res.status(500).json({ error: "Internal server error", details: err });
     }
            
 
 })

 

//  app.get ('/api-eportal/leaves/generateNewID', (req, res) => {
    
//     const { IDCode } = req.query;

//     db.query( `SELECT CONCAT('${IDCode}', 
//                             LPAD( COALESCE( MAX( CAST(SUBSTRING(LeaveID, 3, 4) AS UNSIGNED)) + 1, 1), 4, '0'),
//                             '-',DATE_FORMAT(NOW(), '%m%d%y')
//                       ) AS NewID
//                FROM tblleave
//                ORDER BY LeaveID ASC;`

//             , (err, result) => {
//                       console.log('index::/api-eportal/leaves/generateNewID', result)
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });
app.get('/api-eportal/leaves/generateNewID', async (req, res) => {
    const { IDCode } = req.query;

    if (!IDCode) {
        return res.status(400).json({ error: 'IDCode is required' });
    }

    const query = `
        SELECT CONCAT(?, 
                      LPAD(COALESCE(MAX(CAST(SUBSTRING(LeaveID, 3, 4) AS UNSIGNED)) + 1, 1), 4, '0'),
                      '-', DATE_FORMAT(NOW(), '%m%d%y')
               ) AS NewID
        FROM tblleave;
    `;

    try {
        const results = await dbUtils.query(query, [IDCode]);

        console.log('✅ /api-eportal/leaves/generateNewID result:', results);

        res.status(200).json(results); // Return just the first result (the new ID)

    } catch (err) {

        console.error('🔴 Error generating new LeaveID:', err);
        res.status(500).json({
            error: 'Server error generating new LeaveID',
            details: err.message
        });
    }
});



app.get ('/api-eportal/leaves/data-entry/data-OLD', (req, res) => {

     let tmpID = req.query.id;
  
    console.log (`server::leave tmpID: ${tmpID}`)

    db.query( `SELECT LeaveID, EntryDate, tblleave.EmployeeNo As EnrollNo, tblleave.EmployeeID, tblleave.LastName, tblleave.FirstName, tblleave.MI, LDFrom, LDTo, TimeIn, TimeOut, CntLVas, LvWPay, LvWoPay, CntLVDesc, LVType, Reason, LperYr, DeptID, VerifyMode, IsApprovedLeave, PreparedBy, CheckedBy, ApprovedBy, isAppliedLeave_autoGenerated, tblstatus.StatusID, tblstatus.Status
               FROM (tblleave LEFT JOIN tblstatus ON tblleave.StatusID = tblstatus.StatusID)
               WHERE LeaveID = ?
               ORDER BY LeaveID ASC;`, [tmpID]
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

        })   

});

app.get('/api-eportal/leaves/data-entry/data', async (req, res) => {
    const tmpID = req.query.id;

    if (!tmpID) {
        return res.status(400).json({ error: 'LeaveID (id) is required' });
    }

    console.log(`📌 server::leave tmpID: ${tmpID}`);

    const query = `
        SELECT 
            LeaveID, EntryDate, tblleave.EmployeeNo AS EnrollNo, tblleave.EmployeeID,
            tblleave.LastName, tblleave.FirstName, tblleave.MI,
            LDFrom, LDTo, TimeIn, TimeOut, CntLVas, LvWPay, LvWoPay, 
            CntLVDesc, LVType, Reason, LperYr, DeptID, VerifyMode, 
            IsApprovedLeave, PreparedBy, CheckedBy, ApprovedBy, 
            isAppliedLeave_autoGenerated,
            tblstatus.StatusID, tblstatus.Status
        FROM tblleave 
        LEFT JOIN tblstatus ON tblleave.StatusID = tblstatus.StatusID
        WHERE LeaveID = ?
        ORDER BY LeaveID ASC;
    `;

    try {
        const rows = await dbUtils.query(query, [tmpID]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'No leave record found for the given ID.' });
        }

        res.status(200).json(rows); // Return the first matched leave record

    } catch (err) {

        console.error('❌ Error fetching leave data:', err);
        res.status(500).json({
            error: 'Server error while retrieving leave data.',
            details: err.message
        });

    }

});



app.post ('/api-eportal/leaves-OLD/:mode/:id', async (req, res) => {
    
     // console.log(req.params.status)
     // let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     // let LeaveID = req.params.id;
     const { LeaveID, EntryDate, LDFrom, LDTo, TimeIn, TimeOut, EmployeeID, EnrollNo, LastName, FirstName, MI, 
             LVType, Reason, CntLVas, LvWPay, LvWoPay, CntLVDesc, LperYr, DeptID,VerifyMode,IsApprovedLeave,PreparedBy,CheckedBy,ApprovedBy,isAppliedLeave_autoGenerated } = req.body;

    // Convert string dates to dayjs objects
    const startDate = dayjs(LDFrom) // .startOf('day');
    const endDate = dayjs(LDTo) // .startOf('day');
    // let startDate = dayjs(LDFrom).local(); // parsed as local date without time zone shift
    // let endDate = dayjs(LDTo).local(); // parsed as local date without time zone shift
    
    // const startDate = dayjs.utc(LDFrom).local().format('YYYY-MM-DD').startOf('day');;
    // const endDate = dayjs.utc(LDTo).local().format('YYYY-MM-DD').startOf('day');
   
   // const startDate = dayjs.utc(LDFrom).local().startOf('day');
   // const endDate = dayjs.utc(LDTo).local().startOf('day');

    
    console.log('LDFrom', LDFrom)
    console.log('LDTo', LDTo)
    console.log('startDate', startDate)
    console.log('endDate', endDate)

    if (!startDate.isValid() || !endDate.isValid()) {
        console.log('Invalid date format')
        return res.status(400).send("Invalid date format");
    }

    try{
            console.log ('*** req.body ***:', req.body)
            console.log (`LeaveID : ${LeaveID}, tmpData.Reason: ${Reason}`)



            // ================================================================================================================================================================
            // ADDNEW RECORD  
            // ================================================================================================================================================================
            if (req.params.mode === "AddNewRecord") {
                
                    db.query(
                        `INSERT INTO tblleave  
                        (LeaveID, EntryDate, EmployeeID, EmployeeNo, LastName, FirstName, MI, LDFrom, LDTo, TimeIn, TimeOut, CntLVas, LvWPay, LvWoPay, CntLVDesc, LVType, Reason, LperYr, DeptID, VerifyMode, IsApprovedLeave, PreparedBy, CheckedBy, ApprovedBy, isAppliedLeave_autoGenerated) 
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        
                        [
                            LeaveID,
                            dayjs(EntryDate || dayjs()).format("YYYY-MM-DD"),
                            EmployeeID,
                            EnrollNo,
                            LastName,
                            FirstName,
                            MI,
                            dayjs(LDFrom || dayjs()).format("YYYY-MM-DD"),
                            dayjs(LDTo || dayjs()).format("YYYY-MM-DD"),
                            dayjs(TimeIn || dayjs()).format("YYYY-MM-DD HH:mm:ss"),
                            dayjs(TimeOut || dayjs()).format("YYYY-MM-DD HH:mm:ss"),
                            CntLVas,
                            LvWPay,
                            LvWoPay,
                            CntLVDesc,
                            LVType,
                            Reason,
                            LperYr,
                            DeptID,
                            VerifyMode,
                            IsApprovedLeave,
                            PreparedBy,
                            CheckedBy,
                            ApprovedBy,
                            isAppliedLeave_autoGenerated
                        ],
                        
                        (err, result) => {
                            if (result) {
                                console.log('AddNewRecord: Record has successfully been saved!!!');
                            }

                            if (err) {
                                console.error('Error inserting record:', err);
                            }
                        }
                    );

            };

            // ================================================================================================================================================================ 
            // EDIT RECORD  
            // ================================================================================================================================================================
            // console.log('req.params.mode: ', req.params.mode)
            if (req.params.mode === "EditRecord") {
                
                    db.query( `UPDATE tblleave  
                            SET 
                            EmployeeNo = '${EnrollNo}', EmployeeID = '${EmployeeID}', FirstName = '${FirstName}', MI = '${MI}', LastName = '${LastName}',
                            
                            LDFrom = '${dayjs(LDFrom || dayjs()).format("YYYY-MM-DD")}',
                            LDTo = '${dayjs(LDTo || dayjs()).format("YYYY-MM-DD")}',
                            TimeIn = '${dayjs(TimeIn || dayjs()).format("YYYY-MM-DD HH:mm:ss")}', 
                            TimeOut = '${dayjs(TimeOut || dayjs()).format("YYYY-MM-DD HH:mm:ss")}', 
                            
                            CntLVas = '${CntLVas}', LvWPay = ${LvWPay}, LvWoPay = ${LvWoPay}, CntLVDesc = '${CntLVDesc}', LVType = '${LVType}', Reason = '${Reason}', LperYr = '${LperYr}',
                            DeptID = '${DeptID}', VerifyMode = '${VerifyMode}', IsApprovedLeave = ${IsApprovedLeave}, PreparedBy = '${PreparedBy}', CheckedBy = '${CheckedBy}', ApprovedBy = '${ApprovedBy}', isAppliedLeave_autoGenerated = '${isAppliedLeave_autoGenerated}'
                            WHERE LeaveID = ? `  

                            ,[LeaveID], (err, result) => {
                                    // res.send (result)
                                    if (result){
                                        console.log ('EditRecord: Record has successfuly been updated!!!')
                                    } 

                                    if (err) {
                                        console.log (err)
                                    }
                            }
                    );

                    
                    // Fetch credit balance
                    const selectQuery = `
                        SELECT 
                            LeaveID, 
                            EmployeeID, 
                            LVType, 
                            SUM(CntLVValue) AS LeaveTotalWPay 
                        FROM tblleavebreak 
                        WHERE UCASE(TRIM(LeaveID)) = UCASE(TRIM(?)) 
                        AND TRIM(Status) = '(WP)' 
                        GROUP BY LeaveID, EmployeeID, LVType;
                    `;

                    db.query(selectQuery, [LeaveID],  (err, results) => {

                        if (err) {
                            console.error("Error fetching leave breaks:", err);
                            return;
                        }

                        if (results.length > 0) {
                            const { EmployeeID, LVType, LeaveTotalWPay } = results[0];

                            const updateCreditQuery = `
                                UPDATE tblempleavecredits 
                                SET CreditBalance = LEAST(LeaveCredit, CreditBalance + ?) 
                                WHERE EmployeeID = ? AND TRIM(UCASE(LVType)) = TRIM(UCASE(?));
                            `;

                            db.query(updateCreditQuery, [LeaveTotalWPay, EmployeeID, LVType], (err, result) => {
                                if (err) {
                                    console.error("Error updating leave credit balance:", err);
                                } else {
                                    console.log("CreditBalance updated successfully.");
                                }
                            });
                        }
                        
                    });

                    
                    await deleteLeaveBreaks(LeaveID); // wait for deletion to finish

            }
   

       } catch(err) {
         console.log('Leave Data Entry (err): ', err)
       }        
   

            

        // Determine cntLVValue
        const cntLVValue = (CntLVas === "Whole Day") ? 1 : 0.5;

        // Determine Status based on LvWPay / LvWoPay
        const status = LvWPay ? `(WP)` : LvWoPay ? `(WoP)` : '(Pending)';

        // Prepare base values that stay the same for each insert
        const baseValues = [
                                LeaveID,
                                dayjs(EntryDate || dayjs()).format("YYYY-MM-DD"),
                                EmployeeID,
                                EnrollNo,
                                LVType,
                                Reason,
                                CntLVas,
                                LvWPay ? 1 : 0,
                                LvWoPay ? 1 : 0,
                                cntLVValue,
                                status,
                                dayjs(LDFrom || dayjs()).format("YYYY-MM-DD"),
                                dayjs(LDTo || dayjs()).format("YYYY-MM-DD"),
                        ];

        // Loop through each date from LDFrom to LDTo inclusive
        console.log ('baseValues', baseValues)
        // let currentDate = dayjs(startDate.clone()).startOf('day')  // dayjs(startDate.clone().format('YYYY-MM-DD'), 'YYYY-MM-DD')
        let currentDate = startDate.clone();

        // endDate = dayjs(endDate.clone()).startOf('day')   

        console.log('startDate: ', startDate)
        console.log('endDate: ', endDate)
        console.log('startDate ***:', startDate.format('YYYY-MM-DD'));
        console.log('endDate ***:', endDate.format('YYYY-MM-DD'));
        console.log('currentDate: ', currentDate)
        console.log('currentDate.format(YYYY-MM-DD): ', currentDate.format('YYYY-MM-DD'))

        // while (currentDate.isSame(endDate, 'day') || currentDate.isBefore(endDate, 'day')) {
        while (currentDate.isSameOrBefore(endDate, 'day')) {

             const dLeave = currentDate.format('YYYY-MM-DD');

             const sql = `
                            INSERT INTO tblleavebreak (
                                LeaveID, EntryDate, EmployeeID, EmployeeNo, 
                                DLeave, LVType, Reason, cntLVas, LvWPay, LvWoPay, 
                                cntLVValue, Status, Active, DateFrom, DateTo
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?, ?);
                         `;

             // Insert current date into the correct position in values array
             const values = [...baseValues];
             values.splice(4, 0, dLeave); // Insert DLeave at position 4
        
             console.log('dLeave: ', dLeave)
             console.log('values: ', values)

             await insertLeaveBreak(sql, values, req.params.mode); 
            
             currentDate = currentDate.add(1, 'day') // .startOf('day');

        }


})


const dbUtils_old = {
    
    query: (sql, params = []) => {
        return new Promise((resolve, reject) => {
        db.query(sql, params, (err, results) => {
            if (err) return reject(err);
            resolve(results);
        });
        });
    },

    insert: (sql, params = []) => {
        return dbUtils.query(sql, params);
    },

    update: (sql, params = []) => {
        return dbUtils.query(sql, params);
    },

    delete: (sql, params = []) => {
        return dbUtils.query(sql, params);
    },

    // Optional: fetch one row
    fetchOne: (sql, params = []) => {
        return dbUtils.query(sql, params).then(results => results[0] || null);
    }

};

const dbUtils_olds = {

    query: async (sql, params = []) => {
        const [results] = await db.query(sql, params);
       // console.log('dbUtils::results', results)
        return results;
    },

    insert: async (sql, params = []) => dbUtils.query(sql, params),
    update: async (sql, params = []) => dbUtils.query(sql, params),
    delete: async (sql, params = []) => dbUtils.query(sql, params),
    fetchOne: async (sql, params = []) => {
        const rows = await dbUtils.query(sql, params);
        return rows[0] || null;
    },

    /**
     * Execute multiple operations in a single transaction
     * @param {Function} callback - async function with (conn) => { ... }
     */
    withTransaction: async (callback) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();
            const result = await callback(conn); // e.g., await conn.query(...)
            await conn.commit();
            return result;
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }   

};

const dbUtils = {

    query: async (sql, params = []) => {
            try {
                const [results] = await db.query(sql, params);
                return results;
            } catch (err) {
                console.error('❌ dbUtils.query error:', err);
                throw err;
            }
    },

    insert: async (sql, params = []) => dbUtils.query(sql, params),

    update: async (sql, params = []) => dbUtils.query(sql, params),

    delete: async (sql, params = []) => dbUtils.query(sql, params),

    fetchOne: async (sql, params = []) => {
        const rows = await dbUtils.query(sql, params);
        return rows[0] || null;
    },

    /**
     * Execute multiple operations in a single transaction.
     * @param {Function} callback - async function that receives a `conn` and performs transactional queries.
     */
    withTransaction: async (callback) => {
        
        const conn = await db.getConnection();
        
        try {
            
            await conn.beginTransaction();

            const result = await callback(conn); // your transactional logic

            await conn.commit();
            return result;

        } catch (err) {
            
            await conn.rollback();
            console.error('❌ Transaction rolled back due to error:', err);
            throw err;

        } finally {
            conn.release();
        }
    }

};



app.post ('/api-eportal/leaves--OLD/:mode/:id', async (req, res) => {
    
     
    // console.log(req.params.status)
     // let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     // let LeaveID = req.params.id;
     const { LeaveID, EntryDate, LDFrom, LDTo, TimeIn, TimeOut, EmployeeID, EnrollNo, LastName, FirstName, MI, 
             LVType, Reason, CntLVas, LvWPay, LvWoPay, CntLVDesc, LperYr, DeptID,VerifyMode,IsApprovedLeave,PreparedBy,CheckedBy,ApprovedBy,isAppliedLeave_autoGenerated } = req.body;

    // Convert string dates to dayjs objects
    // const startDate = dayjs(LDFrom).startOf('day');
    // const endDate = dayjs(LDTo).startOf('day');
    // let startDate = dayjs(LDFrom).local(); // parsed as local date without time zone shift
    // let endDate = dayjs(LDTo).local(); // parsed as local date without time zone shift
    
    // const startDate = dayjs.utc(LDFrom).local().format('YYYY-MM-DD').startOf('day');;
    // const endDate = dayjs.utc(LDTo).local().format('YYYY-MM-DD').startOf('day');
   
    const startDate = dayjs.utc(LDFrom).local().startOf('day');
    const endDate = dayjs.utc(LDTo).local().startOf('day');

    
    console.log('LDFrom', LDFrom)
    console.log('LDTo', LDTo)
    console.log('startDate', startDate)
    console.log('endDate', endDate)

    if (!startDate.isValid() || !endDate.isValid()) {
        console.log('Invalid date format')
        return res.status(400).send("Invalid date format");
    }


    try{
            console.log ('*** req.body ***:', req.body)
            console.log (`LeaveID : ${LeaveID}, tmpData.Reason: ${Reason}`)

            // ================================================================================================================================================================
            // ADDNEW RECORD  
            // ================================================================================================================================================================
            if (req.params.mode === "AddNewRecord") {
                    
                    try {
                            const insertQuery = `
                                                INSERT INTO tblleave (
                                                    LeaveID, EntryDate, EmployeeID, EmployeeNo, LastName, FirstName, MI,
                                                    LDFrom, LDTo, TimeIn, TimeOut, CntLVas, LvWPay, LvWoPay, CntLVDesc, 
                                                    LVType, Reason, LperYr, DeptID, VerifyMode, IsApprovedLeave,
                                                    PreparedBy, CheckedBy, ApprovedBy, isAppliedLeave_autoGenerated
                                                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                            `;

                            const values = [
                                                LeaveID,
                                                dayjs(EntryDate || dayjs()).format("YYYY-MM-DD"),
                                                EmployeeID,
                                                EnrollNo,
                                                LastName,
                                                FirstName,
                                                MI,
                                                dayjs(LDFrom || dayjs()).format("YYYY-MM-DD"),
                                                dayjs(LDTo || dayjs()).format("YYYY-MM-DD"),
                                                dayjs(TimeIn || dayjs()).format("YYYY-MM-DD HH:mm:ss"),
                                                dayjs(TimeOut || dayjs()).format("YYYY-MM-DD HH:mm:ss"),
                                                CntLVas,
                                                LvWPay,
                                                LvWoPay,
                                                CntLVDesc,
                                                LVType,
                                                Reason,
                                                LperYr,
                                                DeptID,
                                                VerifyMode,
                                                IsApprovedLeave,
                                                PreparedBy,
                                                CheckedBy,
                                                ApprovedBy,
                                                isAppliedLeave_autoGenerated
                            ];

                            
                            await dbUtils.insert(insertQuery, values)

                            console.log('AddNewRecord: Record has successfully been saved!!!');


                        } catch (error) {
                            console.error('Error inserting record:', error);
                        }

            }

            // ================================================================================================================================================================ 
            // EDIT RECORD  
            // ================================================================================================================================================================
            // console.log('req.params.mode: ', req.params.mode)
            if (req.params.mode === "EditRecord") {
                    
                    try {
                        
                        // 1. Update main leave record
                        
                        const updateLeaveSQL = `
                                    UPDATE tblleave  
                                    SET 
                                        EmployeeNo = ?, EmployeeID = ?, FirstName = ?, MI = ?, LastName = ?,
                                        LDFrom = ?, LDTo = ?, TimeIn = ?, TimeOut = ?,
                                        CntLVas = ?, LvWPay = ?, LvWoPay = ?, CntLVDesc = ?, LVType = ?, Reason = ?, 
                                        LperYr = ?, DeptID = ?, VerifyMode = ?, IsApprovedLeave = ?, 
                                        PreparedBy = ?, CheckedBy = ?, ApprovedBy = ?, isAppliedLeave_autoGenerated = ?
                                    WHERE LeaveID = ?
                                `;

                        const updateLeaveParams = [
                                        EnrollNo, EmployeeID, FirstName, MI, LastName,
                                        dayjs(LDFrom || dayjs()).format("YYYY-MM-DD"),
                                        dayjs(LDTo || dayjs()).format("YYYY-MM-DD"),
                                        dayjs(TimeIn || dayjs()).format("YYYY-MM-DD HH:mm:ss"),
                                        dayjs(TimeOut || dayjs()).format("YYYY-MM-DD HH:mm:ss"),
                                        CntLVas, LvWPay, LvWoPay, CntLVDesc, LVType, Reason,
                                        LperYr, DeptID, VerifyMode, IsApprovedLeave,
                                        PreparedBy, CheckedBy, ApprovedBy, isAppliedLeave_autoGenerated,
                                        LeaveID
                        ];

                        await dbUtils.update(updateLeaveSQL, updateLeaveParams);
                        console.log("✅ EditRecord: Record has successfully been updated!");

                        
                        // 2. Fetch updated leave break summary
                        
                        const selectQuery 
                               = `
                                    SELECT 
                                        LeaveID, 
                                        EmployeeID, 
                                        LVType, 
                                        SUM(CntLVValue) AS LeaveTotalWPay 
                                    FROM tblleavebreak 
                                    WHERE UCASE(TRIM(LeaveID)) = UCASE(TRIM(?)) 
                                    AND TRIM(Status) = '(WP)' 
                                    GROUP BY LeaveID, EmployeeID, LVType;
                                `;

                        const results = await dbUtils.query(selectQuery, [LeaveID]);

                        
                        // 3. Update credit balance if record exists
                        
                        if (results.length > 0) {
                            const { EmployeeID, LVType, LeaveTotalWPay } = results[0];

                            const updateCreditQuery 
                                  = `
                                        UPDATE tblempleavecredits 
                                        SET CreditBalance = LEAST(LeaveCredit, CreditBalance + ?) 
                                        WHERE EmployeeID = ? AND TRIM(UCASE(LVType)) = TRIM(UCASE(?));
                                    `;

                            await dbUtils.update(updateCreditQuery, [LeaveTotalWPay, EmployeeID, LVType]);
                            console.log("✅ CreditBalance updated successfully.");
                        }

                        
                        // 4. Delete leave breaks after updating credits
                        
                        const sqlDelLeaveBreak 
                              = `
                                    DELETE FROM tblleavebreak 
                                    WHERE UCASE(TRIM(LeaveID)) = UCASE(TRIM(?));
                                `;

                        await dbUtils.delete(sqlDelLeaveBreak, [LeaveID])    // await deleteLeaveBreaks(LeaveID);
                        console.log("✅ Leave breaks deleted successfully.");


                    } catch (err) {
                        console.error("❌ EditRecord Error:", err);
                    }

            }    
    

                

            // Determine cntLVValue
            const cntLVValue = (CntLVas === "Whole Day") ? 1 : 0.5;

            // Determine Status based on LvWPay / LvWoPay
            const status = LvWPay ? `(WP)` : LvWoPay ? `(WoP)` : '(Pending)';

            // Prepare base values that stay the same for each insert
            const baseValues = [
                                    LeaveID,
                                    dayjs(EntryDate || dayjs()).format("YYYY-MM-DD"),
                                    EmployeeID,
                                    EnrollNo,
                                    LVType,
                                    Reason,
                                    CntLVas,
                                    LvWPay ? 1 : 0,
                                    LvWoPay ? 1 : 0,
                                    cntLVValue,
                                    status,
                                    dayjs(LDFrom || dayjs()).format("YYYY-MM-DD"),
                                    dayjs(LDTo || dayjs()).format("YYYY-MM-DD"),
                            ];

            // Loop through each date from LDFrom to LDTo inclusive
            console.log ('baseValues', baseValues)
            // let currentDate = dayjs(startDate.clone()).startOf('day')  // dayjs(startDate.clone().format('YYYY-MM-DD'), 'YYYY-MM-DD')
            let currentDate = startDate.clone();

            // endDate = dayjs(endDate.clone()).startOf('day')   

            console.log('startDate: ', startDate)
            console.log('endDate: ', endDate)
            console.log('startDate ***:', startDate.format('YYYY-MM-DD'));
            console.log('endDate ***:', endDate.format('YYYY-MM-DD'));
            console.log('currentDate: ', currentDate)
            console.log('currentDate.format(YYYY-MM-DD): ', currentDate.format('YYYY-MM-DD'))

            // while (currentDate.isSame(endDate, 'day') || currentDate.isBefore(endDate, 'day')) {
            while (currentDate.isSameOrBefore(endDate, 'day')) {

                const dLeave = currentDate.format('YYYY-MM-DD');

                const sql 
                      = `
                            INSERT INTO tblleavebreak (
                                LeaveID, EntryDate, EmployeeID, EmployeeNo, 
                                DLeave, LVType, Reason, cntLVas, LvWPay, LvWoPay, 
                                cntLVValue, Status, Active, DateFrom, DateTo
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?, ?);
                        `;

                // Insert current date into the correct position in values array
                const values = [...baseValues];
                values.splice(4, 0, dLeave); // Insert DLeave at position 4
            
                console.log('dLeave: ', dLeave)
                console.log('values: ', values)

                await dbUtils.insert(sql, values);  // insertLeaveBreak(sql, values, req.params.mode); 
                
                currentDate = currentDate.add(1, 'day') // .startOf('day');

            }


    
    } catch (err) {
           console.error("❌ EditRecord Error:", err);
    }   


})

app.post ('/api-eportal/leaves/:mode/:id', async (req, res) => {
    
     
    // console.log(req.params.status)
     // let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     // let LeaveID = req.params.id;
     const { LeaveID, EntryDate, LDFrom, LDTo, TimeIn, TimeOut, EmployeeID, EnrollNo, LastName, FirstName, MI, 
             LVType, Reason, CntLVas, LvWPay, LvWoPay, CntLVDesc, LperYr, DeptID,VerifyMode,IsApprovedLeave,PreparedBy,CheckedBy,ApprovedBy,isAppliedLeave_autoGenerated } = req.body;

    // Convert string dates to dayjs objects
    // const startDate = dayjs(LDFrom).startOf('day');
    // const endDate = dayjs(LDTo).startOf('day');
    // let startDate = dayjs(LDFrom).local(); // parsed as local date without time zone shift
    // let endDate = dayjs(LDTo).local(); // parsed as local date without time zone shift
    
    // const startDate = dayjs.utc(LDFrom).local().format('YYYY-MM-DD').startOf('day');;
    // const endDate = dayjs.utc(LDTo).local().format('YYYY-MM-DD').startOf('day');
   
    const startDate = dayjs.utc(LDFrom).local().startOf('day');
    const endDate = dayjs.utc(LDTo).local().startOf('day');

    
    console.log('LDFrom', LDFrom)
    console.log('LDTo', LDTo)
    console.log('startDate', startDate)
    console.log('endDate', endDate)

    if (!startDate.isValid() || !endDate.isValid()) {
        console.log('Invalid date format')
        return res.status(400).send("Invalid date format");
    }


    try {

        await dbUtils.withTransaction( async (conn) => {

            const entryDateFormatted = dayjs(EntryDate || dayjs()).format("YYYY-MM-DD");
            const LDFromFormatted = dayjs(LDFrom || dayjs()).format("YYYY-MM-DD");
            const LDToFormatted = dayjs(LDTo || dayjs()).format("YYYY-MM-DD");
            const timeInFormatted = dayjs(TimeIn || dayjs()).format("YYYY-MM-DD HH:mm:ss");
            const timeOutFormatted = dayjs(TimeOut || dayjs()).format("YYYY-MM-DD HH:mm:ss");

            
            if (req.params.mode === "AddNewRecord") {
                    const insertQuery = `
                        INSERT INTO tblleave (
                            LeaveID, EntryDate, EmployeeID, EmployeeNo, LastName, FirstName, MI,
                            LDFrom, LDTo, TimeIn, TimeOut, CntLVas, LvWPay, LvWoPay, CntLVDesc, 
                            LVType, Reason, LperYr, DeptID, VerifyMode, IsApprovedLeave,
                            PreparedBy, CheckedBy, ApprovedBy, isAppliedLeave_autoGenerated
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `;
                    const values = [
                        LeaveID, entryDateFormatted, EmployeeID, EnrollNo, LastName, FirstName, MI,
                        LDFromFormatted, LDToFormatted, timeInFormatted, timeOutFormatted,
                        CntLVas, LvWPay, LvWoPay, CntLVDesc, LVType, Reason, LperYr,
                        DeptID, VerifyMode, IsApprovedLeave, PreparedBy, CheckedBy, ApprovedBy,
                        isAppliedLeave_autoGenerated
                    ];
                    await conn.query(insertQuery, values);
            }

            
            if (req.params.mode === "EditRecord") {
                    const updateLeaveSQL = `
                        UPDATE tblleave
                        SET 
                            EmployeeNo = ?, EmployeeID = ?, FirstName = ?, MI = ?, LastName = ?,
                            LDFrom = ?, LDTo = ?, TimeIn = ?, TimeOut = ?,
                            CntLVas = ?, LvWPay = ?, LvWoPay = ?, CntLVDesc = ?, LVType = ?, Reason = ?, 
                            LperYr = ?, DeptID = ?, VerifyMode = ?, IsApprovedLeave = ?, 
                            PreparedBy = ?, CheckedBy = ?, ApprovedBy = ?, isAppliedLeave_autoGenerated = ?
                        WHERE LeaveID = ?
                    `;
                    const updateParams = [
                        EnrollNo, EmployeeID, FirstName, MI, LastName,
                        LDFromFormatted, LDToFormatted, timeInFormatted, timeOutFormatted,
                        CntLVas, LvWPay, LvWoPay, CntLVDesc, LVType, Reason,
                        LperYr, DeptID, VerifyMode, IsApprovedLeave,
                        PreparedBy, CheckedBy, ApprovedBy, isAppliedLeave_autoGenerated,
                        LeaveID
                    ];
                
                    await conn.query(updateLeaveSQL, updateParams);

                    const selectQuery = `
                            SELECT LeaveID, EmployeeID, LVType, SUM(CntLVValue) AS LeaveTotalWPay
                            FROM tblleavebreak 
                            WHERE UPPER(TRIM(LeaveID)) = UPPER(TRIM(?)) AND TRIM(Status) = '(WP)' 
                            GROUP BY LeaveID, EmployeeID, LVType;
                    `;

                    const [result] = await conn.query(selectQuery, [LeaveID]);

                    if (result.length > 0) {
                        const { EmployeeID, LVType, LeaveTotalWPay } = result[0];
                        const updateCreditQuery = `
                                UPDATE tblempleavecredits 
                                SET CreditBalance = LEAST(LeaveCredit, CreditBalance + ?)
                                WHERE EmployeeID = ? AND UPPER(TRIM(LVType)) = UPPER(TRIM(?))
                        `;
                        await conn.query(updateCreditQuery, [LeaveTotalWPay, EmployeeID, LVType]);
                    }

                    await conn.query(`DELETE FROM tblleavebreak WHERE UPPER(TRIM(LeaveID)) = UPPER(TRIM(?))`, [LeaveID]);
            }

            // Common: Insert tblleavebreak records (loop from LDFrom to LDTo)
            const cntLVValue = (CntLVas === "Whole Day") ? 1 : 0.5;
            const status = LvWPay ? `(WP)` : LvWoPay ? `(WoP)` : `(Pending)`;
            let currentDate = startDate.clone();

            while (currentDate.isSameOrBefore(endDate, 'day')) {
                const dLeave = currentDate.format("YYYY-MM-DD");
                const baseValues = [
                    LeaveID, entryDateFormatted, EmployeeID, EnrollNo,
                    dLeave, LVType, Reason, CntLVas, LvWPay ? 1 : 0, LvWoPay ? 1 : 0,
                    cntLVValue, status, LDFromFormatted, LDToFormatted
                ];

                const insertBreakQuery = `
                    INSERT INTO tblleavebreak (
                        LeaveID, EntryDate, EmployeeID, EmployeeNo,
                        DLeave, LVType, Reason, cntLVas, LvWPay, LvWoPay,
                        cntLVValue, Status, Active, DateFrom, DateTo
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?, ?);
                `;

                await conn.query(insertBreakQuery, baseValues);
                currentDate = currentDate.add(1, 'day');
            }
        });

        res.send({ message: "✅ Transaction completed successfully." });

    } catch (error) {
        console.error("❌ Transaction failed:", error);
        res.status(500).send("Internal Server Error - Transaction Failed");
    }   


})


//     function insertLeaveBreak(sql, values, mode) {

//         return new Promise((resolve, reject) => {
//             db.query(sql, values, (err, result) => {
//                 if (err) {
//                     console.error(`Error inserting leave break for ${values[4]}:`, err);
//                     reject(err);
//                 } else {
//                     console.log(`Inserted record via ${mode} for ${values[4]}`);
//                     resolve(result);
//                 }
//             });
//         });

//     }

//     function deleteLeaveBreaks(LeaveID) {

//         return new Promise((resolve, reject) => {
//             const sql = `
//                 DELETE FROM tblleavebreak 
//                 WHERE UCASE(TRIM(LeaveID)) = UCASE(TRIM(?));
//             `;
//             db.query(sql, [LeaveID], (err, result) => {
//                 if (err) {
//                     console.error("Error deleting leave breaks:", err);
//                     reject(err);
//                 } else {
//                     console.log("tblleavebreak records deleted successfully.");
//                     resolve(result);
//                 }
//             });
//         });

//    }














app.delete (`/api-eportal/leaves/delete-OLD`, (req, res) => {
     
    const leaveIDs = req.body;

    // Validate input
    if (!Array.isArray(leaveIDs) || leaveIDs.length === 0) {
        return res.status(400).send("Invalid or empty list of LeaveIDs");
    }

    // Build placeholders for SQL IN clause
    const placeholders = leaveIDs.map(() => '?').join(', ');
    
    const qryLeaves = `DELETE FROM tblleave WHERE LeaveID IN (${placeholders})`;
    const qryAnnualLeaves = `DELETE FROM tblannualleave WHERE LeaveID IN (${placeholders})`;
    const qryLeaveBreak = `
                            SELECT LeaveID, EmployeeID, SUM(CntLVValue) AS LeaveTotalWPay, LVType 
                            FROM tblleavebreak 
                            WHERE TRIM(UPPER(LeaveID)) IN (${placeholders}) 
                            AND TRIM(UPPER(Status)) = '(WP)'
                            GROUP BY LeaveID, EmployeeID, LVType`;

    const qryUpdateCredits = `
                            UPDATE tblempleavecredits 
                            SET CreditBalance = LEAST(CreditBalance + ?, LeaveCredit)
                            WHERE TRIM(UPPER(EmployeeID)) = TRIM(UPPER(?)) 
                            AND TRIM(UPPER(LVType)) = TRIM(UPPER(?))
                        `;

    const qryDeleteLeaveBreak = `DELETE FROM tblleavebreak WHERE TRIM(UPPER(LeaveID)) IN (${placeholders})`;

    // Step 1: Delete from tblleave
    db.query(qryLeaves, leaveIDs, (err, result) => {
        if (err) {
            console.error("Error deleting from tblleave:", err);
            return res.status(500).send("Failed to delete records from tblleave");
        }
        console.log(`Deleted ${result.affectedRows} record(s) from tblleave`);
    });

    // Step 2: Delete from tblannualleave
    db.query(qryAnnualLeaves, leaveIDs, (err, result) => {
        if (err) {
            console.error("Error deleting from tblannualleave:", err);
            return res.status(500).send("Failed to delete records from tblannualleave");
        }
        console.log(`Deleted ${result.affectedRows} record(s) from tblannualleave`);
    });

    // Step 3: Query leave break data for credit update
    db.query(qryLeaveBreak, leaveIDs, (err, results) => {
        if (err) {
            console.error("Error querying tblleavebreak:", err);
            return res.status(500).send("Failed to query leave break data");
        }

        if (results.length === 0) {
            console.log("No leave break records found to update credits.");
            return proceedToDeleteLeaveBreak();
        }

        // Update each employee's leave credit
        let completed = 0;
        results.forEach(row => {
            const params = [
                    row.LeaveTotalWPay,      // Used once in LEAST(CreditBalance + ?, LeaveCredit)
                    row.EmployeeID,
                    row.LVType              // LVType
                ];

            db.query(qryUpdateCredits, params, (err, result) => {
                if (err) {
                    console.error("Error updating credit balance:", err);
                } else {
                    console.log(`Updated CreditBalance for EmployeeID: ${row.EmployeeID}, Type: ${row.Type}`);
                }

                completed++;
                if (completed === results.length) {
                    proceedToDeleteLeaveBreak();
                }
            });
        });
    });

    // Step 4: Delete from tblleavebreak
    function proceedToDeleteLeaveBreak() {
        db.query(qryDeleteLeaveBreak, leaveIDs, (err, result) => {
            if (err) {
                console.error("Error deleting from tblleavebreak:", err);
                return res.status(500).send("Failed to delete records from tblleavebreak");
            }
            console.log(`Deleted ${result.affectedRows} record(s) from tblleavebreak`);

            // Final response
            res.send({ message: "Records deleted successfully" });
        });
    }


});
 

app.delete('/api-eportal/leaves/delete-old2', async (req, res) => {

    const leaveIDs = req.body;

    if (!Array.isArray(leaveIDs) || leaveIDs.length === 0) {
        return res.status(400).json({ message: "Invalid or empty list of LeaveIDs" });
    }

    const placeholders = leaveIDs.map(() => '?').join(', ');

    const qryLeaves = `DELETE FROM tblleave WHERE LeaveID IN (${placeholders})`;
    const qryAnnualLeaves = `DELETE FROM tblannualleave WHERE LeaveID IN (${placeholders})`;
    const qryLeaveBreak = `
        SELECT LeaveID, EmployeeID, SUM(CntLVValue) AS LeaveTotalWPay, LVType 
        FROM tblleavebreak 
        WHERE TRIM(UPPER(LeaveID)) IN (${placeholders}) 
        AND TRIM(UPPER(Status)) = '(WP)'
        GROUP BY LeaveID, EmployeeID, LVType
    `;
    const qryUpdateCredits = `
        UPDATE tblempleavecredits 
        SET CreditBalance = LEAST(CreditBalance + ?, LeaveCredit)
        WHERE TRIM(UPPER(EmployeeID)) = TRIM(UPPER(?)) 
        AND TRIM(UPPER(LVType)) = TRIM(UPPER(?))
    `;
    const qryDeleteLeaveBreak = `DELETE FROM tblleavebreak WHERE TRIM(UPPER(LeaveID)) IN (${placeholders})`;

    const conn = await db.getConnection();

    try {
    
        await conn.beginTransaction();

        // 1. Delete from tblleave
        const [delLeave] = await conn.query(qryLeaves, leaveIDs);
        console.log(`✅ Deleted ${delLeave.affectedRows} from tblleave`);

        // 2. Delete from tblannualleave
        const [delAnnual] = await conn.query(qryAnnualLeaves, leaveIDs);
        console.log(`✅ Deleted ${delAnnual.affectedRows} from tblannualleave`);

        // 3. Fetch leave break for credits
        const [leaveBreaks] = await conn.query(qryLeaveBreak, leaveIDs);

        for (const row of leaveBreaks) {
            const updateParams = [row.LeaveTotalWPay, row.EmployeeID, row.LVType];
            const [updateCredits] = await conn.query(qryUpdateCredits, updateParams);
            console.log(`✅ Updated credits for ${row.EmployeeID}, ${row.LVType}`);
        }

        // 4. Delete from tblleavebreak
        const [delLeaveBreak] = await conn.query(qryDeleteLeaveBreak, leaveIDs);
        console.log(`✅ Deleted ${delLeaveBreak.affectedRows} from tblleavebreak`);

        await conn.commit();

        res.status(200).json({ message: 'Records deleted successfully' });

    
    } catch (err) {
    
        await conn.rollback();
        console.error('❌ Error during deletion process:', err);
        res.status(500).json({ message: 'Failed to delete leave records', error: err.message });
    
    } finally {
        conn.release();
    }

});


app.delete('/api-eportal/leaves/delete', async (req, res) => {
    const leaveIDs = req.body;

    if (!Array.isArray(leaveIDs) || leaveIDs.length === 0) {
        return res.status(400).json({ message: "Invalid or empty list of LeaveIDs" });
    }

    const placeholders = leaveIDs.map(() => '?').join(', ');

    const qryLeaves = `DELETE FROM tblleave WHERE LeaveID IN (${placeholders})`;
    const qryAnnualLeaves = `DELETE FROM tblannualleave WHERE LeaveID IN (${placeholders})`;
    const qryLeaveBreak = `
        SELECT LeaveID, EmployeeID, SUM(CntLVValue) AS LeaveTotalWPay, LVType 
        FROM tblleavebreak 
        WHERE TRIM(UPPER(LeaveID)) IN (${placeholders}) 
        AND TRIM(UPPER(Status)) = '(WP)'
        GROUP BY LeaveID, EmployeeID, LVType
    `;
    const qryUpdateCredits = `
        UPDATE tblempleavecredits 
        SET CreditBalance = LEAST(CreditBalance + ?, LeaveCredit)
        WHERE TRIM(UPPER(EmployeeID)) = TRIM(UPPER(?)) 
        AND TRIM(UPPER(LVType)) = TRIM(UPPER(?))
    `;
    const qryDeleteLeaveBreak = `DELETE FROM tblleavebreak WHERE TRIM(UPPER(LeaveID)) IN (${placeholders})`;

    const conn = await db.getConnection();

    try {
        await conn.beginTransaction();

        // 1. Delete from tblleave
        const [delLeave] = await conn.query(qryLeaves, leaveIDs);
        console.log(`✅ Deleted ${delLeave.affectedRows} from tblleave`);

        // 2. Delete from tblannualleave
        const [delAnnual] = await conn.query(qryAnnualLeaves, leaveIDs);
        console.log(`✅ Deleted ${delAnnual.affectedRows} from tblannualleave`);

        // 3. Fetch leave break for credits
        const [leaveBreaks] = await conn.query(qryLeaveBreak, leaveIDs);

        for (const row of leaveBreaks) {
            const updateParams = [row.LeaveTotalWPay, row.EmployeeID, row.LVType];
            const [updateCredits] = await conn.query(qryUpdateCredits, updateParams);
            console.log(`✅ Updated credits for ${row.EmployeeID}, ${row.LVType}`);
        }

        // 4. Delete from tblleavebreak
        const [delLeaveBreak] = await conn.query(qryDeleteLeaveBreak, leaveIDs);
        console.log(`✅ Deleted ${delLeaveBreak.affectedRows} from tblleavebreak`);

        await conn.commit();

        res.status(200).json({ message: 'Records deleted successfully' });

    } catch (err) {
        await conn.rollback();
        console.error('❌ Error during deletion process:', err);
        res.status(500).json({ message: 'Failed to delete leave records', error: err.message });
    } finally {
        conn.release();
    }

});





app.get ('/api-eportal/leave-credit-balances', (req, res) => {
    
    // const StoredProc = "CALL pvt_leavecreditbalances (?, ?, ?)";
   // db.query(StoredProc, [req.body.email, req.body.phone, req.body.password]
  
   // [ Very important notes ! ]
   // I've noticed that this call returns an array of aray,instead of an array of objects.
   // and because of this, we extract the first index of array to return the array of objects for listing purposes!

    const StoredProc = "CALL pvt_leavecreditbalances";  
   
    db.query(StoredProc
            , (err, result) => {
                      res.send (result[0])
    
                     // console.log (result)


                      if (err) {
                          console.log (err)
                      }

    })   

});


//==================================================================================================================================
// WARNINGS, SUSPENSIONS, MEMOS AND OTHER NOTICES
//==================================================================================================================================

app.get ('/api-eportal/warnings', (req, res) => {
    
    db.query(" SELECT RecID,tblemployees.EmployeeID, CONCAT(LastName , ', ' , FirstName , ' ' , Left(MiddleName,1) , '.') as EmployeeName,LDFrom As `Date From` ,LDTo As `Date To`,tbltypeofwarning_and_suspension.WS_Name as WSName,tbltypeofwarning_and_suspension.WSTypeID , Remarks,Department " +
             " FROM (tblemployees LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) INNER JOIN (tblwarnings_and_suspensions INNER JOIN tbltypeofwarning_and_suspension ON tblwarnings_and_suspensions.WSTypeID=tbltypeofwarning_and_suspension.WSTypeID) ON tblemployees.EmployeeID=tblwarnings_and_suspensions.EmployeeID " +     
             " ORDER BY tblemployees.EmployeeID ASC;"
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});

app.get('/api-eportal/memos/applied', (req, res) => {
    
    const EmployeeID = req.query.EmployeeID || '';
    const {firstDate: DFrom, lastDate: DTo} = req.query.DateRange; // Assuming you want to filter by date range

    db.query (` SELECT DISTINCT RecID, EntryDate, tblemployees.EmployeeID, tblemployees.LastName, tblemployees.FirstName, tblemployees.MiddleName, LDFrom, LDTo, tblwarnings_and_suspensions.Remarks, tbltypeofwarning_and_suspension.WS_Name as WSName, tbltypeofwarning_and_suspension.WSTypeID
                FROM tblemployees INNER JOIN (tbltypeofwarning_and_suspension INNER JOIN tblwarnings_and_suspensions ON tbltypeofwarning_and_suspension.WSTypeID = tblwarnings_and_suspensions.WSTypeID) ON tblemployees.EmployeeID = tblwarnings_and_suspensions.EmployeeID
                WHERE tblemployees.EmployeeID = ? AND LDFrom >= ? AND LDTo <= ?
                ORDER BY tblemployees.LastName ASC, tblemployees.FirstName ASC, tblemployees.MiddleName ASC, tblemployees.EmployeeID ASC, LDFrom DESC, LDTo DESC, tblwarnings_and_suspensions.Remarks, tbltypeofwarning_and_suspension.WS_Name, tbltypeofwarning_and_suspension.WSTypeID, RecID, EntryDate;`
              ,[EmployeeID, DFrom, DTo], (err, result) => {
                    
                     res.send (result)
                    
                    if (err) {
                        console.log (err)
                    }
            })
 
 })



//==================================================================================================================================
 // ITINERARY
 //==================================================================================================================================



app.get ('/api-eportal/itinerary', (req, res) => {
    
    db.query(" SELECT RecID,tblemployees.EmployeeID, CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName, 1) , '.') as EmployeeName, LDFrom, LDTo, Route, Distance,TravelTime,Accomodation,ModeofTransportation, IType, Remarks,Department " +
             " FROM (tblemployees LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) INNER JOIN (tblitinerary INNER JOIN TblTypeOfItinerary ON tblitinerary.ITypeID=TblTypeOfItinerary.ITypeID) ON tblemployees.EmployeeID=tblitinerary.EmployeeID " +     
             " ORDER BY tblemployees.EmployeeID ASC;"
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


// app.get ('/api-eportal/eemr', (req, res) => {
    
//     db.query(" SELECT IsUsedEEMR, EEMR_ID, EEMRMonthly, EEMRDaily, EEMRMonthly_totalDays, EEMRDailly_totalDays " +
//              " FROM tbleemrdole " +     
//              " ORDER BY EEMR_ID Asc;"
//             , (err, result) => {
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });
app.get('/api-eportal/eemr', async (req, res) => {
    const sql = `
        SELECT 
            IsUsedEEMR, 
            EEMR_ID, 
            EEMRMonthly, 
            EEMRDaily, 
            EEMRMonthly_totalDays, 
            EEMRDailly_totalDays 
        FROM tbleemrdole 
        ORDER BY EEMR_ID ASC;
    `;

    try {
        
        const rows = await dbUtils.query(sql);
        res.status(200).json(rows);

    } catch (err) {
        console.error('❌ Error fetching EEMR data:', err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
});






// ***************************************************************************************************************************************************************************************************************
// TMS PAGES /  MODULES  
// ***************************************************************************************************************************************************************************************************************



//==================================================================================================================================
// TIMECARDS
//==================================================================================================================================
app.get ('/api-eportal/timecards', (req, res) => {
    
    const EmployeeID = req.query.EmployeeID;
    
    // console.log (`/api-eportal/timecards EmployeeID: ${EmployeeID}`)
    // console.log (`/api-eportal/timecards EmployeeID: ${JSON.stringify(req.query)}`)

    db.query(` SELECT TRID, EmployeeID,EnrollNo, LastName AS EmployeeName, DATE_FORMAT(LogDate,'%m/%d/%Y') As LogDate, DATE_FORMAT(LogTime,'%m/%d/%Y %h:%i %p') As LogTime ,InOutMode,VerifyMode,Department,tbltransactions.Notes,UserName 
               FROM (tblemployees LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) INNER JOIN tbltransactions ON tblemployees.EmployeeNo=tbltransactions.EnrollNo  
               WHERE EmployeeID = ?
               ORDER BY EmployeeID, EnrollNo, CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName, 1) , '.'), DATE_FORMAT(LogDate,'%m/%d/%Y'), DATE_FORMAT(LogTime,'%m/%d/%Y %h:%i %p'), InOutMode, VerifyMode, Department, tbltransactions.Notes, UserName;`
            ,[EmployeeID] , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


// app.get ('/api-eportal/timecards/:dataentry/:trid', (req, res) => {
    
//     // let TRID = req.params.trid.substring(5, req.params.trid.length-1) ;
//     let TRID = req.params.trid ;

//     console.log (`/api-eportal/timecards/dataentry/:trid ${TRID}`)  

//     db.query(` SELECT tbltransactions.TRID, EmployeeID, EnrollNo, CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName, 1) , '.') As Fullname, DATE_FORMAT(LogDate,'%m/%d/%Y') As LogDate, DATE_FORMAT(LogTime,'%m/%d/%Y %h:%i %p') As LogTime ,InOutMode,VerifyMode, tbltransactions.Notes,UserName 
//                FROM (tblemployees INNER JOIN tbltransactions ON tblemployees.EmployeeNo=tbltransactions.EnrollNo)      
//                WHERE TRID = ? 
//                ORDER BY EmployeeID, EnrollNo, CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName, 1) , '.'), DATE_FORMAT(LogDate,'%m/%d/%Y'), DATE_FORMAT(LogTime,'%m/%d/%Y %h:%i %p'), InOutMode, VerifyMode, tbltransactions.Notes, UserName;`
//               ,[TRID], (err, result) => {
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });

app.get('/api-eportal/timecards/dataentry/:trid', (req, res) => {
    let TRID = req.params.trid;

    console.log(`/api-eportal/timecards/dataentry/:trid ${TRID}`);

    db.query(
        `SELECT tbltransactions.TRID, EmployeeID, EnrollNo, 
                CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName, 1), '.') AS Fullname, 
                DATE_FORMAT(LogDate,'%m/%d/%Y') AS LogDate, 
                DATE_FORMAT(LogTime,'%m/%d/%Y %h:%i %p') AS LogTime,
                InOutMode, VerifyMode, tbltransactions.Notes, UserName, tblemployees.DeptID, Department 
         FROM (tblemployees LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID)
         INNER JOIN tbltransactions ON tblemployees.EmployeeNo = tbltransactions.EnrollNo 
         WHERE TRID = ? 
         ORDER BY EmployeeID, EnrollNo, Fullname, LogDate, LogTime, InOutMode, VerifyMode, tbltransactions.Notes, UserName;`,
        [TRID],
        (err, result) => {
            if (err) {
                console.error("Database query error:", err);
                return res.status(500).json({ message: "Internal Server Error", error: err });
            }

            if (result.length === 0) {
                return res.status(404).json({ message: "No records found for TRID", trid: TRID });
            }

            res.json(result);
        }
    );
});


app.get ('/api-eportal/timecards/newid', (req, res) => {
    
    let newID = req.query.newid;
    
    db.query( `SELECT IF( ISNULL( MAX( CAST( RIGHT(DeptID, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(DeptID, 4) AS UNSIGNED)),  0) + 1  AS NewID 
               FROM tbldepartments 
               WHERE LEFT(DeptID, 2) = '${newID}' 
               ORDER BY DeptID ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/timecards/data-entry/data', (req, res) => {

    // console.log (`/api/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID = req.query.id;
  
    // console.log (` server: tmpID: ${tmpID}`)

    db.query( `SELECT *
               FROM 
               tbltransactions
                
               WHERE TRID = '${tmpID}'
               ORDER BY TRID ASC;`

            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.post ('/api-eportal/timecards/:mode/:id', (req, res) => {
    
     // console.log(req.params.status)
     let tmpID = req.params.id;  // .substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body   
     
     
     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === "AddNewRecord") {
        console.log('tmpData.LogTime', tmpData.LogTime) 
        
         db.query( `INSERT INTO tbltransactions
                    (EnrollNo, LogDate, LogTime, VerifyMode, Notes) 
                    VALUES('${tmpData.EnrollNo}','${dayjs(tmpData.LogDate).format("YYYY-MM-DD")}', '${dayjs(tmpData.LogTime).format("YYYY-MM-DD HH:mm:ss")}', 'Ins', '${tmpData.Notes}')
                   `  
                   , (err, result) => {
                       // res.send (result)
                       if (result){
                          console.log ('AddNewRecord: Record has successfuly been saved!!!')
                       } 
 
                       if (err) {
                           console.log (err)
                       }
 
         });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === "EditRecord") {
        
        db.query( ` UPDATE tbltransactions  
                    SET 
                    LogDate = '${dayjs(tmpData.LogDate).format("YYYY-MM-DD")}', LogTime = '${dayjs(tmpData.LogTime).format("YYYY-MM-DD HH:mm:ss")}', VerifyMode='Edit', Notes = '${tmpData.Notes}'
                    WHERE TRID = ? `
                  ,[tmpID], (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('EditRecord: Record has successfuly been updated!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// DELETE RECORD  ================================================================================================================================================================
// app.delete (`/api-eportal/timecards/delete`, (req, res) => {
     
//     const list = req.body
//     // console.log (req.headers)
//     // console.log (`list ${list}`)
//     // console.log (list)
    
//     let ctr = 0; 
//     let WQry = "";
//     const ls = list.map ( (id, idx) => {
//         ctr += 1;
//         WQry += `TRID = '${id}' ${ctr<list.length? 'OR': ''} `;
//     }) ;
    
     
//     // console.log(`WQry ${WQry}`)

//     // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
//     db.query( `DELETE FROM tbltransactions
//                WHERE ${WQry} `  

//                    , (err, result) => {
//                       // res.send (result)
//                       if (result){
//                         console.log ('Delete/tbltransactions: The record has been successfully deleted.')
//                       } 

//                       if (err) {
//                           console.log (err)
//                       }

//         });
        
  
// });
app.delete('/api-eportal/timecards/delete', async (req, res) => {
    const list = req.body;

    if (!Array.isArray(list) || list.length === 0) {
        return res.status(400).json({ message: 'Invalid or empty list of IDs' });
    }

    try {
        const placeholders = list.map(() => '?').join(', ');
        const sql = `DELETE FROM tbltransactions WHERE TRID IN (${placeholders})`;

        const result = await dbUtils.delete(sql, list);

        console.log(`✅ Deleted ${result.affectedRows} record(s) from tbltransactions`);
        res.status(200).json({ message: 'Records successfully deleted', affectedRows: result.affectedRows });

    } catch (err) {
        console.error('❌ Error deleting timecard transactions:', err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
});




//==================================================================================================================================
// TIME ATTENDANCE
//==================================================================================================================================


app.get ('/api-eportal/time-attendance', (req, res) => {
    
    // db.query(" SELECT tblemployees.EmployeeID, CONCAT(LastName , ', ' , FirstName,  ' ' ,  LEFT(MiddleName, 1) , '.') AS `Employee Name`,DateFrom,DateTo, Days_Work,Days_Absent,DeclaredDay,LeaveWP,LeaveWOP,VacationLeave,SickLeave,LH_D,SH_D,Days_Off,`Day_Off LH`,`Day_Off SH`,LH_D_Paid,LH_D_UnPaid,SH_D_Paid, LHRD_Paid,LHRD_UnPaid,SHRD_Paid,SHRD_UnPaid,DD_UnPaid,TotalDays,cntDaysWork,HRSWork,Lates,Undertime,RegHrsWork,RegOTHrs,RegNDiffHrs,RegOTNDiffHrs,RestDayHrs,RestDayOT,RestDayNDiffHrs,RestDayNDiffHrsOT,LegHolHrs,LegHolHrsOT,LegHolNDiffHrs,LegHolNDiffHrsOT,SpcHolHrs,SpcHolHrsOT,SpcHolNDiffHrs,SpcHolNDiffHrsOT,LegHolRestHrs,LegHolRestHrsOT,LegHolRestNDiffHrs,LegHolRestNDiffHrsOT,SpcHolRestHrs,SpcHolRestHrsOT,SpcHolRestNDiffHrs,SpcHolRestNDiffHrsOT,DoubleHolHrs,DoubleHolHrsOT,DoubleHolNDiffHrs,DoubleHolNDiffHrsOT,DoubleHolRestHrs,DoubleHolRestHrsOT,DoubleHolRestNDiffHrs,DoubleHolRestNDiffHrsOT,  " +
    //          " LateFrequency,UTFrequency,LHrs,LMins,UHrs,UMins,LUHrs,LUMins,setLU, tbltimeattendance_new.isSalaryAdjusted,IsUsedAmount,Processed,IsFixed, tbltimeattendance_new.Notes " +
    //          " FROM ((tblemployees INNER JOIN tblemployeemisc ON tblemployees.EmployeeID=tblemployeemisc.EmployeeID) LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) INNER JOIN tbltimeattendance_new ON tblemployees.EmployeeID LIKE tbltimeattendance_new.EmployeeID " +     
    //          " ORDER BY tblemployees.EmployeeID ASC,tbltimeattendance_new.DateFrom DESC,tbltimeattendance_new.DateTo DESC;"


    db.query(" SELECT trID, tblemployees.EmployeeID, CONCAT(LastName , ', ' , FirstName,  ' ' ,  LEFT(MiddleName, 1) , '.') AS Fullname,DateFrom,DateTo, Days_Work as DaysWork, Days_Absent,DeclaredDay,LeaveWP,LeaveWOP,VacationLeave,SickLeave,LH_D,SH_D,Days_Off,`Day_Off LH` as Day_OffLH,`Day_Off SH` as Day_OffSH, TotalDays,cntDaysWork,HRSWork,Lates,Undertime,RegHrsWork,RegOTHrs,RegNDiffHrs,RegOTNDiffHrs,RestDayHrs,RestDayOT,RestDayNDiffHrs,RestDayNDiffHrsOT,LegHolHrs,LegHolHrsOT,LegHolNDiffHrs,LegHolNDiffHrsOT,SpcHolHrs,SpcHolHrsOT,SpcHolNDiffHrs,SpcHolNDiffHrsOT,LegHolRestHrs,LegHolRestHrsOT,LegHolRestNDiffHrs,LegHolRestNDiffHrsOT,SpcHolRestHrs,SpcHolRestHrsOT,SpcHolRestNDiffHrs,SpcHolRestNDiffHrsOT,DoubleHolHrs,DoubleHolHrsOT,DoubleHolNDiffHrs,DoubleHolNDiffHrsOT,DoubleHolRestHrs,DoubleHolRestHrsOT,DoubleHolRestNDiffHrs,DoubleHolRestNDiffHrsOT,  " +
             " LateFrequency,UTFrequency,LHrs,LMins,UHrs,UMins,LUHrs,LUMins,setLU, tbltimeattendance_new.isSalaryAdjusted,IsUsedAmount,Processed,IsFixed, tbltimeattendance_new.Notes " +
             " FROM ((tblemployees INNER JOIN tblemployeemisc ON tblemployees.EmployeeID=tblemployeemisc.EmployeeID) LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) INNER JOIN tbltimeattendance_new ON tblemployees.EmployeeID LIKE tbltimeattendance_new.EmployeeID " +     
             " ORDER BY tblemployees.EmployeeID ASC,tbltimeattendance_new.DateFrom DESC,tbltimeattendance_new.DateTo DESC;"
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


// app.get ('/api-eportal/shifts', (req, res) => {
    
//     db.query(" SELECT ShiftID, ShiftEnabled, IF(ShiftName IS NOT NULL, CONCAT('Shift ', ShiftID, ' - ', ShiftName) , CONCAT('Shift ', ShiftID)) As Shiftname,  SStartMon, SStopMon,SStartTue, SStopTue, SStartWed, SStopWed, SStartThu, SStopThu,SStartFri, SStopFri,SStartSat, SStopSat,SStartSun, SStopSun " +
//              " FROM tblshifts " +     
//              " ORDER BY CAST( shiftID AS UNSIGNED) ASC;"
//             , (err, result) => {
//                       res.send (result)
    
//                       if (err) {
//                           console.log (err)
//                       }

//     })   

// });
app.get('/api-eportal/shifts', async (req, res) => {
    const sql = `
        SELECT 
            ShiftID,
            ShiftEnabled,
            IF(ShiftName IS NOT NULL, 
               CONCAT('Shift ', ShiftID, ' - ', ShiftName), 
               CONCAT('Shift ', ShiftID)) AS Shiftname,
            SStartMon, SStopMon,
            SStartTue, SStopTue,
            SStartWed, SStopWed,
            SStartThu, SStopThu,
            SStartFri, SStopFri,
            SStartSat, SStopSat,
            SStartSun, SStopSun
        FROM tblshifts
        ORDER BY CAST(ShiftID AS UNSIGNED) ASC;
    `;

    try {
        const rows = await dbUtils.query(sql);
        res.status(200).json(rows);
    } catch (err) {
        console.error('❌ Error fetching shifts:', err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
});



//==================================================================================================================================
// CHANGE-SHIFTS
//==================================================================================================================================

app.get ('/api-eportal/change-shifts', (req, res) => {
    
    db.query(` SELECT tblchangesshift.ShiftCode as ShiftCode,  Cdate as DateFrom, CdateTo as DateTo, TIME_FORMAT(ShiftStart,'%h:%i: %p') As ShiftStart, TIME_FORMAT(ShiftStop,'%h:%i: %p') As ShiftStop, TIME_FORMAT(ShiftBreakS,'%h:%i: %p') As ShiftBreakS, TIME_FORMAT(ShiftBreakE,'%h:%i: %p') As ShiftBreakE, if(LunchEnable=1,'Yes','No') As LunchEnable, if(RequiredMinAllowedBeforeNextShifttoStartEnabled=1,'Yes','No') As RequiredMinAllowedBeforeNextShifttoStartEnabled, RequiredMinAllowedBeforeNextShifttoStart, IF(ShiftReference=TRUE,'ShiftReference','ManualEntry') As Source, ShiftID 
               FROM (tblemployees INNER JOIN tblchangesshift ON tblemployees.EmployeeID=tblchangesshift.EmployeeID)      
               ORDER BY Cdate DESC, CdateTo DESC;`
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});



app.get ('/api-eportal/change-shifts/newid', (req, res) => {
    
    let newID = req.query.newid;
    
    db.query( `SELECT IF( ISNULL( MAX( CAST( RIGHT(ShiftCode, 4) AS UNSIGNED) ) ) = FALSE,  MAX( CAST( RIGHT(ShiftCode, 4) AS UNSIGNED)),  0) + 1  AS NewID 
               FROM tblchangesshift
               WHERE LEFT(ShiftCode, 2) = '${newID}' 
               ORDER BY ShiftCode ASC;`

            , (err, result) => {
                      // res.send (result)
                      // console.log(`result.data 100 : ${JSON.stringify(result)}`)
                      
                      // console.log (`newID: ${areacode}-${zeroPad(result.data.NewID, 4)}`)

                      // res.send ({newID: `${areacode}-${result.data}`})
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/change-shifts/data-entry/data', (req, res) => {

    // console.log (`/api-eportal/employees/dataentry/:id ${req.params.id}`);
   // console.log (`/api-eportal/employees/dataentry/:id ${req.body}`)
   // const EmployeeID = req.body.EmployeeID;
   
   //  let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     let tmpID = req.query.id;
  
    // console.log (` server: tmpID: ${tmpID}`)

    db.query( `SELECT tblchangesshift.ShiftCode as ShiftCode,Cdate as DateFrom, CdateTo as DateTo, TIME_FORMAT(ShiftStart,'%h:%i: %p') As ShiftStart, TIME_FORMAT(ShiftStop,'%h:%i: %p') As ShiftStop, TIME_FORMAT(ShiftBreakS,'%h:%i: %p') As ShiftBreakS, TIME_FORMAT(ShiftBreakE,'%h:%i: %p') As ShiftBreakE, if(LunchEnable=1,'Yes','No') As LunchEnable, if(RequiredMinAllowedBeforeNextShifttoStartEnabled=1,'Yes','No') As RequiredMinAllowedBeforeNextShifttoStartEnabled, RequiredMinAllowedBeforeNextShifttoStart, IF(ShiftReference=TRUE,'ShiftReference','ManualEntry') As Source, ShiftID
               FROM tblchangesshift  
               WHERE ShiftCode = '${tmpID}'
               ORDER BY ShiftCode ASC;`

            , (err, result) => {
                    res.send (result)

                    if (err) {
                        console.log (err)
                    }

        })   

        // WHERE ee.EmployeeID = '${tmpID}'  
         

});


app.post ('/api-eportal/change-shifts/:mode/:id', (req, res) => {
    
     // console.log(req.params.status)
     let tmpID = req.params.id.substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body
     
     
     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === ":mode='AddNewRecord'") {
         
         db.query( ` INSERT INTO tblchangesshift
                     (ShiftCode, ShiftID, EmployeeNo, EmployeeID, Cdate,CdateTo,ShiftStart,ShiftStop,ShiftBreakS,ShiftBreakE,ShiftBreakAMStart,ShiftBreakAMStop,ShiftBreakPMStart,ShiftBreakPMStop,LunchEnable,AMBrkEnabled,PMBrkEnabled,ShiftReference,ManualEntry,RequiredMinAllowedBeforeNextShifttoStartEnabled,RequiredMinAllowedBeforeNextShifttoStart) 
                     VALUES( 
                            '${tmpData.ShiftCode}', '${tmpData.ShiftID}', '${tmpData.EmployeeNo}', '${tmpData.EmployeeID}', '${tmpData.Cdate}', '${tmpData.CdateTo}', '${tmpData.ShiftStart}', '${tmpData.ShiftStop}', '${tmpData.ShiftBreakS}', '${tmpData.ShiftBreakE}', '${tmpData.ShiftBreakAMStart}', '${tmpData.ShiftBreakAMStop}', '${tmpData.ShiftBreakPMStart}', '${tmpData.ShiftBreakPMStop}', ${tmpData.LunchEnable}, ${tmpData.AMBrkEnabled}, ${tmpData.PMBrkEnabled}, ${tmpData.ShiftReference}, 
                             ${tmpData.ManualEntry}, ${tmpData.RequiredMinAllowedBeforeNextShifttoStartEnabled}, ${tmpData.RequiredMinAllowedBeforeNextShifttoStart}
                          );`
                     ,(err, result) => {
                       // res.send (result)
                       if (result){
                          console.log ('AddNewRecord: Record has successfuly been saved!!!')
                       } 
 
                       if (err) {
                           console.log (err)
                       }
 
         });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === ":mode='EditRecord'") {
        
        db.query( `UPDATE tblchangesshift  
                   SET 
                   ShiftCode = '${tmpData.ShiftCode}', ShiftID='${tmpData.ShiftID}', EmployeeNo='${tmpData.EmployeeNo}', EmployeeID='${tmpData.EmployeeID}', Cdate='${tmpData.Cdate}', CdateTo='${tmpData.CdateTo}', ShiftStart='${tmpData.ShiftStart}', ShiftStop='${tmpData.ShiftStop}', ShiftBreakS='${tmpData.ShiftBreakS}', ShiftBreakE='${tmpData.ShiftBreakE}', ShiftBreakAMStart='${tmpData.ShiftBreakAMStart}', ShiftBreakAMStop='${tmpData.ShiftBreakAMStop}', ShiftBreakPMStart='${tmpData.ShiftBreakPMStart}', ShiftBreakPMStop='${tmpData.ShiftBreakPMStop}', LunchEnable=${tmpData.LunchEnable}, AMBrkEnabled=${tmpData.AMBrkEnabled}, PMBrkEnabled=${tmpData.PMBrkEnabled}, ShiftReference=${tmpData.ShiftReference}, 
                   ManualEntry=${tmpData.ManualEntry}, RequiredMinAllowedBeforeNextShifttoStartEnabled=${tmpData.RequiredMinAllowedBeforeNextShifttoStartEnabled}, RequiredMinAllowedBeforeNextShifttoStart=${tmpData.RequiredMinAllowedBeforeNextShifttoStart}
                            
                   WHERE ShiftCode = '${tmpID}' `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('EditRecord: Record has successfuly been updated!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/change-shifts/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `ShiftCode = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblchangesshift
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('Delete/tblshifts: The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});



//==================================================================================================================================
// CHANGE-RESTDAYS
//==================================================================================================================================

app.get ('/api-eportal/change-restdays', (req, res) => {
    
    db.query(" SELECT TRID, tblemployees.EmployeeID, CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName,1) , '.') As EmployeeName, DayOff, Department " +
             " FROM ((tblemployees LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) INNER JOIN tblchangedayoff ON tblemployees.EmployeeID=tblchangedayoff.EmployeeID) " +     
             " WHERE DayOff IS NOT NULL " +
             " ORDER BY DayOff DESC, LastName ASC;"
            , (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.get ('/api-eportal/change-restdays/details', (req, res) => {
    
    const qry = " SELECT TRID, tblemployees.EmployeeID, CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName,1) , '.') As EmployeeName, DayOff, Department " +
                " FROM ((tblemployees LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID) INNER JOIN tblchangedayoff ON tblemployees.EmployeeID=tblchangedayoff.EmployeeID) " +     
                " WHERE DayOff IS NOT NULL And tblemployees.EmployeeID = ? " +
                " ORDER BY DayOff DESC, LastName ASC;" ;

    const EmployeeID = req.query.EmployeeID;
    
    db.query( qry , [EmployeeID],  (err, result) => {
            
            res.send (result)

            if (err) {
                console.log (err)
            }

    })   

});


app.get ('/api-eportal/change-restdays/default', (req, res) => {
    
    const qry = " SELECT tblemployees.EmployeeID, CONCAT(LastName , ', ' , FirstName , ' ' , LEFT(MiddleName,1) , '.') As EmployeeName, RestMon, RestTue, RestWed, RestThu, RestFri, RestSat, RestSun " +
                " FROM tblemployees LEFT JOIN tbldepartment ON tblemployees.DeptID=tbldepartment.DeptID " +     
                " WHERE tblemployees.EmployeeID = ? " +
                " ORDER BY tblemployees.EmployeeID ASC;" ;

    const {EmployeeID} = req.query.Profile;
    
    db.query( qry , [EmployeeID],  (err, result) => {
            
            res.send (result)

            if (err) {
                console.log (err)
            }

    })   

});


app.post ('/api-eportal/change-restdays/:mode/:id', (req, res) => {
    
    // console.log(req.params.status)
    let {mode, id} = req.params
    let Details = req.body;
    

    console.log('req.body', req.body)
    console.log (`/api-eportal/change-restdays/:mode/:id: ${mode}`)

    if (mode === "AddNewRecord") {
        // VALUES('${tmpData.DeptID}','${tmpData.Department}', '${tmpData.Description}', '${tmpData.Notes}', '${tmpData.CompanyID}')
        
        Details.forEach((item) => {
            console.log(`Processing: ${item}`);
        
            // Check if record already exists
            db.query(
                `SELECT COUNT(*) AS count FROM tblchangedayoff WHERE EmployeeID = ? AND Day = ?`,
                [id, item],
                (err, result) => {
                    if (err) {
                        console.error("Database query failed:", err);
                        return;
                    }
        
                    const recordExists = result[0].count > 0;
        
                    if (recordExists) {
                        console.log(`Skipping insert: EmployeeID ${id} with Date ${item} already exists.`);
                    } else {
                        // Insert only if record does NOT exist
                        db.query(
                            `INSERT INTO tblchangedayoff (EmployeeID, Day, DayOff) VALUES (?, ?, ?)`,
                            [id, item, item],
                            (err, result) => {
                                if (err) {
                                    console.error("Database query failed:", err);
                                } else if (result.affectedRows > 0) {
                                    console.log("AddNewRecord: Record has successfully been saved!");
                                } else {
                                    console.log("No records were inserted.");
                                }
                            }
                        );
                    }
                }
            );
        });

    };


})


app.delete (`/api-eportal/change-restdays/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    console.log (`list ${list}`)
    // console.log (list)
    
  
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `TRID = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tblchangedayoff
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('Delete/tblchangedayoff: The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});


//==================================================================================================================================
// OT AUTHORIZATIONS
//==================================================================================================================================

app.get ('/api-eportal/ot-authorizations/:type', (req, res) => {
    
   let type = req.params.type;
   let EmployeeID = req.query.EmployeeID;
   let {firstDate: DFrom, lastDate: DTo} = req.query.DateRange || {};

   let qry = '';

   if (type === 'std') {
      
         qry =  " SELECT tblotrequest.OTcode, DATE_FORMAT(OTDate, '%m/%d/%Y') as DateFrom, DATE_FORMAT(OTDateT, '%m/%d/%y') as DateTo, IF(AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(Tfrom,'%h:%i %p') ) as TimeBegin, IF(AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(TTO,'%h:%i %p')) as TimeEnd, IF( UCASE(TRIM(`Type`))='OTSTANDARD',TotalOTHrsMax_Standard,TotalOTHrsMax_Advanced) As OTHrsMax,  if(`BRK-Timeset`=TRUE,'Yes','No') as isBRKTimeSet, IF(`BRK-Timeset`=TRUE,`BRKTIMEF`,'') AS BrkTimeFrom , IF(`BRK-Timeset`=TRUE,`BRKTIMET`,'') as BrkTimeTo, if(`BRK-TotalMinset`=TRUE,'Yes','No') AS  isBRKTotalMinset, if(`BRK-TotalMinset`=TRUE,`BRK-TotalMins`,'') AS BRKTotalMins, OTInterval, isOTStraight, Reason,IF(IsApprovedOT=1,'Yes','No') As IsApprovedOT, Type " +
                " FROM tblotrequest " +
                " WHERE Type = 'OTStandard' AND EmployeeID = ? AND OTDate >= ? AND OTDateT <= ? " +
                " ORDER BY OTDate ASC,OTDateT ASC,Tfrom ASC,TTO ASC; "
    }
    else {
        
        qry = " SELECT tblotrequest.OTcode, DATE_FORMAT(OTDate, '%m/%d/%Y') as DateFrom, DATE_FORMAT(OTDateT, '%m/%d/%y') as DateTo, IF(AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(Tfrom,'%h:%i %p') ) as TimeBegin, IF(AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(TTO,'%h:%i %p')) as TimeEnd, IF( UCASE(TRIM(`Type`))='OTSTANDARD',TotalOTHrsMax_Standard,TotalOTHrsMax_Advanced) As OTHrsMax,  if(`BRK-Timeset`=TRUE,'Yes','No') as isBRKTimeSet, IF(`BRK-Timeset`=TRUE,`BRKTIMEF`,'') AS BrkTimeFrom , IF(`BRK-Timeset`=TRUE,`BRKTIMET`,'') as BrkTimeTo, if(`BRK-TotalMinset`=TRUE,'Yes','No') AS  isBRKTotalMinset, if(`BRK-TotalMinset`=TRUE,`BRK-TotalMins`,'') AS BRKTotalMins, OTInterval, isOTStraight, Reason,IF(IsApprovedOT=1,'Yes','No') As IsApprovedOT, Type  " +
              " FROM tblotrequest " +
              " WHERE Type <> 'OTStandard' AND EmployeeID = ? AND OTDate >= ? AND OTDateT <= ? " +
              " ORDER BY OTDate ASC,OTDateT ASC,Tfrom ASC,TTO ASC ;"
    } 
    
    db.query(qry,[EmployeeID, DFrom, DTo], (err, result) => {
                      res.send (result)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});


app.post ('/api-eportal/ot-authorizations/:mode/:id', (req, res) => {
    
     // console.log(req.params.status)
     let tmpID = req.params.id;  // .substring(5, req.params.id.length-1) ;
     
     let tmpData = req.body   
     
     
     // ADDNEW RECORD  ================================================================================================================================================================
     if (req.params.mode === "AddNewRecord") {
         console.log('/api-eportal/ot-authorizations/:mode/:id', tmpData) 
        
         db.query(`
                    INSERT INTO tblotrequest
                        (OTcode, OTDate, OTDateT, TFROM, TTO, \`BRK-Timeset\`, \`BRK-TotalMins\`,
                        TotalOTHrsMax_Standard, TotalOTHrsMax_Advanced, OTInterval, Reason, Type,
                        RequiredMinAllowedBeforeNextShifttoStartEnabled, RequiredMinAllowedBeforeNextShifttoStart,
                        EarlyOTComp, StartEarlyOT_Before_mins, EarlyOTMinIN, StartOT_After_mins,
                        OTMaxOut, IsApprovedOT, IsSaveAsLogTimeRecord, OTPreparedBy, OTCheckedBy, OTApprovedBy)
                    VALUES (
                        '${tmpData.tmpID}',
                        '${dayjs(tmpData.OTDate).format("YYYY-MM-DD")}',
                        '${dayjs(tmpData.OTDateT).format("YYYY-MM-DD")}',
                        '${dayjs(tmpData.TFROM).format("YYYY-MM-DD HH:mm:ss")}',
                        '${dayjs(tmpData.TTO).format("YYYY-MM-DD HH:mm:ss")}',
                         ${tmpData.BRKTimeset},
                         ${tmpData.BRKTotalMins}',
                         ${tmpData.TotalOTHrsMax_Standard},
                         ${tmpData.TotalOTHrsMax_Advanced},
                         ${tmpData.OTInterval},
                        '${tmpData.Reason}',
                        '${tmpData.Type}',
                         ${tmpData.RequiredMinAllowedBeforeNextShifttoStartEnabled},
                         ${tmpData.RequiredMinAllowedBeforeNextShifttoStart},
                         ${tmpData.EarlyOTComp},
                         ${tmpData.StartEarlyOT_Before_mins},
                        '${dayjs(tmpData.EarlyOTMinIN).format("YYYY-MM-DD HH:mm:ss")}',
                         ${tmpData.StartOT_After_mins},
                         ${dayjs(tmpData.OTMaxOut).format("YYYY-MM-DD HH:mm:ss")},
                         ${tmpData.IsApprovedOT},
                         ${tmpData.IsSaveAsLogTimeRecord},
                        '${tmpData.OTPreparedBy}',
                        '${tmpData.OTCheckedBy}',
                        '${tmpData.OTApprovedBy}'
                    );
                    `, (err, result) => {
                    if (result) {
                        console.log('AddNewRecord: Record has successfully been saved!!!');
                    }
                    if (err) {
                        console.log(err);
                    }
                    });  
    };


    // EDIT RECORD  ================================================================================================================================================================
    if (req.params.mode === "EditRecord") {
        
        db.query( ` UPDATE tblotrequest  
                    SET 
                    LogDate = '${dayjs(tmpData.LogDate).format("YYYY-MM-DD")}', LogTime = '${dayjs(tmpData.LogTime).format("YYYY-MM-DD HH:mm:ss")}', VerifyMode='Edit', Notes = '${tmpData.Notes}'
                    WHERE TRID = ? `
                  ,[tmpID], (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('EditRecord: Record has successfuly been updated!!!')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });   
    }

});


// DELETE RECORD  ================================================================================================================================================================
app.delete (`/api-eportal/timecards/delete`, (req, res) => {
     
    const list = req.body
    // console.log (req.headers)
    // console.log (`list ${list}`)
    // console.log (list)
    
    let ctr = 0; 
    let WQry = "";
    const ls = list.map ( (id, idx) => {
        ctr += 1;
        WQry += `TRID = '${id}' ${ctr<list.length? 'OR': ''} `;
    }) ;
    
     
    // console.log(`WQry ${WQry}`)

    // tblemployees, tblEmployeeMisc, tblattendancerates, tblattendancerates, tblephotos
    db.query( `DELETE FROM tbltransactions
               WHERE ${WQry} `  

                   , (err, result) => {
                      // res.send (result)
                      if (result){
                        console.log ('Delete/tbltransactions: The record has been successfully deleted.')
                      } 

                      if (err) {
                          console.log (err)
                      }

        });
        
  
});


app.get ('/api-eportal/ot-authorizations/byProfileAndDates', (req, res) => {
    
    let EmployeeID = req.query.EmployeeID;
    let {firstDate: DFrom, lastDate: DTo} = req.query.DateRange || {};

    let qry = '';

    qry =  " SELECT DISTINCT tblotrequest.OTcode, DATE_FORMAT(tblotrequest.OTDate, '%m/%d/%Y') as DateFrom, DATE_FORMAT(tblotrequest.OTDateT, '%m/%d/%y') as DateTo, IF(tblotrequest.AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(tblotrequest.Tfrom,'%h:%i %p') ) as TimeBegin, IF(tblotrequest.AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(tblotrequest.TTO,'%h:%i %p')) as TimeEnd, IF( UCASE(TRIM(tblotrequest.`Type`))='OTSTANDARD', tblotrequest.TotalOTHrsMax_Standard, tblotrequest.TotalOTHrsMax_Advanced) As OTHrsMax,  if(tblotrequest.`BRK-Timeset`=TRUE,'Yes','No') as isBRKTimeSet, IF(tblotrequest.`BRK-Timeset`=TRUE,tblotrequest.`BRKTIMEF`,'') AS BrkTimeFrom , IF(tblotrequest.`BRK-Timeset`=TRUE,tblotrequest.`BRKTIMET`,'') as BrkTimeTo, if(tblotrequest.`BRK-TotalMinset`=TRUE,'Yes','No') AS  isBRKTotalMinset, if(tblotrequest.`BRK-TotalMinset`=TRUE,tblotrequest.`BRK-TotalMins`,'') AS BRKTotalMins, tblotrequest.OTInterval, tblotrequest.isOTStraight, tblotrequest.Reason,IF(tblotrequest.IsApprovedOT=1,'Yes','No') As IsApprovedOT, tblotrequest.Type " +
           " FROM tblotrequest INNER JOIN tblotrequestbatch ON tblotrequest.OTCode = tblotrequestbatch.OTCode " +
           " WHERE tblotrequestbatch.EmployeeID = ? AND tblotrequest.OTDate >= ? AND tblotrequest.OTDateT <= ? " +
           " ORDER BY DATE_FORMAT(tblotrequest.OTDate, '%m/%d/%Y') DESC, DATE_FORMAT(tblotrequest.OTDateT, '%m/%d/%y') DESC, IF(tblotrequest.AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(tblotrequest.Tfrom,'%h:%i %p') ), IF(tblotrequest.AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(tblotrequest.TTO,'%h:%i %p')), IF( UCASE(TRIM(tblotrequest.`Type`))='OTSTANDARD', tblotrequest.TotalOTHrsMax_Standard, tblotrequest.TotalOTHrsMax_Advanced),  if(tblotrequest.`BRK-Timeset`=TRUE,'Yes','No'), IF(tblotrequest.`BRK-Timeset`=TRUE,tblotrequest.`BRKTIMEF`,''), IF(tblotrequest.`BRK-Timeset`=TRUE,tblotrequest.`BRKTIMET`,''), if(tblotrequest.`BRK-TotalMinset`=TRUE,'Yes','No'), if(tblotrequest.`BRK-TotalMinset`=TRUE,tblotrequest.`BRK-TotalMins`,''), tblotrequest.OTInterval, tblotrequest.isOTStraight, tblotrequest.Reason,IF(tblotrequest.IsApprovedOT=1,'Yes','No'), tblotrequest.Type, tblotrequest.OTcode "
           
           // " ORDER BY tblotrequest.OTDate ASC, tblotrequest.OTDateT ASC, tblotrequest.Tfrom ASC, tblotrequest.TTO ASC, tblotrequest.OTcode, DATE_FORMAT(tblotrequest.OTDate, '%m/%d/%Y'), DATE_FORMAT(tblotrequest.OTDateT, '%m/%d/%y'), IF(tblotrequest.AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(tblotrequest.Tfrom,'%h:%i %p') ), IF(tblotrequest.AutoGen_OT_ManualAuthorization=1,'-Auto-', TIME_FORMAT(tblotrequest.TTO,'%h:%i %p')), IF( UCASE(TRIM(tblotrequest.`Type`))='OTSTANDARD', tblotrequest.TotalOTHrsMax_Standard, tblotrequest.TotalOTHrsMax_Advanced),  if(tblotrequest.`BRK-Timeset`=TRUE,'Yes','No'), IF(tblotrequest.`BRK-Timeset`=TRUE,tblotrequest.`BRKTIMEF`,'') , IF(tblotrequest.`BRK-Timeset`=TRUE,tblotrequest.`BRKTIMET`,''), if(tblotrequest.`BRK-TotalMinset`=TRUE,'Yes','No'), if(tblotrequest.`BRK-TotalMinset`=TRUE,tblotrequest.`BRK-TotalMins`,''), tblotrequest.OTInterval, tblotrequest.isOTStraight, tblotrequest.Reason, IF(tblotrequest.IsApprovedOT=1,'Yes','No'), tblotrequest.Type; "

    db.query(qry,[EmployeeID, DFrom, DTo], (err, result) => {
                      res.send (result)
                     // console.log(`result ***************************: ${JSON.stringify(result)}`)
    
                      if (err) {
                          console.log (err)
                      }

    })   

});

app.get('/api-eportal/ot-authorizations/otapplications/status-OLDS', (req, res) => {

    console.log('/api-eportal/ot-authorizations/otapplications/status', req.query);

    // Extract query parameters
    const { EmployeeID } = req.query;
    const { firstDate: DFrom, lastDate: DTo } = req.query.DateRange || {};

    

    if (!EmployeeID || !DFrom || !DTo) {
        return res.status(400).json({ error: 'Missing required query parameters.' });
    }
  
    const qry = `
        SELECT 
            COUNT(*) AS TotalOTRequests,
            SUM(CASE WHEN UCASE(TRIM(Type)) = 'OTSTANDARD' THEN 1 ELSE 0 END) AS TotalStandardOT,
            SUM(CASE WHEN UCASE(TRIM(Type)) = 'OTADVANCE' THEN 1 ELSE 0 END) AS TotalAdvanceOT,
            SUM(CASE WHEN IsApprovedOT = 1 THEN 1 ELSE 0 END) AS ApprovedOT,
            SUM(CASE WHEN IsApprovedOT = 0 OR IsApprovedOT IS NULL THEN 1 ELSE 0 END) AS PendingOT 
        FROM tblotrequestbatch 
        WHERE EmployeeID = ? AND OTDate >= ? AND OTDateT <= ?      
        ORDER BY OTDate ASC, OTDateT ASC, Tfrom ASC, TTO ASC
    `;

    db.query(qry, [EmployeeID, DFrom, DTo], (err, result) => {
        if (err) {
            console.error('❌ SQL Error:', err.message);
            return res.status(500).json({ error: 'Database error', details: err.message });
        }

        res.status(200).json(result[0]); // assuming you're returning a single row summary
    });

});

app.get('/api-eportal/ot-authorizations/otapplications/status', async (req, res) => {
    
    try {
        console.log('/api-eportal/ot-authorizations/otapplications/status', req.query);

        const { EmployeeID } = req.query;
        const { firstDate: DFrom, lastDate: DTo } = req.query.DateRange || {};

        // Validate required parameters
        if (!EmployeeID || !DFrom || !DTo) {
            return res.status(400).json({ error: 'Missing required query parameters (EmployeeID, DateRange).' });
        }

        const qry = `
            SELECT 
                COUNT(*) AS TotalOTRequests,
                SUM(CASE WHEN UPPER(TRIM(Type)) = 'OTSTANDARD' THEN 1 ELSE 0 END) AS TotalStandardOT,
                SUM(CASE WHEN UPPER(TRIM(Type)) = 'OTADVANCE' THEN 1 ELSE 0 END) AS TotalAdvanceOT,
                SUM(CASE WHEN IsApprovedOT = 1 THEN 1 ELSE 0 END) AS ApprovedOT,
                SUM(CASE WHEN IsApprovedOT = 0 OR IsApprovedOT IS NULL THEN 1 ELSE 0 END) AS PendingOT 
            FROM tblotrequestbatch 
            WHERE EmployeeID = ? AND OTDate >= ? AND OTDateT <= ?
        `;

        const rows = await dbUtils.query(qry, [EmployeeID, DFrom, DTo]);

        return res.status(200).json(
            Array.isArray(rows) && rows.length > 0
                ? rows
                : [{
                    TotalOTRequests: 0,
                    TotalStandardOT: 0,
                    TotalAdvanceOT: 0,
                    ApprovedOT: 0,
                    PendingOT: 0
                }]
        );

    } catch (err) {
        console.error('❌ Error in OT Status API:', err);
        res.status(500).json({ error: 'Internal server error', details: err.message });
    }

});
















// ********************************************************************************************************************
//   Very important notes !
//   Yes! That’s exactly how it should be. When using Socket.IO, 
//   you must attach Express to an HTTP server using server.listen(portNum, ...) instead of app.listen(...).
// ********************************************************************************************************************

// app.listen (portNum, (err, res) => {
//     if (err) {
//          console.log(`Error encountered from the server! ${err}`) ;
//     } else {
//           console.log(`Running on port ${portNum} ...`) ;
//           // console.log(`__dirname ${__dirname}`) 
//     }
// });

// ================================================================================================================================================================
// Node.js Schedulers
// ================================================================================================================================================================

/// Store active cron jobs
let activeCronJobs = {};

// Function to Convert Frequency & Time into a Cron Expression
const getCronExpression = (freq, time) => {
    switch (freq.toLowerCase()) {
        case "minutes": return `*/${time} * * * *`;
        case "hours": return `0 */${time} * * *`;
        case "days": return `0 0 */${time} * *`;
        case "weeks": return `0 0 * * ${time}`; // `time` should be 0-6 (Sunday-Saturday)
        case "months": return `0 0 1 */${time} *`;
        default: return null;
    }
};

let ctr = 1;

// Function to Fetch Cron Settings and Update Jobs
const updateCronJobs = () => {

    try {
        
        io.emit("autoSyncDbase", {
            message: `📩 autoSync Dbase now  Counter: ${ctr++}`,
            timestamp: new Date(),
         }); 

        console.log(`🔄 Fetching cron settings from database... Counter: ${ctr++}`);

        
        // io.emit("smsSyncUpdateDbase", {
        //     message: `📩 smsSyncUpdate Dbase now  Counter: ${ctr++}`,
        //     timestamp: new Date(),
        // });

        // db.query("SELECT * FROM tblsmssync WHERE IsSyncDbase = 1", (err, results) => {
        //     if (err) {
        //         console.error("❌ Error fetching cron settings:", err);
        //         return;
        //     }

        //     results.forEach((row) => {
        //         const { ID, SyncDbaseFreq, SyncDbaseTime } = row;
        //         const cronExpression = getCronExpression(SyncDbaseFreq, SyncDbaseTime);

        //         if (!cronExpression) {
        //             console.error(`⚠️ Invalid cron settings for ID ${ID}: ${SyncDbaseFreq} - ${SyncDbaseTime}`);
        //             return;
        //         }

        //         // Stop and remove old cron job if it exists
        //         if (activeCronJobs[ID]) {
        //             console.log(`🛑 Stopping existing cron job for ID ${ID}`);
        //             activeCronJobs[ID].stop();
        //             delete activeCronJobs[ID];
        //         }

        //         // Create a new cron job
        //         activeCronJobs[ID] = cron.schedule(cronExpression, () => {
        //             console.log(`⏳ Running Auto-Sync (ID: ${ID})`);

        //             // Insert a log entry for Auto-Sync
        //             const sql = `INSERT INTO tblautosyncsms_logs (message, sender, received_at) VALUES (?, 'cron', NOW())`;
        //             db.query(sql, [`Auto-Synced ${ctr} SMS`], (err, result) => {
        //                 if (err) {
        //                     console.error("❌ Error inserting SMS record:", err);
        //                 } else {
        //                     console.log("✅ SMS record saved:", result);
        //                 }
        //             });

        //             // Emit WebSocket event only when cron runs
        //             console.log("📢 Emitting WebSocket Event: smsSyncUpdateDbase", {
        //                 message: `📩 smsSyncUpdate Dbase now`,
        //                 timestamp: new Date(),
        //             });

        //             io.emit("smsSyncUpdateDbase", {
        //                 message: `📩 smsSyncUpdate Dbase now  Counter: ${ctr++}`,
        //                 timestamp: new Date(),
        //             });

        //             // setTimeout( ()=> {
        //             //             io.emit("smsSyncDbaseDone", {
        //             //                 message: `📩 smsSyncUpdate Dbase now  Counter: ${ctr++}`,
        //             //                 timestamp: new Date(),
        //             //              }) }, 6000);

                   

                    



        //         });

        //         console.log(`✅ Scheduled Auto-Sync ID ${ID} with pattern ${cronExpression}`);
        //     });
        // });
    } catch (err) {
        console.error('❌ Error in updateCronJobs function:', err);

    } finally {
        console.log("Finally, smsSyncDbaseDone fired from server");
    
        setTimeout(() => {
            (async () => {
                console.log("📡 Emitted smsSyncDbaseDone after 5 seconds");
                await io.emit("smsSyncDbaseDone", {
                    message: `📩 smsSyncUpdate Dbase now  Counter: ${ctr++}`,
                    timestamp: new Date(),
                });
            })();
        }, 5000);
        
    }
};

// Start cron jobs initially
// updateCronJobs();

// Check and update cron jobs every 1 minute
// cron.schedule("*/1 * * * *", updateCronJobs);


// API to Manually Trigger an Update
app.get("/update-cron-jobs", (req, res) => {
    updateCronJobs();
    res.send("Cron jobs updated from database.");
});


// Set a cookie
// app.post('/api-eportal/set-device', (req, res) => {
    
//     const deviceId = req.query.device_id || 'Godislove'; // Use a default value if not provided
    
//     console.log('📱 Setting Device ID:', deviceId);
//     // Set the cookie with options
//     // Note: If you are using HTTPS, set secure: true
//     res.cookie('device_id', deviceId, {
//         httpOnly: true,
//         secure: false, // true if using HTTPS
//         signed: true,  // set to false if you don't use signedCookies
//         sameSite: 'Lax',
//         // maxAge: 24 * 60 * 60 * 1000, // 1 day
//         maxAge: .5 * 60 * 60 * 1000, // .5 hrs
//     });

//     res.send('Cookie set');
// });

app.post('/api-eportal/set-device', (req, res) => {
    // 💡 CHANGE: Access data from the request body (req.body)
    const deviceId = req.body.device_id;
    
    // --- Add Input Validation ---
    if (!deviceId) {
        // Reject the request if the ID is missing
        return res.status(400).send({ message: 'Device ID is required in the request body.' });
    }
    
    console.log('📱 Setting Device ID:', deviceId);

    res.cookie('device_id', deviceId, {
        httpOnly: true,
        // 💡 CHANGE: Use a ternary operator to dynamically set 'secure' based on environment/HTTPS check
        secure: process.env.NODE_ENV === 'production' && req.protocol === 'https', 
        signed: true,
        sameSite: 'Lax',
        maxAge: 24 * 60 * 60 * 1000, // 30 minutes
    });

    // 💡 IMPROVEMENT: Send a more informative status
    res.status(200).send({ message: 'Device ID cookie set successfully.' });
});


// Read the cookie
app.get('/api-eportal/check-device', (req, res) => {
    const deviceId = req.signedCookies.device_id || req.cookies.device_id;
    console.log('🔍 Device ID:', deviceId);
    res.json({ deviceId });
});


// 📌 Get all session data
// app.get("/api-eportal/session", (req, res) => {

//     console.log(`[${new Date().toISOString()}] /session route hit`);

//     if (!req.session.user) {
//       return res.status(401).json({ error: "No active session" });
//     }

//     console.log(`{ session: req.session.user }`, req.session.user);
    
//     res.json({ session: req.session.user });

// });

// Server side: /api-eportal/session
app.get('/api-eportal/session', (req, res) => {

    console.log(`[${new Date().toISOString()}] /session route hit`);

    // 🔑 req.session is populated by the express-session middleware
    if (req.session && req.session.user) {
        // SUCCESS: Session found and valid
        return res.status(200).json({ session: req.session.user });
    } else {
        // FAILURE: No session cookie or session expired in Redis
        // This causes the 401 you are seeing
        return res.status(401).json({ message: 'Unauthorized' }); 
    }

});



// ********************************************************************************************************************
//   Very important notes !
//   Yes! That’s exactly how it should be. When using Socket.IO, 
//   you must attach Express to an HTTP server using server.listen(portNum, ...) instead of app.listen(...).
// ********************************************************************************************************************

// app.listen (portNum, (err, res) => {
//     if (err) {
//          console.log(`Error encountered from the server! ${err}`) ;
//     } else {
//           console.log(`Running on port ${portNum} ...`) ;
//           // console.log(`__dirname ${__dirname}`) 
//     }
// });


server.listen(portNum, () => {
    console.log(`Server running on http://localhost:${portNum}`);
});







  