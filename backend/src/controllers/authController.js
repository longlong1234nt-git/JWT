import bcrypt from 'bcrypt';
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Session from '../models/Session.js';

const ACCESS_TOKEN_TLL = "30s";
const REFRESH_TOKEN_TLL = 14 * 24 * 60 * 60 * 1000;
 
export const signUp = async (req, res) => {
    //lấy data user gửi lên by body

    try {
        const {username, password, email, firstName, lastName} = req.body;
        if (!username || !password || !email || !firstName || !lastName){
            return res
            .status(400)
            .json({
                message:
                "Chưa điền đủ thông tin"
            });
        }
        // check user có tồn tại chưa
        const duplicate = await User.findOne({username});

        if (duplicate) {
            return res.status(400).json({message: "username đã tồn tại"});

        }

        // nếu chưa thì mã hóa password
        const hashedPassword = await bcrypt.hash(password, 10);//salt = 10, số lần bcrypt thưcj hiện việc mã hóa lập đi lập lại
        // trước khi mã hóa, bcrpyt sẽ tạo ra một chuỗi ngẫu nhiên gọi là salt, và trộn salt này với password gốc, số 10 là thực hiện 2 mũ 10
         

        // xong tạo user mới
        //sau khi mã hóa => có thể tạo user mới
        await User.create({
            username,
            hashedPassword,
            email,
            displayName: `${firstName} ${lastName}`
        });

        //return
        return res.sendStatus(204);
        //chỉ gửi data về khi đã sign in, còn sign uup thì k cần



    } catch (error) {
        console.error("lỗi khi gọi signup", error);
        return res.status(500).json({message: "Lỗi hệ thống"});
    }

};

//thời gian hết hạn, thường token chỉ 15p 
const ACCESS_TOKEN_TTL = '30m';
const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 1000; //14 day

export const signIn = async (req, res) => {
    try {
        //1 lấy inputs
        //lấy data user gửi lên từ req body, using destructuring để lấy username and pass
        const { username, password } = req.body;
        
        if(!username || !password) {
            return res.status(400).json({message: "Thiếu username or password"});

        }
    

        //2 lay hashedPAssword trong db so với pass input
        // tìm username trong db
        //Tại sao dùng findOne? Vì đây là phép tìm kiếm (Lookup).
        //Bạn cần lấy toàn bộ thông tin của người dùng đó ra (bao gồm cả mật khẩu đã mã hóa, id, email...) để phục vụ cho bước tiếp theo.
        const user = await User.findOne({username});
        if(!user){
            return res.status(401).json({message: "Username không khớp với data"});
        }

        //2.5 check password
        const passwordCorrect = await bcrypt.compare(password, user.hashedPassword);
        if(!passwordCorrect) {
            return res.status(401).json({message: "Password không khớp với data"});
        }

        //3 kếu khớp , tạo access token với jwt
        const accessToken = jwt.sign({
            // hàm jwt.sign có 3 tham số, 
            // tham số đâu tiên gửi vào accesstoken là payload(là những thông tin đầu tiên được gửi vào access token)
            userId: user.id}// để biết ai đang gửi request
            , process.env.ACCESS_TOKEN_SECRET,
            {expiresIn: ACCESS_TOKEN_TTL}

        )

        //4 tạo refresh token 
         const refreshToken = crypto.randomBytes(64).toString('hex');
        
        // lưu vào db để sau này lấy ra compare(k lưu access token vì nó sống chỉ 15p)
        await Session.create({
            userId: user._id,
            refreshToken,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL),
        })


        //cần gửi refreshtoken tới client thông qua coookie => step 5
        //5 tạo session mới để luuw refresh token
        res.cookie('refreshToken',// tên cookie
            refreshToken, //value của cookie
            {
                //cầu hình cho cookie
                httpOnly: true,//cant access by js 
                secure: true,//make sure to send through https
                sameSite: "none",//allow backend and frontend run on 2 different domian
                maxAge: REFRESH_TOKEN_TTL,//

            }
        );
        return res.status(200).json({message: `User ${user.displayName} đã login` , accessToken});


        //6 trả refresh token về trong cookie

        //7 trả acces token về trong res
    } catch (error) {
        console.error("Lỗi khi gọi signIn", error);
        return res.status(500).json({message: "Error"})
        
    }

};

export const signOut = async (req, res) => {
    try {
        // láasy refressh token từ cookie
        const token =  req.cookies?.refreshToken; // dòng này work nhờ vào lib cookieparser

        if(!token){
        // xóa refresh token trong session

            await Session.findOneAndDelete({refreshToken: token});
        // xóa cookie ở client
        res.clearCookie('refreshToken');
        }
        return res.sendStatus(204);

    }catch(error){
        console.error("Lỗi khi gọi signout", error);
        return res.status(500).json({message: "Error"})
    }
}

// để sử dụng cần gọi api trong authService
// tạo access token từ refreshtoken
export const refreshToken = async (req, res) => {
    try{
        //lấy refreshtoken từ cookie
        const token = req.cookies?.refreshToken;
        if(!token){
            return res.status(401).json({message: "Token không tồn tại"});
        }

        //compare refresh token in database
        const session = await Session.findOne({refreshToken: token});
        if(!session){
            return res.status(401).json({message:"Token không khớp or đã hết hạn"});
        }

        //check hết hạn
        if(session.expiresAt < new Date){
            return res.status(403).json({message: "refreshToken đã hết hạn"})
        }

        //tạo accesstoken mới

        // nhận vào 3 tham số payload, secret key và options
        // tham số đầu tiên payload là data sẽ được nhét vào bên trong token
        const accessToken = jwt.sign(
            { userId: session.userId,},// lấy userid từ session và gắn vào token 
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: ACCESS_TOKEN_TTL}
        )

        //return
        return res.status(200).json({accessToken});

    }catch(error){
        console.error("Lỗi khi gọi refreshToken", error);
        return res.status(500).json({message: "Lỗi hệ thống"});
    }
}

export const test = async ( req, res) => {
    return res.sendStatus(204);
}