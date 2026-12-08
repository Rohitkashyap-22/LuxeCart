const loggerMiddleware = (req, res, next) => {
     console.log(req.method)
     console.log(req.url)
     console.log(req.requestTime)
     next()
}

module.exports = loggerMiddleware;