DoctorAppointmentPage.jsx
import { useState, useEffect } from "react";
import DoctorAppointmentHeader from "../components/DoctorAppointmentHeader";
import DoctorAppointmentList from "../components/DoctorAppointmentList";
import "../DoctorAppointment.css";

// WBS 1.1.1 – Retrieve Appointment Records
// Calls the protected doctor API. localhost is used so the SameSite=Lax cookie is sent.
// This helper only returns records; React state is updated in the effect callbacks.
const loadAppointments = async (selectedDate) => {

    let response;

    try {
        // credentials: "include" sends the login cookie with the request.
        response = await fetch(
            `http://localhost:3000/appointment/doctor?date=${selectedDate}`,
            { credentials: "include" }
        );
    } catch {
        throw new Error("Unable to connect to the appointment API.");
    }

    const result = await response.json().catch(() => ({}));

    // Show a clear error instead of "No appointment records found"
    // when authentication fails or the API has a problem.
    if (!response.ok) {
        throw new Error(
            result.message ||
            result.error ||
            "Unable to retrieve appointment records."
        );
    }

    if (!Array.isArray(result)) {
        throw new Error("Unexpected response from the appointment API.");
    }

    return result;
};

// WBS 1.1.2 – Display Appointments
// The records retrieved above are rendered by DoctorAppointmentList.jsx.
function DoctorAppointmentPage() {

    const [data, setData] = useState([]);
    const [date, setDate] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        loadAppointments(date)
            .then((rows) => {
                setError("");
                setData(rows);
            })
            .catch((requestError) => {
                console.log(requestError);
                setError(requestError.message);
            });
    }, [date]);

    return (
        <div className="doctor-appointment-page">

            <DoctorAppointmentHeader />

            <div className="appointment-date-filter">

                <label>Select Appointment Date:</label>

                <input
                    type="date"
                    value={date}
                    onChange={(e) => {
                        setError("");
                        setDate(e.target.value);
                    }}
                />

                <button onClick={() => {
                    setError("");
                    setDate("");
                }}>
                    Show All
                </button>

            </div>

            {error ? (

                <div className="appointment-error">
                    {error}
                </div>

            ) : (

                <DoctorAppointmentList data={data} />

            )}

        </div>
    );
}

export default DoctorAppointmentPage;
