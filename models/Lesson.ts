import mongoose, { Schema, Model } from 'mongoose';

export interface ITranscriptItem {
  id: string;
  text: string;
  translation?: string;
  timestamp: number;
}

export interface ILesson {
  _id: mongoose.Types.ObjectId;
  title: string;
  displayTitle?: string;
  description: string;
  youtubeId?: string;
  audioUrl?: string;
  thumbnailUrl: string;
  duration: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  category: string;
  transcript: ITranscriptItem[];
  viewCount: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const transcriptItemSchema = new Schema<ITranscriptItem>(
  {
    id: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    translation: {
      type: String,
    },
    timestamp: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const lessonSchema = new Schema<ILesson>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    displayTitle: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    youtubeId: {
      type: String,
    },
    audioUrl: {
      type: String,
    },
    thumbnailUrl: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      required: true,
    },
    level: {
      type: String,
      enum: ['A1', 'A2', 'B1', 'B2' , 'C1', 'C2'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    transcript: [transcriptItemSchema],
    viewCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search
lessonSchema.index({ title: 'text', description: 'text', category: 'text' });

export default mongoose.models.Lesson || mongoose.model<ILesson>('Lesson', lessonSchema);
