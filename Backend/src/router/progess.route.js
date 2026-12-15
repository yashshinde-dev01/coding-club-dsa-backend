const express=require('express')
const {createprogess,getprogress}=require('../controllers/progress.controllers')
const authMiddleware=require('../middlewares/auth.middleware')


const router=express.Router()

router.post('/solve/:id',authMiddleware,createprogess)
router.get('/my-progress',authMiddleware,getprogress)

module.exports=router