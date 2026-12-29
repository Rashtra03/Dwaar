import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    venue: { type: String, required: true, trim: true, maxlength: 160 },
    startsAt: { type: Date, required: true },
    capacity: { type: Number, required: true, min: 1, max: 100000 },
    // Number of passes issued. Updated atomically so an event can't be oversold.
    registered: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
