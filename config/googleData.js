const { env } = require('./env');

module.exports.clientId = env.googleClientId;
module.exports.clientSecret = env.googleClientSecret;
module.exports.callbackUrl = env.googleCallbackUrl;
