const Application = require("../models/Application");

const findOwned = async (id, userId) => {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) {
    const error = new Error("Application not found");
    error.status = 404;
    throw error;
  }
  return application;
};

module.exports = { findOwned };
