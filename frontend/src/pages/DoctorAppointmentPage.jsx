import { useState, useEffect } from "react";
import DoctorAppointmentHeader from "../components/DoctorAppointmentHeader";
import DoctorAppointmentList from "../components/DoctorAppointmentList";
import "../DoctorAppointment.css";

// WBS 1.1.1 – Retrieve Appointment Records
// Use localhost so the SameSite=Lax login cookie is sent with the request.
const API_URL = "http://localhost:3000/appointment";

// Reads only the protected doctor endpoint. Network, HTML and JSON errors are
// reported to the caller so the page never turns an API failure into an empty list.
const loadAppointments = async (selectedDate) => {

    const query = selectedDate
        ? `?date=${encodeURIComponent(selectedDate)}`
        : "";

    let response;

    try {
        response = await fetch(`${API_URL}/doctor${query}`, {
            credentials: "include",
            headers: { Accept: "application/json" }
        });
    } catch {
        throw new Error("Unable to connect to the appointment API.");
    }

    // Check the response before parsing: an HTML error page is not valid JSON.
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.toLowerCase().includes("application/json")) {
        throw new Error(
            `Appointment API returned an unexpected response (${response.status}).`
        );
    }

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Appointment API returned invalid JSON.");
    }

    if (!response.ok) {
        throw new Error(
            result.message ||
            result.error ||
            `Unable to retrieve appointment records (${response.status}).`
        );
    }

    if (!Array.isArray(result)) {
        throw new Error("Unexpected response from the appointment API.");
    }

    return result;
};

function DoctorAppointmentPage() {

    const [data, setData] = useState([]);
    const [date, setDate] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        loadAppointments(date)
            .then((rows) => {
                if (!active) return;
                setError("");
                setData(rows);
                setLoading(false);
            })
            .catch((requestError) => {
                if (!active) return;
                console.error(requestError);
                setError(requestError.message);
                setData([]);
                setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [date]);

    return (
        <div className="doctor-appointment-page">

            <DoctorAppointmentHeader />

            <div className="appointment-date-filter">

                <label htmlFor="appointment-date">Select Appointment Date:</label>

                <input
                    id="appointment-date"
                    type="date"
                    value={date}
                    onChange={(e) => {
                        setError("");
                        setLoading(true);
                        setDate(e.target.value);
                    }}
                />

                <button type="button" onClick={() => {
                    setError("");
                    setLoading(true);
                    setDate("");
                }}>
                    Show All
                </button>

            </div>

            {loading ? (

                <div className="appointment-loading">Loading appointments...</div>

            ) : error ? (

                <div className="appointment-error" role="alert">
                    {error}
                </div>

            ) : (

                <DoctorAppointmentList data={data} />

            )}

        </div>
    );
}

export default DoctorAppointmentPage;
