const Note = require("../models/Note");
const { findOwned } = require("./applicationController");

exports.list = async (req, res, next) => {
  try {
    const application = await findOwned(req.params.id, req.user._id);
    const notes = await Note.find({ application: application._id }).sort({ createdAt: -1 });
    res.json({ success: true, notes });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const application = await findOwned(req.params.id, req.user._id);
    const note = await Note.create({
      application: application._id,
      user: req.user._id,
      text: req.body.text,
    });
    res.status(201).json({ success: true, note });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    res.json({ success: true, message: "Note deleted" });
  } catch (err) {
    next(err);
  }
};