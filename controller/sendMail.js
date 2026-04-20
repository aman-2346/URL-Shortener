var nodemailer = require('nodemailer');
const { google } = require('googleapis');
const { env } = require('../config/env');

function buildUrl(pathname, token) {
  const url = new URL(pathname, env.appBaseUrl);
  url.searchParams.set('token', token);
  return url.toString();
}

async function createTransporter() {
  if (!env.mailEnabled) {
    throw new Error('Email sending is not configured. Set MAIL_FROM, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN.');
  }

  const oAuth2Client = new google.auth.OAuth2(
    env.googleClientId,
    env.googleClientSecret,
    env.googleRedirectUri
  );

  oAuth2Client.setCredentials({ refresh_token: env.googleRefreshToken });

  const accessToken = await oAuth2Client.getAccessToken();
  const normalizedAccessToken = typeof accessToken === 'string' ? accessToken : accessToken && accessToken.token;

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      type: 'OAuth2',
      user: env.mailFrom,
      clientId: env.googleClientId,
      clientSecret: env.googleClientSecret,
      refreshToken: env.googleRefreshToken,
      accessToken: normalizedAccessToken,
    },
  });
}

async function sendMail(options) {
  const transporter = await createTransporter();
  return transporter.sendMail({
    from: env.mailFrom,
    ...options,
  });
}

module.exports.sendResetEmail = async (email, token) => {
  const url = buildUrl('/user/reset-password', token);

  return sendMail({
    to: email,
    subject: 'RESET YOUR PASSWORD',
    text: `Click on this link to reset your password ${url}`,
    html: `<h3>Click on this link to reset your password: ${url}</h3>`,
  });
};

module.exports.sendVerifyEmail = async (email, token) => {
  const url = buildUrl('/user/verifyemail', token);

  return sendMail({
    to: email,
    subject: 'VERIFY YOUR EMAIL',
    text: `Click on this link to verify your email ${url}`,
    html: `<h3>Click on this link to verify your email: ${url}</h3>`,
  });
};
