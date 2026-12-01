import { useCallback, useEffect, useState } from "react";

import PatientServiceList from "../components/patientServiceList";
import PatientDoctorList from "../components/patientDoctorList";
import PatientCalendar from "../components/patientCalendar";
import PatientTimeSlots from "../components/patientTimeSlots";
import PatientAppointmentModal from "../components/patientAppointmentModal";
import "../patientAvailability.css";

// Build today's date as YYYY-MM-DD
const getTodayString = () => {

    const today = new Date();

    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
};

const PatientAvailabilityPage = () => {

    const [selectedService, setSelectedService] = useState("Immunization");
    const [selectedDoctor, setSelectedDoctor] = useState("");
    const [selectedDate, setSelectedDate] = useState(getTodayString());
    const [selectedTime, setSelectedTime] = useState("");

    // Store the selected doctor schedule ID and its original time
    const [selectedScheduleId, setSelectedScheduleId] = useState("");
    const [selectedStartTime, setSelectedStartTime] = useState("");

    // Patient name entered in the confirmation modal
    const [patientName, setPatientName] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [bookingError, setBookingError] = useState("");

    // Store slot availability from the backend
    const [slots, setSlots] = useState([]);
    const [lastUpdated, setLastUpdated] = useState("Just now");

    // Get appointment slots from backend
    const fetchSlots = useCallback(async () => {
        try {
            const response = await fetch(
                "http://localhost:3000/patient/available-slots"
            );

            if (!response.ok) {
                throw new Error("Failed to fetch appointment slots");
            }

            const data = await response.json();

            setSlots(Array.isArray(data) ? data : []);
            setLastUpdated(new Date().toLocaleTimeString());

        } catch (error) {
            console.log("Error fetching slots:", error);
        }
    }, []);

    // Fetch slots when the page loads and refresh every 10 seconds
    useEffect(() => {
        fetchSlots();

        const interval = setInterval(() => {
            fetchSlots();
        }, 10000);

        return () => {
            clearInterval(interval);
        };
    }, [fetchSlots]);

    const clearTimeSelection = () => {
        setSelectedTime("");
        setSelectedStartTime("");
        setSelectedScheduleId("");
    };

    const handleServiceChange = (service) => {
        setSelectedService(service);
        clearTimeSelection();
    };

    const handleDoctorChange = (doctor) => {
        setSelectedDoctor(doctor);
        clearTimeSelection();
    };

    const handleDateChange = (date) => {
        setSelectedDate(date);
        clearTimeSelection();
    };

    const handleContinue = () => {
        setBookingError("");
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setBookingError("");
        setShowModal(false);
    };

    const handleConfirm = async () => {

        if (!patientName.trim()) {
            setBookingError("Please enter the patient name.");
            return;
        }

        setBookingError("");
        setIsSaving(true);

        try {
            const response = await fetch(
                "http://localhost:3000/patient/appointments",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        patient_name: patientName.trim(),
                        doctor_availability_id: selectedScheduleId,
                        appointment_date: selectedDate,
                        appointment_time: selectedStartTime
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to confirm appointment");
            }

            // Refresh immediately so the booked slot shows as Occupied
            await fetchSlots();

            setShowModal(false);
            setIsConfirmed(true);
            clearTimeSelection();
            setPatientName("");

        } catch (error) {
            setBookingError(error.message);

            if (error.message.includes("no longer available")) {
                await fetchSlots();
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <main className="patient-page">

            <header className="patient-header">
                <h1>Book an Appointment</h1>
                <p>
                    Select your health service, doctor, date,
                    and preferred time.
                </p>
            </header>

            <PatientServiceList
                selectedService={selectedService}
                setSelectedService={handleServiceChange}
            />

            <PatientDoctorList
                slots={slots}
                selectedDoctor={selectedDoctor}
                setSelectedDoctor={handleDoctorChange}
            />

            <div className="appointment-selection">

                <PatientCalendar
                    slots={slots}
                    selectedDate={selectedDate}
                    setSelectedDate={handleDateChange}
                    selectedDoctor={selectedDoctor}
                    selectedService={selectedService}
                />

                <PatientTimeSlots
                    slots={slots}
                    lastUpdated={lastUpdated}
                    onRefresh={fetchSlots}
                    selectedTime={selectedTime}
                    setSelectedTime={setSelectedTime}
                    setSelectedStartTime={setSelectedStartTime}
                    selectedDate={selectedDate}
                    selectedService={selectedService}
                    selectedDoctor={selectedDoctor}
                    selectedScheduleId={selectedScheduleId}
                    setSelectedScheduleId={setSelectedScheduleId}
                    onContinue={handleContinue}
                />

            </div>

            {showModal && (
                <PatientAppointmentModal
                    selectedTime={selectedTime}
                    selectedDate={selectedDate}
                    selectedService={selectedService}
                    selectedDoctor={selectedDoctor}
                    patientName={patientName}
                    setPatientName={setPatientName}
                    isSaving={isSaving}
                    bookingError={bookingError}
                    onClose={handleCloseModal}
                    onConfirm={handleConfirm}
                />
            )}

            {isConfirmed && (
                <div className="appointment-modal-overlay">

                    <div className="appointment-modal success-modal">

                        <div className="success-icon">
                            ✓
                        </div>

                        <h2>Appointment Confirmed!</h2>

                        <p>
                            Your appointment has been successfully confirmed.
                        </p>

                        <button
                            className="modal-confirm"
                            onClick={() => setIsConfirmed(false)}
                        >
                            Done
                        </button>

                    </div>

                </div>
            )}

        </main>
    );
};

export default PatientAvailabilityPage;