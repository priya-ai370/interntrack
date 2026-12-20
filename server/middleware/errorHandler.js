const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || "Server error";

  if (err.code === 11000) {
    status = 409;
    message = "Email already registered";
  }
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)[0].message;
  }
  if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  }
  if (status === 500) {
    console.error(err);
  }

  res.status(status).json({ success: false, message });
};

module.exports = errorHandler;