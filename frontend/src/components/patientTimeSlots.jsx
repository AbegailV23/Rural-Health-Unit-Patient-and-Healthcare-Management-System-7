const PatientTimeSlots = ({
    slots,
    lastUpdated,
    onRefresh,
    selectedTime,
    setSelectedTime,
    setSelectedStartTime,
    selectedDate,
    selectedService,
    selectedDoctor,
    selectedScheduleId,
    setSelectedScheduleId,
    onContinue
}) => {

    // Match service with database service ID
    const serviceIds = {
        "General Consultation": 1,
        "Dental Services": 2,
        "Maternal Care": 3,
        "Immunization": 4
    };

    const selectedServiceId = serviceIds[selectedService];

    // Filter slots based on selected date, doctor, and service
    const filteredSlots = slots.filter((slot) =>
        String(slot.available_date).slice(0, 10) === selectedDate &&
        slot.doctor_name === selectedDoctor &&
        Number(slot.service_id) === selectedServiceId
    );

    // Count available slots
    const openCount = filteredSlots.filter(
        (slot) => slot.status === "Available"
    ).length;

    // Count occupied slots
    const bookedSlots = filteredSlots.filter(
        (slot) => slot.status === "Occupied"
    );

    // Convert backend time into readable format
    const formatTime = (time) => {
        const parts = time.split(":");

        const hour = Number(parts[0]);
        const minutes = parts[1];

        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;

        return displayHour + ":" + minutes + " " + period;
    };

    // Check that the selected slot is still available
    const hasValidSelection = filteredSlots.some(
        (slot) =>
            Number(slot.doctor_availability_id) === Number(selectedScheduleId) &&
            formatTime(slot.start_time) === selectedTime &&
            slot.status === "Available"
    );

    // Display appointment slots
    const displaySlots = () => {
        return filteredSlots.map((slot) => {

            const isBooked = slot.status === "Occupied";
            const time = formatTime(slot.start_time);

            return (
                <button
                    key={slot.doctor_availability_id + "-" + slot.start_time}
                    disabled={isBooked}
                    className={
                        isBooked
                            ? "time-slot booked"
                            : selectedTime === time &&
                              Number(selectedScheduleId) ===
                                Number(slot.doctor_availability_id)
                            ? "time-slot selected"
                            : "time-slot"
                    }
                    onClick={() => {
                        setSelectedTime(time);
                        setSelectedStartTime(slot.start_time);
                        setSelectedScheduleId(slot.doctor_availability_id);
                    }}
                >
                    <strong>{time}</strong>

                    <span>
                        {isBooked ? "Occupied" : "Available"}
                    </span>
                </button>
            );
        });
    };

    const dateParts = selectedDate
        ? selectedDate.split("-")
        : [];

    const displayDate = selectedDate
        ? new Date(
            Number(dateParts[0]),
            Number(dateParts[1]) - 1,
            Number(dateParts[2])
        ).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric"
        })
        : "Select an appointment date";

    return (
        <section className="time-slots-card">

            <div className="time-slots-content">

                <div className="availability-header">

                    <div>
                        <p className="available-label">
                            Available times
                        </p>

                        <h2>{displayDate}</h2>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={onRefresh}
                    >
                        ↻ Refresh
                    </button>

                </div>

                <p className="time-subtitle">
                    {selectedService} · {selectedDoctor || "Select a doctor"}
                </p>

                <div className="slot-summary">

                    <span>
                        <strong>{openCount}</strong> open
                    </span>

                    <span>
                        <strong>{bookedSlots.length}</strong> booked
                    </span>

                    <span>
                        1-hour visits
                    </span>

                </div>

                <p className="last-updated">
                    Last updated: {lastUpdated} · refreshes every 10 seconds
                </p>

                <h4>Appointment Slots</h4>

                <div className="time-grid">

                    {displaySlots()}

                    {filteredSlots.length === 0 && (
                        <p>
                            No available slots for the selected date,
                            doctor, and service.
                        </p>
                    )}

                </div>

                <div className="time-legend">
                    <span>□ Open</span>
                    <span>▧ Occupied (not selectable)</span>
                    <span>🟦 Your selection</span>
                </div>

            </div>

            <div className="time-slots-footer">

                <div>

                    <strong>
                        {selectedTime
                            ? selectedTime
                            : "No time selected yet"}
                    </strong>

                    <p>
                        {selectedTime
                            ? "Your selected appointment time."
                            : "Choose an open slot to continue."}
                    </p>

                </div>

                <button
                    disabled={
                        !selectedTime ||
                        !selectedDate ||
                        !selectedScheduleId ||
                        !hasValidSelection
                    }
                    onClick={onContinue}
                >
                    Continue
                </button>

            </div>

        </section>
    );
};

export default PatientTimeSlots;