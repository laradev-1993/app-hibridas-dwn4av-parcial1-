const roleMiddleware = (req, res, next) => {

    const role = req.user.role;
    if (role !== 'admin' && role !== 'superAdmin' && role !== 'profesional'){
        return res.status(403).json({message: 'Acceso denegado'})
    }
    next();

}

export default roleMiddleware