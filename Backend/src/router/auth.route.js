const express=require('express')

const {registerUser,logoutUser,LoginUser}=require('../controllers/auth.controllers')

const {loginLimiter }=require('../middlewares/rateLimit.middleware')

const router=express.Router()

const {  signupValidator,
    loginValidator,
    validate} =require('../validators/auth.validator')

router.post('/register',signupValidator,validate,registerUser);

router.post('/login',loginLimiter,loginValidator,validate,LoginUser);

router.post('/logout',logoutUser)

module.exports=router