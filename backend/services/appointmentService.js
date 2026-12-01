import * as appointmentModel from '../models/appointmentModel.js';

// WBS 1.1.1 – Retrieve Appointment Records
export const fetchDoctorAppointments = async (doctorId, selectedDate) => {
    return await appointmentModel.fetchDoctorAppointments(doctorId, selectedDate);
};