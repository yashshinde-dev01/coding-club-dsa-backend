
const jwt=require('jsonwebtoken')
const UserModel=require('../models/user.models.js')
const ApiError=require('../utils/ApiError.js')

async function authMiddleware(req, res, next) {
    try {
        //Get token from cookies
        const token = req.cookies?.token;

        if (!token) {
            throw new ApiError(401, "Unauthorized: Please login first");
        }

        //  Verify JWT token
        const decodedToken = jwt.verify(
            token,
            process.env.SCERET_TOKEN
            
        );
        // console.log(decodedToken)

        // Find logged-in user
        const user = await UserModel.findById(decodedToken.id)
            .select("-password");   

        if (!user) {
            throw new ApiError(401, "User not found");
        }

        // Attach user to request
        req.user = user;

        // 5. Move to next middleware/controller
        next();

    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError ||
            error instanceof jwt.TokenExpiredError) {
            return next(new ApiError(401, "Invalid or expired token"));
        }

        next(error);
    }
}

module.exports=authMiddleware;
