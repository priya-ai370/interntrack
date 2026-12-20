const Application = require("../models/Application");
const Note = require("../models/Note");
const { STATUSES } = require("../models/Application");

const PAGE_SIZE = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const findOwned = async (id, userId) => {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) {
    const error = new Error("Application not found");
    error.status = 404;
    throw error;
  }
  return application;
};

exports.findOwned = findOwned;

exports.list = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const filter = { user: req.user._id };

    if (status) filter.status = status;
    if (search) {
      const pattern = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ company: pattern }, { role: pattern }];
    }

    const [items, total] = await Promise.all([
      Application.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE),
      Application.countDocuments(filter),
    ]);

    res.json({ success: true, items, total, page, pages: Math.ceil(total / PAGE_SIZE) });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { company, role, status, appliedDate, deadline, link, location } = req.body;
    const application = await Application.create({
      user: req.user._id,
      company,
      role,
      status,
      appliedDate,
      deadline,
      link,
      location,
      statusHistory: [{ status: status || "Applied" }],
    });
    res.status(201).json({ success: true, application });
  } catch (err) {
    next(err);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const application = await findOwned(req.params.id, req.user._id);
    res.json({ success: true, application });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const application = await findOwned(req.params.id, req.user._id);
    const previousStatus = application.status;
    const fields = ["company", "role", "status", "appliedDate", "deadline", "link", "location"];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) application[field] = req.body[field];
    });

    if (application.status !== previousStatus) {
      application.statusHistory.push({ status: application.status });
    }

    await application.save();
    res.json({ success: true, application });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const application = await findOwned(req.params.id, req.user._id);
    await Note.deleteMany({ application: application._id });
    await application.deleteOne();
    res.json({ success: true, message: "Application deleted" });
  } catch (err) {
    next(err);
  }
};

exports.stats = async (req, res, next) => {
  try {
    const grouped = await Application.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const byStatus = {};
    STATUSES.forEach((status) => {
      byStatus[status] = 0;
    });
    grouped.forEach((row) => {
      byStatus[row._id] = row.count;
    });
const startOfToday = new Date();
startOfToday.setHours(0, 0, 0, 0);
const weekAhead = new Date(startOfToday.getTime() + 7 * DAY_MS);;

    const upcoming = await Application.find({
      user: req.user._id,
      deadline: { $gte: startOfToday, $lte: weekAhead },
    })
      .sort({ deadline: 1 })
      .select("company role deadline status");

    const total = Object.values(byStatus).reduce((sum, value) => sum + value, 0);

    res.json({ success: true, total, byStatus, upcoming });
  } catch (err) {
    next(err);
  }
};