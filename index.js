const express = require('express');
const mongoose = require('mongoose');
const csrf = require('csurf');
const cookieParser = require('cookie-parser');
const expressSession = require('express-session');
var MemoryStore = require('memorystore')(expressSession);
const passport = require('passport');
const flash = require('connect-flash');
const { env } = require('./config/env');

const app = express();

if (env.nodeEnv === 'production') {
    app.set('trust proxy', 1);
}

app.set('view engine', 'ejs');
app.set('views', __dirname + '/views',);

app.use('/static', express.static(__dirname + '/static'));

app.use(express.urlencoded({ extended: true }));

app.locals.googleAuthEnabled = env.googleAuthEnabled;

const mongoURI = require('./config/monkoKEY');
mongoose.connect(encodeURI(mongoURI), { useNewUrlParser: true, useUnifiedTopology: true, useFindAndModify: false, useCreateIndex: true, },)
    .then(() => console.log("Connected !"))
    .catch((error) => {
        console.error('MongoDB connection failed', error);
        process.exit(1);
    });

app.use(cookieParser(env.sessionSecret));

app.use(expressSession({
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'lax',
        secure: env.nodeEnv === 'production',
    },
    store: new MemoryStore({
        checkPeriod: 24 * 60 * 60 * 1000,
    }),
}));

app.use(csrf());
app.use(passport.initialize());
app.use(passport.session());

app.use(flash());

app.use(function (req, res, next) {
    res.locals.success_messages = req.flash('success_messages');
    res.locals.error_messages = req.flash('error_messages');
    res.locals.error = req.flash('error');
    next();
});

app.use(require('./controller/routes.js'));

const port = env.port;

app.listen(port, () => console.log("Server Started At " + port));
