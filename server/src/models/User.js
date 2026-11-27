import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const ROLES = ['citizen', 'moderator', 'admin'];
const LANGUAGES = ['ar', 'fr'];
const BCRYPT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Le nom est requis.'],
      trim: true,
      maxlength: 80,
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
      required: [true, 'Le mot de passe est requis.'],
      select: false,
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
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  },
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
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
  return bcrypt.compare(candidate, this.password);
};

export const USER_ROLES = ROLES;
export const USER_LANGUAGES = LANGUAGES;

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
