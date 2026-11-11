

const lecturaMiddleware = (req, res, next) =>{
    
    const role = req.user.role;

    if(role !== 'admin' && role !== 'superAdmin' && role !== 'profesional'){
        return res.status(403).json({message: 'acceso denegado'});
    }

    next();
};
export default lecturaMiddleware;