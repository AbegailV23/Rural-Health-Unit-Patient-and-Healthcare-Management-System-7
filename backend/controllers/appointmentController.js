import * as appointmentService from '../services/appointmentService.js';

export const fetchAllAppointments = async (req, res) => {

    try {

        // Get selected date from URL
        const selectedDate = req.query.date;


        const appointments =
            await appointmentService.fetchAllAppointments(selectedDate);

        res.status(200).json(appointments);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
};

// WBS 1.1.1 – Retrieve Appointment Records
// The doctor ID comes from the verified session, not from the request body.
export const fetchDoctorAppointments = async (req, res) => {

    try {

        const selectedDate = req.query.date;
        const doctorId = req.user.doctor_id;

        if (!doctorId) {
            return res.status(400).json({
                error: 'Doctor account is not linked to a doctor record.'
            });
        }

        const appointments =
            await appointmentService.fetchDoctorAppointments(
                doctorId,
                selectedDate
            );

        res.status(200).json(appointments);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
};
