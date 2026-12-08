const adminMiddleware = (req, res, next) => {
     if(req.body.role === "admin"){
          next()
     }
     else{
          res.status(403).json({
               success: false,
               message: "Non-admin Not allowed"
          })
     }
}

module.exports = adminMiddleware;