
import { useEffect, useState } from "react";
import "../DoctorAppointment.css";

// WBS 1.2.1 – Manage Doctor Availability
const DOCTOR_AVAILABILITY_API_URL = "http://localhost:3000/availability/doctor";

const getTodayString = () => {
    const today = new Date();

    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
};

// WBS 1.2.1 – API REQUEST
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

// WBS 1.2.1 – LOAD DOCTOR SCHEDULES
const loadDoctorAvailability = async () => {
    return await doctorAvailabilityRequest("");
};

// WBS 1.2.1 – LOAD HEALTH SERVICES
const loadDoctorServices = async () => {
    return await doctorAvailabilityRequest("/health-services");
};

// WBS 1.2.1 – EMPTY FORM
const emptyForm = {
    service_id: "",
    available_date: "",
    start_time: "",
    end_time: "",
    status: "Available"
};

const DoctorAvailability = () => {
    const [availability, setAvailability] = useState([]);
    const [healthServices, setHealthServices] = useState([]);

    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [notice, setNotice] = useState("");
    const [noticeType, setNoticeType] = useState("");

    // WBS 1.2.1 – LOAD DATABASE RECORDS
    useEffect(() => {
        const loadData = async () => {
            try {
                const [schedules, services] = await Promise.all([
                    loadDoctorAvailability(),
                    loadDoctorServices()
                ]);

                console.log("Doctor schedules:", schedules);
                console.log("Health services:", services);

                setAvailability(
                    Array.isArray(schedules) ? schedules : []
                );

                setHealthServices(
                    Array.isArray(services) ? services : []
                );

                setNotice("");
                setNoticeType("");
            } catch (error) {
                console.error("Doctor Availability Loading Error:", error);
                setNotice(error.message);
                setNoticeType("error");
            }
        };

        loadData();
    }, []);

    // WBS 1.2.1 – REFRESH SCHEDULES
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

    // WBS 1.2.1 – ADD OR UPDATE SCHEDULE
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
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(payload)
                    }
                );
            } else {
                data = await doctorAvailabilityRequest(
                    "/add",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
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

    // WBS 1.2.1 – EDIT SCHEDULE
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

    // WBS 1.2.1 – CANCEL EDIT
    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setNotice("");
        setNoticeType("");
    };

    // WBS 1.2.1 – CHANGE SCHEDULE STATUS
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
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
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
                Manage only your own schedules. Dates, times, services,
                and status are saved to the health center database.
            </p>

            {notice && (
                <div className={"availability-message " + noticeType}>
                    {notice}
                </div>
            )}

            <form onSubmit={handleSubmit}>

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

                <div className="availability-form-actions">

                    <button type="submit">
                        {editingId
                            ? "Update Availability"
                            : "Save Availability"}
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
