import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
    userId: {
        //lưu id user đang login
        type: mongoose.Schema.Types.ObjectId,
        
        // link với model user
        ref: 'User',
        required: true,
        index: true
    },
    refreshToken: {
        type: String,
        required: true,
        unique: true
    },
    expiresAt: {
        type: Date,
        required: true,
    },

},

    {
        timestamps: true,
    }
);
// auto xóa khi hết hạn
sessionSchema.index({expiresAt: 1}, {expireAfterSeconds: 0});

export default mongoose.model('Session', sessionSchema);