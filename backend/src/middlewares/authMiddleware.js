import jwt from "jsonwebtoken";
import User from "../models/User.js";
// authorization: xác minh user la ai
// next là hàm middleware, sẽ được gọi trước khi vào route handler, để kiểm tra xem user đã đăng nhập chưa\
// chuyển tiếp luồng xử lý trong chuỗi middleware (chuyển tới middleware tiếp or api)
export const protectedRoute = async (req, res, next) => {
    try {
        // lấy access token từ header


        const authHeader = req.headers["authorization"];// kấy ra header authorization mà client gửi lên, thường có dạng "Bearer <token
        const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

        if (!token) {
            return res.status(401).json({ message: "Không tìm thấy access token!" });
        }

        // xác nhận hợp lệ
        // token là access token mà client gửi lên
        //process.env.ACCESS_TOKEN_SECRET là secret key mà server dùng để mã hóa token,
        //  cũng phải dùng để giải mã token, và xác nhận token là token hợp lệ
        // tham số 3 là 1 hàm callback, nếu token hợp lệ, hàm này sẽ giải mã và trả về inf của client trong decodedUser 

        jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, decodedUser) => {
            if (err) {
                //if token sai or undefined
                console.error("Lỗi khi xác thực token", err);
                return res.status(401).json({ message: "Access token hết hạn or không hợp lệ!" });
            }

            //tìm user
            const user = await User.findById(decodedUser.userId).select("-hashedPassword");
            if (!user) {
                return res.status(401).json({ message: "User không tồn tại!" });
            }

            // gắn thông tin user vào req để các middleware sau có thể dùng
            // trả về user trong req
            //nếy tiềm tháy user, gắn thông tin user vào req để các middleware sau có thể dùng, không cần truy vấn lại  
            req.user = user;
            next();// gọi hàm next để biết là phần này đã done;
        }
    );
        

    } catch (error) {
        console.error("Lỗi khi xác thực token", error);
        return res.status(401).json({ message: "Unauthorized" });
    }
}