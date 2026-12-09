import mongoose from 'mongoose';

const usuarioSchema = new mongoose.Schema({
    nombre: {type: String, 
        required: true, 
        trim: true 
    },
    email: {type: String, 
        required: true, 
        unique: true, 
        trim: true, 
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El email no tiene un formato válido']
    },
    password: {type: String, required: true

    },
    role: {type: String, 
        enum: ['usuario', 'admin', 'superAdmin', 'profesional'], default: 'usuario'
    },
    createdAt: {type: Date, default: Date.now 

    }
});

const Usuario = mongoose.model('Usuario', usuarioSchema);


export default Usuario;