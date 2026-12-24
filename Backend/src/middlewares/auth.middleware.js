const jwt=require('jsonwebtoken')
const UserModel=require('../models/user.models.js')
const ApiError=require('../utils/ApiError.js')

async function authMiddleware(req, res, next) {
    try {
       
        const token = req.cookies?.token;

        if (!token) {
            throw new ApiError(401, "Unauthorized: Please login first");
        }

        
        const decodedToken = jwt.verify(
            token,
            process.env.SCERET_TOKEN
            
        );
       

        
        const user = await UserModel.findById(decodedToken.id)
            .select("-password");   

        if (!user) {
            throw new ApiError(401, "User not found");
        }

        // Attach user to request
        req.user = user;

        
        return next();

    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError ||
            error instanceof jwt.TokenExpiredError) {
            return next(new ApiError(401, "Invalid or expired token"));
        }

        return next(error);
    }
}

module.exports=authMiddleware;
