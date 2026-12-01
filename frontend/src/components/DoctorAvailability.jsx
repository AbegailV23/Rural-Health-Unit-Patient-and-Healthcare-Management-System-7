import { useEffect, useState } from "react";
import "../DoctorAppointment.css";

// WBS 1.2.1 – Manage Doctor Availability
// All calls go to the protected doctor API. The cookie is sent with each request.
const DOCTOR_AVAILABILITY_API_URL = "http://localhost:3000/availability/doctor";

// WBS 1.2.1 – Manage Doctor Availability
// Builds today's date locally as YYYY-MM-DD for the date input.
const getTodayString = () => {
    const today = new Date();

    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
};

// WBS 1.2.1 – Manage Doctor Availability
// One simple helper reads the JSON and shows a clear error message.
const doctorAvailabilityRequest = async (path, options = {}) => {
    let response;

    try {
        response = await fetch(
            DOCTOR_AVAILABILITY_API_URL + path,
            {
                ...options,
                credentials: "include"
            }
        );
    } catch {
        throw new Error("Unable to connect to the availability API.");
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Unable to complete the request.");
    }

    return data;
};

// WBS 1.2.1 – Manage Doctor Availability
// Load the logged-in doctor's own schedules.
const loadDoctorAvailability = async () => {
    return await doctorAvailabilityRequest("");
};

// WBS 1.2.1 – Manage Doctor Availability
// Load the services used by the add/edit form.
const loadDoctorServices = async () => {
    return await doctorAvailabilityRequest("/health-services");
};

// WBS 1.2.1 – Manage Doctor Availability
// Empty form values are kept in one place so Cancel can reuse them.
const emptyForm = {
    service_id: "",
    available_date: "",
    start_time: "",
    end_time: "",
    status: "Available"
};

// WBS 1.2.2 – Display Available Schedules
// Keep only open slots for the read-only available schedules section.
const getAvailableSchedules = (schedules) => {
    if (!Array.isArray(schedules)) {
        return [];
    }

    return schedules.filter((item) => item.status === "Available");
};

