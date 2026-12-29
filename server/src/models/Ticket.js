import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    code: { type: String, required: true, unique: true },
    checkedInAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One pass per email for each event.
ticketSchema.index({ event: 1, email: 1 }, { unique: true });

export default mongoose.model('Ticket', ticketSchema);
