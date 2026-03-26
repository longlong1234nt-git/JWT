import express from 'express'

//dùng lib này để đọc giá trị trong .env
import dotenv from 'dotenv';
import { connectDB } from "./libs/db.js";
import authRoute from "./routes/authRoute.js"
import cookieParser from 'cookie-parser';
import { protectedRoute } from './middlewares/authMiddleware.js';
import userRoute from './routes/userRoute.js';
//cookie parser giúp đọc cookie từ request

import cors from "cors"

//load các biến môi trường
dotenv.config();


//khởi tạo express
const app = express();
app.use(express.json());
//cần 1 port để run server, lấy giá trụ từ env or 5001
const PORT = process.env.PORT || 5001;

//middlewares
//giúp request hiểu và đọc req body được dưới dạng json
// có 2 cách để sử dụng middleware, đặt directly trong app.js, găn vào tức router riêng 
app.use(express.json());
app.use(cookieParser());
app.use(cors({origin: process.env.CLIENT_URL, credentials: true}))

//publiec routes
app.use("/api/auth", authRoute);

//private routes
app.use(protectedRoute);
app.use("/api/users", userRoute);

//sau khi connect db mới chạy applisten
connectDB().then(() => {

    //run server = 
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server run on ${PORT}`);

});
//để đoạn code này chạy mà k bị lỗi, vào package.json
// thêm type: module để js hiểu đang use  cú pháp mới của js
//sửa scripts and main 
//câu lệnh dev giúp reload when code change

});