const DoctorAvailability = () => {

    const [availability, setAvailability] = useState([]);
    const [healthServices, setHealthServices] = useState([]);

    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [notice, setNotice] = useState("");
    const [noticeType, setNoticeType] = useState("");

    // WBS 1.2.2 – Display Available Schedules
    // This list is refreshed from the same WBS 1.2.1 API after every change.
    const availableSchedules = getAvailableSchedules(availability);

    // WBS 1.2.1 – Manage Doctor Availability
    // Load schedules and services when the page opens.
    useEffect(() => {
        loadDoctorAvailability()
            .then((rows) => {
                setAvailability(Array.isArray(rows) ? rows : []);
            })
            .catch((error) => {
                setNotice(error.message);
                setNoticeType("error");
            });

        loadDoctorServices()
            .then((rows) => {
                setHealthServices(Array.isArray(rows) ? rows : []);
            })
            .catch((error) => {
                setNotice(error.message);
                setNoticeType("error");
            });
    }, []);

    // WBS 1.2.1 – Manage Doctor Availability
    // Refresh the list after a save, edit, or status change.
    const refreshAvailability = async () => {
        const rows = await loadDoctorAvailability();

        setAvailability(Array.isArray(rows) ? rows : []);
    };

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    // WBS 1.2.1 – Manage Doctor Availability
    // Add a new schedule or update the schedule being edited.
    const handleSubmit = async (event) => {
        event.preventDefault();

        setNotice("");
        setNoticeType("");

        const payload = {
            service_id: Number(formData.service_id),
            available_date: formData.available_date,
            start_time: formData.start_time + ":00",
            end_time: formData.end_time + ":00",
            status: formData.status
        };

        try {
            let data;

            if (editingId) {
                data = await doctorAvailabilityRequest(
                    "/update/" + editingId,
                    {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    }
                );
            } else {
                data = await doctorAvailabilityRequest(
                    "/add",
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    }
                );
            }

            setNotice(data.message);
            setNoticeType("success");
            setFormData(emptyForm);
            setEditingId(null);

            await refreshAvailability();

        } catch (error) {
            setNotice(error.message);
            setNoticeType("error");
        }
    };

    // WBS 1.2.1 – Manage Doctor Availability
    // Put an existing schedule into the form for editing.
    const handleEdit = (item) => {
        setEditingId(item.id);

        setFormData({
            service_id: item.service_id || "",
            available_date: String(item.available_date).slice(0, 10),
            start_time: String(item.start_time).slice(0, 5),
            end_time: String(item.end_time).slice(0, 5),
            status: item.status
        });

        setNotice("");
        setNoticeType("");
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setNotice("");
        setNoticeType("");
    };

    // WBS 1.2.1 – Manage Doctor Availability
    // Change the status using the values already in the database.
    const handleStatusChange = async (item) => {
        const newStatus = item.status === "Available"
            ? "Unavailable"
            : "Available";

        setNotice("");
        setNoticeType("");

        try {
            const data = await doctorAvailabilityRequest(
                "/status/" + item.id,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            setNotice(data.message);
            setNoticeType("success");

            await refreshAvailability();

        } catch (error) {
            setNotice(error.message);
            setNoticeType("error");
        }
    };

    return (
        <div className="availability-container">

            <h2>Doctor Availability</h2>

            <p className="availability-intro">
                Manage only your own schedules. The Available Schedules
                section shows open slots, while My Schedules keeps every
                status for editing.
            </p>

            {notice && (
                <div className={"availability-message " + noticeType}>
                    {notice}
                </div>
            )}

            {/* WBS 1.2.1 – Manage Doctor Availability */}
            <form onSubmit={handleSubmit}>

                {/* WBS 1.2.1 – Manage Doctor Availability */}
                <label>Health Service</label>

                <select
                    name="service_id"
                    value={formData.service_id}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Health Service</option>

                    {healthServices.map((service) => (
                        <option
                            key={service.service_id}
                            value={service.service_id}
                        >
                            {service.service_name}
                        </option>
                    ))}
                </select>

                <label>Available Date</label>

                <input
                    type="date"
                    name="available_date"
                    value={formData.available_date}
                    onChange={handleChange}
                    min={getTodayString()}
                    required
                />

                <label>Start Time</label>

                <input
                    type="time"
                    name="start_time"
                    value={formData.start_time}
                    onChange={handleChange}
                    required
                />

                <label>End Time</label>

                <input
                    type="time"
                    name="end_time"
                    value={formData.end_time}
                    onChange={handleChange}
                    required
                />

                <label>Status</label>

                <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                >
                    <option value="Available">Available</option>
                    <option value="Unavailable">Unavailable</option>
                </select>

                {/* WBS 1.2.1 – Manage Doctor Availability */}
                <div className="availability-form-actions">

                    <button type="submit">
                        {editingId ? "Update Availability" : "Save Availability"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={handleCancelEdit}
                        >
                            Cancel
                        </button>
                    )}

                </div>

            </form>

            {/* WBS 1.2.2 – Display Available Schedules */}
            <div className="available-schedules-section">

                <div className="availability-section-header">

                    <h3>Available Schedules</h3>

                    <span className="availability-count-badge">
                        {availableSchedules.length} Available
                    </span>

                </div>

                {availableSchedules.length === 0 ? (

                    <div className="availability-empty">
                        No available schedules found.
                    </div>

                ) : (

                    <div className="availability-display-grid">

                        {availableSchedules.map((item) => (
                            <div
                                key={item.id}
                                className="availability-card available-schedule-card"
                            >

                                <div className="availability-card-header">

                                    <strong>
                                        {String(item.available_date).slice(0, 10)}
                                    </strong>

                                    <span className="availability-status available">
                                        {item.status}
                                    </span>

                                </div>

                                <p>
                                    <strong>Doctor:</strong>{" "}
                                    {item.doctor_name}
                                </p>

                                <p>
                                    <strong>Health Service:</strong>{" "}
                                    {item.service_name || "Not assigned"}
                                </p>

                                <p>
                                    <strong>Available Date:</strong>{" "}
                                    {String(item.available_date).slice(0, 10)}
                                </p>

                                <p>
                                    <strong>Start Time:</strong>{" "}
                                    {String(item.start_time).slice(0, 5)}
                                </p>

                                <p>
                                    <strong>End Time:</strong>{" "}
                                    {String(item.end_time).slice(0, 5)}
                                </p>

                                <p>
                                    <strong>Availability Status:</strong>{" "}
                                    {item.status}
                                </p>

                            </div>
                        ))}

                    </div>
                )}

            </div>

            {/* WBS 1.2.1 – Manage Doctor Availability */}
            <h3>My Schedules</h3>

            {availability.length === 0 ? (

                <div className="availability-empty">
                    No availability schedules found.
                </div>

            ) : (

                availability.map((item) => (
                    <div
                        key={item.id}
                        className="availability-card"
                    >

                        <div className="availability-card-header">

                            <strong>
                                {String(item.available_date).slice(0, 10)}
                            </strong>

                            <span
                                className={
                                    item.status === "Available"
                                        ? "availability-status available"
                                        : "availability-status unavailable"
                                }
                            >
                                {item.status}
                            </span>

                        </div>

                        <p>
                            <strong>Service:</strong>{" "}
                            {item.service_name || "Not assigned"}
                        </p>

                        <p>
                            <strong>Time:</strong>{" "}
                            {String(item.start_time).slice(0, 5)} - {" "}
                            {String(item.end_time).slice(0, 5)}
                        </p>

                        <p>
                            <strong>Doctor:</strong> {item.doctor_name}
                        </p>

                        <div className="availability-card-actions">

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => handleEdit(item)}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                onClick={() => handleStatusChange(item)}
                            >
                                {item.status === "Available"
                                    ? "Set Unavailable"
                                    : "Set Available"}
                            </button>

                        </div>

                    </div>
                ))
            )}

        </div>
    );
};

export default DoctorAvailability;

