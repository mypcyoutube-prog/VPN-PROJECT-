function success(res, data = null, message = 'OK', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

function failure(res, message = 'Something went wrong', status = 500, errors) {
  const body = { success: false, message, data: null };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
}

module.exports = { success, failure };
