const errorMiddleware = (err, req, res, next) => {
     res.status(500).json({
       status: 500,
       success: false,
       message: err.message,
     });
}

module.exports = errorMiddleware