var GoogleStrategy = require('passport-google-oauth20').Strategy;
const user = require('../model/user');
const { env } = require('../config/env');

module.exports = function (passport) {
    if (env.googleAuthEnabled) {
        passport.use(new GoogleStrategy({
            clientID: env.googleClientId,
            clientSecret: env.googleClientSecret,
            callbackURL: env.googleCallbackUrl,
        }, (accessToken, refreshToken, profile, done) => {
            console.log(profile.emails[0].value);

            // find if a user exist with this email or not
            user.findOne({ email: profile.emails[0].value }).then((data) => {
                if (data) {
                    // user exists
                    // update data
                    // I am skipping that part here, may Update Later
                    return done(null, data);
                } else {
                    // create a user
                    user({
                        email: profile.emails[0].value,
                        googleId: profile.id,
                        password: null,
                        provider: 'google',
                        isVerified: true,
                    }).save(function (err, data) {
                        return done(null, data);
                    });
                }
            });
        }
        ));
    }

    passport.serializeUser(function (user, done) {
        done(null, user.id);
    });

    passport.deserializeUser(function (id, done) {
        user.findById(id, function (err, user) {
            done(err, user);
        });
    });

}
