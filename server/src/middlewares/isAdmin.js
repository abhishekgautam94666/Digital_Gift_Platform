
const isAdmin = (req, res, next) => {
    if (!req.userId) {
        return res.status(401).json({
            success: false,
            message: 'Please login first.',
        })
    }

    if (req.userRole !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.',
        })
    }

    next()
}

export default isAdmin
