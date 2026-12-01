// WBS 1.1.2 – Display Appointments
// Displays the appointment records returned by the WBS 1.1.1 backend API.
// The values below come from the database through /appointment/doctor.

// Month names are used to show the date in a friendly way.
const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

// WBS 1.1.2 – Display Appointments
// Converts "2026-12-01" into "December 1, 2026".
const formatDate = (value) => {
    if (!value) {
        return "-";
    }

    const parts = value.split("-");

    if (parts.length !== 3) {
        return value;
    }

    const monthName = monthNames[Number(parts[1]) - 1];

    if (!monthName) {
        return value;
    }

    return `${monthName} ${Number(parts[2])}, ${parts[0]}`;
};

// WBS 1.1.2 – Display Appointments
// Converts "08:00:00" into "8:00 AM".
const formatTime = (value) => {
    if (!value) {
        return "-";
    }

    const parts = value.split(":");

    if (parts.length < 2) {
        return value;
    }

    const hour = Number(parts[0]);
    const minutes = parts[1];
    const suffix = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;

    return `${displayHour}:${minutes} ${suffix}`;
};

// WBS 1.1.2 – Display Appointments
// Only show the Patient ID when the API provides a real value.
const hasPatientId = (value) => {
    return value !== null && value !== undefined && value !== "";
};

const DoctorAppointmentList = ({ data = [] }) => {

    return (
        <section className="doctor-appointment-list">

            <div className="appointment-list-header">

                <div>
                    <span className="appointment-list-kicker">
                        Doctor Dashboard
                    </span>

                    <h2>Appointment List</h2>

                    <p>
                        Showing {data.length} appointment
                        {data.length === 1 ? "" : "s"} from the health center database.
                    </p>
                </div>

                <span className="appointment-list-badge">
                    Live records
                </span>

            </div>

            {data.length === 0 ? (

                <div className="appointment-empty">
                    No appointment records found.
                </div>

            ) : (

                <div className="appointment-table-container">

                    <div className="appointment-heading">
                        <span>Patient Name</span>
                        <span>Appointment Date</span>
                        <span>Appointment Time</span>
                        <span>Status</span>
                    </div>

                    {data.map((appointment) => {

                        const statusClass = appointment.status === "Scheduled"
                            ? "status-badge scheduled"
                            : "status-badge";

                        return (
                            <div
                                key={appointment.id}
                                className="appointment-item"
                            >

                                <div className="appointment-cell patient-cell">
                                    <span className="patient-avatar">
                                        {String(appointment.patient_name || "?").charAt(0)}
                                    </span>

                                    <div>
                                        <strong>
                                            {appointment.patient_name}
                                        </strong>

                                        {hasPatientId(appointment.patient_id) && (
                                            <small>
                                                Patient ID: {appointment.patient_id}
                                            </small>
                                        )}
                                    </div>
                                </div>

                                <div className="appointment-cell">
                                    <strong>
                                        {formatDate(appointment.appointment_date)}
                                    </strong>

                                    <small>
                                        {appointment.appointment_date}
                                    </small>
                                </div>

                                <div className="appointment-cell">
                                    <strong>
                                        {formatTime(appointment.appointment_time)}
                                    </strong>

                                    <small>
                                        {appointment.appointment_time}
                                    </small>
                                </div>

                                <div className="appointment-cell">
                                    <span className={statusClass}>
                                        {appointment.status}
                                    </span>
                                </div>

                            </div>
                        );
                    })}

                </div>

            )}

        </section>
    );
};

export default DoctorAppointmentList;
