import mongoose from 'mongoose';

export const PART_CONDITIONS = Object.freeze(['New', 'Used', 'Refurbished']);

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    area: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, default: 'Industrial Dealer', trim: true },
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    contactName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    whatsappNumber: { type: String, default: '', trim: true },
    medianReplyMinutes: { type: Number, default: 10, min: 1 },
    confirmedDeliveries: { type: Number, default: 0, min: 0 },
    accurateDeliveries: { type: Number, default: 0, min: 0 },
    isNew: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const listingSchema = new mongoose.Schema(
  {
    supplierId: { type: String, required: true, index: true },
    partNumber: { type: String, required: true, trim: true, uppercase: true, index: true },
    displayName: { type: String, required: true, trim: true, maxlength: 140 },
    quantity: { type: Number, required: true, min: 0 },
    condition: { type: String, enum: PART_CONDITIONS, default: 'New' },
    priceInr: { type: Number, required: true, min: 0 },
    lastVerifiedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

listingSchema.index({ supplierId: 1, partNumber: 1 });

export const Supplier = mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema);
export const Listing = mongoose.models.Listing || mongoose.model('Listing', listingSchema);
