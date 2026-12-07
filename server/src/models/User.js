import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const ROLES = ['citizen', 'moderator', 'admin'];
const LANGUAGES = ['ar', 'fr'];
const PROVIDERS = ['local', 'google'];
const BCRYPT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom est requis.'],
      trim: true,
      maxlength: 80,
    },
    firstName: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    displayName: {
      type: String,
      required: [true, 'Le pseudonyme est requis.'],
      trim: true,
      maxlength: 40,
    },
    email: {
      type: String,
      required: [true, "L'email est requis."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    password: {
      type: String,
      required: function requiredPassword() {
        return this.provider !== 'google' && !this.googleId;
      },
      select: false,
    },
    googleId: {
      type: String,
      default: undefined,
    },
    provider: {
      type: String,
      enum: PROVIDERS,
      default: 'local',
    },
    avatarUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 280,
      default: '',
    },
    role: {
      type: String,
      enum: ROLES,
      default: 'citizen',
    },
    language: {
      type: String,
      enum: LANGUAGES,
      default: 'ar',
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    termsAcceptedAt: {
      type: Date,
      default: null,
    },
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson',
      },
    ],
    completedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson',
      },
    ],
    viewedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson',
      },
    ],
    achievements: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.googleId;
        delete ret.__v;
        return ret;
      },
    },
  },
);

userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.password || !this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (error) {
    return next(error);
  }
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  if (!this.password || typeof candidate !== 'string') {
    return Promise.resolve(false);
  }
  return bcrypt.compare(candidate, this.password);
};

export const USER_ROLES = ROLES;
export const USER_LANGUAGES = LANGUAGES;
export const USER_PROVIDERS = PROVIDERS;

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
