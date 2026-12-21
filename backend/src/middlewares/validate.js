const { failure } = require('../utils/apiResponse');

function validate(schema, property = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[property]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return failure(res, 'Validation failed', 400, errors);
    }
    req[property] = result.data;
    return next();
  };
}

module.exports = { validate };
