import mongoose from 'mongoose';

// Lắng nghe các sự kiện của Mongoose
mongoose.connection.on('connected', () => {
    console.log('✅ Mongoose đã kết nối tới MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ Lỗi kết nối Mongoose:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('⚠️ Mongoose đã bị ngắt kết nối');
});

export const connectDB = async () => {
    try{
        await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
        console.log("Kết nối với database thành công");


    }catch (error){
        console.log("Kết nối databse thất bại", error);

        //exit when error
        process.exit(1);

    }
};