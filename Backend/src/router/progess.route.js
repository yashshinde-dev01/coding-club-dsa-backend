const express=require('express')
const {createprogess,getprogress,getOptionalProgress}=require('../controllers/progress.controllers')
const authMiddleware=require('../middlewares/auth.middleware')


const router=express.Router()

router.post('/solve/:id',authMiddleware,createprogess)
router.get('/my-progress',authMiddleware,getprogress)
router.get("/optional-progress", authMiddleware, getOptionalProgress);

module.exports=router