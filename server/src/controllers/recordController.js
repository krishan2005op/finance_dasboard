import { FinancialRecord } from '../models/FinancialRecord.js';
import { ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';

function scopeFilter(user, mongoFilter) {
  const filter = { ...mongoFilter, deletedAt: null };
  if (user.role !== ROLES.ADMIN) {
    filter.owner = user._id;
  } else if (mongoFilter.ownerId) {
    filter.owner = mongoFilter.ownerId;
  }
  delete filter.ownerId;
  return filter;
}

export async function listRecords(req, res, next) {
  try {
    const user = req.user;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const mongoFilter = {};
    if (req.query.type) mongoFilter.type = req.query.type;
    if (req.query.category) {
      mongoFilter.category = new RegExp(
        `^${String(req.query.category).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        'i'
      );
    }
    if (req.query.from) mongoFilter.date = { ...mongoFilter.date, $gte: new Date(req.query.from) };
    if (req.query.to) mongoFilter.date = { ...mongoFilter.date, $lte: new Date(req.query.to) };
    if (req.query.search) {
      const s = String(req.query.search).trim();
      mongoFilter.notes = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (req.query.ownerId && user.role === ROLES.ADMIN) {
      mongoFilter.ownerId = req.query.ownerId;
    }

    const filter = scopeFilter(user, mongoFilter);

    const [items, total] = await Promise.all([
      FinancialRecord.find(filter).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
      FinancialRecord.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  } catch (e) {
    next(e);
  }
}

export async function getRecord(req, res, next) {
  try {
    const user = req.user;
    const filter = { _id: req.params.id, deletedAt: null };
    if (user.role !== ROLES.ADMIN) filter.owner = user._id;

    const record = await FinancialRecord.findOne(filter).lean();
    if (!record) throw new ApiError(404, 'Record not found');
    res.json({ success: true, data: record });
  } catch (e) {
    next(e);
  }
}

export async function createRecord(req, res, next) {
  try {
    const user = req.user;
    const { amount, type, category, date, notes, ownerId } = req.body;
    const owner = user.role === ROLES.ADMIN && ownerId ? ownerId : user._id;
    const record = await FinancialRecord.create({
      amount,
      type,
      category,
      date: new Date(date),
      notes: notes ?? '',
      owner,
      createdBy: user._id,
    });
    res.status(201).json({ success: true, data: record });
  } catch (e) {
    next(e);
  }
}

export async function updateRecord(req, res, next) {
  try {
    const user = req.user;
    const filter = { _id: req.params.id, deletedAt: null };
    if (user.role !== ROLES.ADMIN) filter.owner = user._id;

    const record = await FinancialRecord.findOne(filter);
    if (!record) throw new ApiError(404, 'Record not found');

    const { amount, type, category, date, notes, ownerId } = req.body;
    if (amount !== undefined) record.amount = amount;
    if (type !== undefined) record.type = type;
    if (category !== undefined) record.category = category;
    if (date !== undefined) record.date = new Date(date);
    if (notes !== undefined) record.notes = notes;
    if (user.role === ROLES.ADMIN && ownerId !== undefined) record.owner = ownerId;

    await record.save();
    res.json({ success: true, data: record });
  } catch (e) {
    next(e);
  }
}

export async function deleteRecord(req, res, next) {
  try {
    const user = req.user;
    const filter = { _id: req.params.id, deletedAt: null };
    if (user.role !== ROLES.ADMIN) filter.owner = user._id;

    const record = await FinancialRecord.findOne(filter);
    if (!record) throw new ApiError(404, 'Record not found');
    await record.softDelete();
    res.json({ success: true, message: 'Record archived (soft deleted)' });
  } catch (e) {
    next(e);
  }
}

export async function hardDeleteRecord(req, res, next) {
  try {
    if (req.user.role !== ROLES.ADMIN) {
      throw new ApiError(403, 'Only admins can permanently delete records');
    }
    const record = await FinancialRecord.findOneAndDelete({
      _id: req.params.id,
    });
    if (!record) throw new ApiError(404, 'Record not found');
    res.json({ success: true, message: 'Record permanently deleted' });
  } catch (e) {
    next(e);
  }
}
