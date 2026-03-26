import express from 'express';
//Để sử dụng được bất kỳ tính năng nào của Express (như Router, Request, Response)

import {signUp, signIn, signOut, refreshToken} from "../controllers/authController.js";
const router = express.Router();
//tạo ra các nhánh con để quản lý code dễ hơn

router.post("/signup", signUp);

router.post("/signin", signIn);

router.post("/signout", signOut);

router.post("/refresh", refreshToken);

export default router;