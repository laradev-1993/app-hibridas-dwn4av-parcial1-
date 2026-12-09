import mongoose from 'mongoose';
import Paciente from "../models/Paciente.js";
import Turno from '../models/Turno.js';

class PacienteController{
    async getAll(req, res){
        try {
            const {obraSocial, edad, nombreCompleto} = req.query;
            const filtro = {};

                if(obraSocial){
                    filtro.obraSocial = obraSocial;
                }

                if(edad){
                    if (isNaN(Number(edad))) {
                        return res.status(400).json({message: 'edad debe ser un número'});
                    }
                    filtro.edad = Number(edad);
                }


              if(nombreCompleto){
                filtro.nombreCompleto = {$regex: nombreCompleto, $options: 'i'};
              } 
            
            const pacientes = await Paciente.find(filtro);
            res.json({ message: 'Los pacientes fueron obtenidos correctamente', data: pacientes});
  
        } catch (error) {
            res.status(500).json({message: 'Error al obtener pacientes', error: error.message});
        }
    }

       async getById(req, res){
        try {
            
            const {id} = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({message: 'El ID no tiene un formato válido'});
            }

            const paciente = await Paciente.findById(id);

                if(!paciente){
                    return res.status(404).json({message: 'El paciente no fue encontrado'});

                }

                res.json({message: 'El paciente fue obtenido correctamente', data: paciente});


        } catch (error) {
            
            res.status(500).json({message: 'Error al obtener el paciente', error: error.message});
        }
 
    }

    
    
    async create(req, res) {
    try {
        const {nombreCompleto, edad, telefono, obraSocial} = req.body;

        if (!nombreCompleto || edad === undefined || !telefono || !obraSocial) {
            return res.status(400).json({
                message: 'Faltan campos obligatorios'
            });
        }

        if (typeof nombreCompleto !== 'string' || typeof telefono !== 'string' || typeof obraSocial !== 'string') {
            return res.status(400).json({
                message: 'nombreCompleto, telefono y obraSocial deben ser texto'
            });
        }

        if (typeof edad !== 'number') {
            return res.status(400).json({
                message: 'edad debe ser un número'
            });
        }

        if (edad < 0) {
            return res.status(400).json({
                message: 'edad no puede ser negativa'
            });
        }

        const nuevoPaciente = await Paciente.create({
            nombreCompleto, edad, telefono, obraSocial
        });

        res.status(201).json({
            message: 'success',
            data: nuevoPaciente
        });

       } catch (error) {
            if (error.name === 'ValidationError') {
                return res.status(400).json({message: Object.values(error.errors)[0].message});
            }
            res.status(500).json({
                message: 'Error al crear el paciente',
                error: error.message
        });
    }
}

       async update(req, res){
        try {
            const {id} = req.params;

            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({message: 'El id no tiene un formato válido'});
            }

            const {nombreCompleto, edad, telefono, obraSocial} = req.body;
            const cambios = {};

            if (nombreCompleto !== undefined) {
                if (typeof nombreCompleto !== 'string' || !nombreCompleto.trim()) {
                    return res.status(400).json({message: 'nombreCompleto debe ser un texto no vacío'});
                }
                cambios.nombreCompleto = nombreCompleto.trim();
            }

            if (telefono !== undefined) {
                if (typeof telefono !== 'string' || !telefono.trim()) {
                    return res.status(400).json({message: 'telefono debe ser un texto no vacío'});
                }
                cambios.telefono = telefono.trim();
            }

            if (obraSocial !== undefined) {
                if (typeof obraSocial !== 'string' || !obraSocial.trim()) {
                    return res.status(400).json({message: 'obraSocial debe ser un texto no vacío'});
                }
                cambios.obraSocial = obraSocial.trim();
            }

            if (edad !== undefined) {
                if (typeof edad !== 'number') {
                    return res.status(400).json({message: 'edad debe ser un número'});
                }
                if (edad < 0) {
                    return res.status(400).json({message: 'edad no puede ser negativa'});
                }
                cambios.edad = edad;
            }

            const pacienteActualizado = await Paciente.findByIdAndUpdate(id, cambios, {new: true, runValidators: true});

            if (!pacienteActualizado) {
                return res.status(404).json({message: 'Paciente no encontrado'});
            }

            res.json({message: 'Paciente actualizado correctamente', data: pacienteActualizado});

        } catch (error) {
            if (error.name === 'ValidationError') {
                return res.status(400).json({message: Object.values(error.errors)[0].message});
            }
            if (error.name === 'CastError') {
                return res.status(400).json({message: 'Alguno de los datos enviados tiene un tipo incorrecto'});
            }
            res.status(500).json({message: 'error al alctualizar el paciente', error: error.message});
        }
    }


    async delete(req, res) {
    try {
        const {id} = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({message: 'El ID no tiene un formato válido'});
        }

        const turnosAsociados = await Turno.find({paciente: id});

        if (turnosAsociados.length > 0) {
            return res.status(400).json({ message: 'No es posible eliminar paciente, tiene turnos asociados'});
        }

        const pacienteEliminado = await Paciente.findByIdAndDelete(id);

        if (!pacienteEliminado) {
            return res.status(404).json({message: 'Paciente no encontrado'});
        }

        res.json({message: 'Paciente eliminado correctamente', data: pacienteEliminado});
    } catch (error) {
        res.status(500).json({message: 'Error al eliminar el paciente', error: error.message});
    }
}


}

export default PacienteController;