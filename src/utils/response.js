function success(res, message = 'Success', data = {}, statusCode = 200, meta = undefined) {
  const payload = { success: true, message, data };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
}

module.exports = { success };
