// Lets async route handlers send errors to the central error handler (SR5)
export default fn => (req, res, next) => fn(req, res, next).catch(next);
