import mongoose from 'mongoose';

export const RECORD_TYPES = ['income', 'expense'];

const financialRecordSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: RECORD_TYPES, required: true },
    category: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    notes: { type: String, default: '', trim: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

financialRecordSchema.index({ owner: 1, date: -1 });
financialRecordSchema.index({ owner: 1, category: 1 });
financialRecordSchema.index({ owner: 1, type: 1 });
financialRecordSchema.index({ deletedAt: 1 });

financialRecordSchema.methods.softDelete = function softDelete() {
  this.deletedAt = new Date();
  return this.save();
};

export const FinancialRecord = mongoose.model('FinancialRecord', financialRecordSchema);
