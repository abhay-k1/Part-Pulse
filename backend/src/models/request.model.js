import mongoose from 'mongoose';

export const REQUEST_STATUSES = Object.freeze(['searching', 'accepted', 'confirmed', 'fallback', 'cancelled']);
export const REQUEST_URGENCIES = Object.freeze(['critical', 'high', 'normal']);
export const PING_STATUSES = Object.freeze(['pending', 'accepted', 'declined', 'not_in_stock']);

const pingSchema = new mongoose.Schema(
  {
    supplierId: { type: String, required: true },
    listingId: { type: String, required: true },
    ring: { type: Number, enum: [1, 2, 3], required: true },
    status: { type: String, enum: PING_STATUSES, default: 'pending' },
    pingedAt: { type: Date, default: Date.now },
    respondedAt: { type: Date, default: null },
    quotedPriceInr: { type: Number, default: null },
    quotedQuantity: { type: Number, default: null },
  },
  { _id: false },
);

const requestSchema = new mongoose.Schema(
  {
    factoryId: { type: String, required: true, index: true },
    partQuery: { type: String, required: true, trim: true, maxlength: 160 },
    canonicalPartNumber: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1, max: 1000 },
    urgency: { type: String, enum: REQUEST_URGENCIES, default: 'critical' },
    lineNote: { type: String, trim: true, maxlength: 240, default: '' },
    activeRing: { type: Number, enum: [1, 2, 3], default: 1 },
    status: { type: String, enum: REQUEST_STATUSES, default: 'searching', index: true },
    acceptedSupplierId: { type: String, default: null },
    acceptedListingId: { type: String, default: null },
    engineerApprovedRisky: { type: Boolean, default: false },
    deliveryConfirmed: { type: Boolean, default: false },
    partWasActuallyThere: { type: Boolean, default: null },
    pings: { type: [pingSchema], default: [] },
  },
  { timestamps: true },
);

requestSchema.index({ factoryId: 1, createdAt: -1 });

export const EmergencyRequest =
  mongoose.models.EmergencyRequest || mongoose.model('EmergencyRequest', requestSchema);
