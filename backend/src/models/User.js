import mongoose from 'mongoose'

//tạo schema user
const userSchema = new mongoose.Schema({
    //define các trường của user
    username: {
        type: String,
        required: true,

        //khi đặt 1 trường là unique, mongo sẽ auto tạo index cho nó
        //có thể giúp tìm nhanh hơn so với kq k có index
        unique: true,
        trim: true,
        lowercase: true
    },

    // luu pass sau khi đc mã hóa, we k đc phép luu pass của client
    hashedPassword: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    displayName: {
        type: String,
        required: true,
        trim: true

    },
    avatarUrl: {
        type: String, // link CDN để hiển thị hình
    },
    avatarId: {
        type: String, // lưu cloudinary public_id để xóa ảnh 
    },
    bio : {
        type: String,
        maxlength: 500,

    },
    phone: {
        type: String,
        sparse: true, // cho phép null, but no duplicate

    },
},
{
    timestamps: true,
    //khi tạo timestamps, mongo will auto create CreatedAt and CompletedAt

}


) ;

//tạo model
const User = mongoose.model("User",userSchema);
export default User;

// next viết apt, đầu tiên định nghĩa route