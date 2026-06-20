function wrap(title, body) {
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;line-height:1.6"><h2>${title}</h2>${body}<p style="color:#777">SOKON Team</p></body></html>`;
}

const templates = {
  verification: ({ name, url }) => ({
    subject: 'Verify your SOKON account',
    html: wrap('Verify your account', `<p>Hello ${name},</p><p>Please verify your account:</p><p><a href="${url}">Verify Email</a></p>`),
  }),
  passwordReset: ({ name, url }) => ({
    subject: 'Reset your SOKON password',
    html: wrap('Reset your password', `<p>Hello ${name},</p><p>Reset your password using this secure link:</p><p><a href="${url}">Reset Password</a></p>`),
  }),
  bookingUpdate: ({ title, body }) => ({ subject: title, html: wrap(title, `<p>${body}</p>`) }),
  announcement: ({ title, body }) => ({ subject: title, html: wrap(title, `<p>${body}</p>`) }),
};

module.exports = templates;
