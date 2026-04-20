const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

function getRequiredEnv(name) {
    const value = process.env[name];

    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    return value;
}

function getOptionalEnv(name, fallback = '') {
    return process.env[name] || fallback;
}

const defaultPort = getOptionalEnv('PORT', '8000');
const appBaseUrl = getOptionalEnv('APP_BASE_URL', `http://localhost:${defaultPort}`).replace(/\/$/, '');

const env = {
    nodeEnv: getOptionalEnv('NODE_ENV', 'development'),
    port: Number(defaultPort),
    mongoURI: getRequiredEnv('MONGO_URI'),
    sessionSecret: getRequiredEnv('SESSION_SECRET'),
    appBaseUrl: appBaseUrl,
    googleClientId: getOptionalEnv('GOOGLE_CLIENT_ID'),
    googleClientSecret: getOptionalEnv('GOOGLE_CLIENT_SECRET'),
    googleCallbackUrl: getOptionalEnv('GOOGLE_CALLBACK_URL', `${appBaseUrl}/google/callback`),
    googleRedirectUri: getOptionalEnv('GOOGLE_OAUTH_REDIRECT_URI', 'https://developers.google.com/oauthplayground'),
    googleRefreshToken: getOptionalEnv('GOOGLE_REFRESH_TOKEN'),
    mailFrom: getOptionalEnv('MAIL_FROM'),
};

env.googleAuthEnabled = Boolean(env.googleClientId && env.googleClientSecret && env.googleCallbackUrl);
env.mailEnabled = Boolean(
    env.googleClientId &&
    env.googleClientSecret &&
    env.googleRefreshToken &&
    env.mailFrom
);

module.exports = {
    env,
    getRequiredEnv,
    getOptionalEnv,
};
