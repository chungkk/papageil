import mongoose, { Schema, Model } from 'mongoose';

export interface IFile {
  _id: mongoose.Types.ObjectId;
  filename: string;
  filepath: string;
  fileType: 'audio' | 'json' | 'image' | 'other';
  size: number;
  isUsed: boolean;
  usedBy?: mongoose.Types.ObjectId; // Reference to Lesson or other entity
  createdAt: Date;
  updatedAt: Date;
  lastAccessedAt?: Date;
}

const fileSchema = new Schema<IFile>(
  {
    filename: {
      type: String,
      required: true,
    },
    filepath: {
      type: String,
      required: true,
      unique: true,
    },
    fileType: {
      type: String,
      enum: ['audio', 'json', 'image', 'other'],
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    isUsed: {
      type: Boolean,
      default: false,
    },
    usedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Lesson',
    },
    lastAccessedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
fileSchema.index({ isUsed: 1, createdAt: 1 });
fileSchema.index({ fileType: 1 });

export default mongoose.models.File || mongoose.model<IFile>('File', fileSchema);
