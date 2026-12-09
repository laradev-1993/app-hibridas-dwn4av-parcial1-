
import jwt from 'jsonwebtoken';

import bcrypt from 'bcrypt';

import dotenv from 'dotenv';
import Usuario from '../models/Usuario.js';

dotenv.config();

const SECRET_KEY = process.env.SECRET_KEY;

class AuthController {

    async register(req, res) {
        try {
            const { nombre, email, password } = req.body;

            if (!nombre || !email || !password) {
                return res.status(400).json({ message: 'Faltan campos obligatorios' });
            }

            if (typeof nombre !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
                return res.status(400).json({ message: 'nombre, email y password deben ser texto' });
            }

            const emailNormalizado = email.trim().toLowerCase();

        //verificar que el usuario ya no exista    
            const usuarioExistente = await Usuario.findOne({ email: emailNormalizado });
            if (usuarioExistente) {
                return res.status(409).json({ message: 'Ya existe un usuario con ese email' });
            }

            const passwordHash = await bcrypt.hash(password, 10);
            const nuevoUsuario = await Usuario.create({ nombre, email: emailNormalizado, password: passwordHash });

            res.status(201).json({
                message: 'Usuario registrado correctamente',
                data: {
                    id: nuevoUsuario._id,
                    nombre: nuevoUsuario.nombre,
                    email: nuevoUsuario.email,
                    role: nuevoUsuario.role
                }
            });
        } catch (error) {
            if (error.name === 'ValidationError') {
                return res.status(400).json({ message: Object.values(error.errors)[0].message });
            }
            res.status(500).json({ message: 'Error al registrar el usuario', error: error.message });
        }
}

    async login(req, res) {

        try {
            const {email, password} = req.body;

            if (!email || !password) {
                return res.status(400).json({message: 'Faltan campos obligatorios'});
            }

            if (typeof email !== 'string' || typeof password !== 'string') {
                return res.status(400).json({message: 'email y password deben ser texto'});
            }

            //Chequear si el mail existe
            const usuario = await Usuario.findOne({email: email.trim().toLowerCase()});
            if (!usuario) {
                return res.status(401).json({message: 'Credenciales inválidas'});
            }

            const passwordValido = await bcrypt.compare(password, usuario.password);
            if (!passwordValido) {
                return res.status(401).json({message: 'Credenciales inválidas'});
            }

            const payload = {
                id: usuario._id,
                nombre: usuario.nombre,
                role: usuario.role
            };

           const token = jwt.sign(payload, SECRET_KEY, {expiresIn: '1h'});

            res.json({message: 'Login exitoso', data: { token }});
        } catch (error) {
            res.status(500).json({message: 'Error al iniciar sesión', error: error.message});
        }
    }
}

export default AuthController;