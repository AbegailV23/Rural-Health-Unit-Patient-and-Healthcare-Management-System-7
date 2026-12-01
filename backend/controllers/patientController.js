import * as patientService from '../services/patientService.js';

// Retrieve available appointment slots
export const fetchAvailableSlots = async (req, res) => {

    try {

        const slots = await patientService.fetchAvailableSlots();

        res.status(200).json(slots);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: 'Internal Server Error'
        });

    }

};

// Book an appointment
export const bookAppointment = async (req, res) => {

    try {

        const result = await patientService.bookAppointment(req.body);

        res.status(201).json(result);

    } catch (error) {

        console.log(error);

        if (error.status) {
            return res.status(error.status).json({
                error: error.message
            });
        }

        res.status(500).json({
            error: 'Internal Server Error'
        });

    }

};
