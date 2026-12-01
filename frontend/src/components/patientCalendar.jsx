import { useState } from "react";

const PatientCalendar = ({
    slots,
    selectedDate,
    setSelectedDate,
    selectedDoctor,
    selectedService
}) => {

    const months = [
        { name: "November", year: 2026, month: 10 },
        { name: "December", year: 2026, month: 11 },
        { name: "January", year: 2027, month: 0 },
        { name: "February", year: 2027, month: 1 },
        { name: "March", year: 2027, month: 2 },
        { name: "April", year: 2027, month: 3 },
        { name: "May", year: 2027, month: 4 },
        { name: "June", year: 2027, month: 5 },
        { name: "July", year: 2027, month: 6 },
        { name: "August", year: 2027, month: 7 },
        { name: "September", year: 2027, month: 8 },
        { name: "October", year: 2027, month: 9 },
        { name: "November", year: 2027, month: 10 },
        { name: "December", year: 2027, month: 11 }
    ];

    const [monthIndex, setMonthIndex] = useState(0);

    // Get today's date
    const today = new Date();

    const todayString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    // Check if the date is already past
    const isPastDate = (dateString) => {
        return dateString < todayString;
    };

    const currentMonth = months[monthIndex];

    const firstDay = new Date(
        currentMonth.year,
        currentMonth.month,
        1
    ).getDay();

    const totalDays = new Date(
        currentMonth.year,
        currentMonth.month + 1,
        0
    ).getDate();

    // Match service with database service ID
    const serviceIds = {
        "General Consultation": 1,
        "Dental Services": 2,
        "Maternal Care": 3,
        "Immunization": 4
    };

    const selectedServiceId = serviceIds[selectedService];

    const days = [];

    for (let i = 0; i < firstDay; i++) {
        days.push({ date: "", dateString: "", status: "Blank", slots: "" });
    }

    for (let i = 1; i <= totalDays; i++) {

        let dayStatus = "Off";
        let daySlots = "";

        const dateString =
            currentMonth.year + "-" +
            String(currentMonth.month + 1).padStart(2, "0") + "-" +
            String(i).padStart(2, "0");

        // Get slots for this date, doctor and service
        const dateSlots = slots.filter((slot) =>
            String(slot.available_date).slice(0, 10) === dateString &&
            slot.doctor_name === selectedDoctor &&
            Number(slot.service_id) === selectedServiceId
        );

        // Count available slots
        const openSlots = dateSlots.filter(
            (slot) => slot.status === "Available"
        ).length;

        if (openSlots > 0) {
            dayStatus = openSlots <= 2 ? "Few Left" : "Open";
            daySlots = openSlots + " open";
        }

        days.push({
            date: i,
            dateString: dateString,
            status: dayStatus,
            slots: daySlots
        });
    }

    const changeMonth = (newIndex) => {
        setMonthIndex(newIndex);
        setSelectedDate("");
    };

    const selectDate = (day) => {

        if (day.status === "Off" || day.status === "Blank") {
            return;
        }

        setSelectedDate(day.dateString);
    };

    return (
        <section className="calendar-card">

            <div className="calendar-header">
                <h3>{currentMonth.name} {currentMonth.year}</h3>

                <div className="calendar-navigation">
                    <button
                        className="month-arrow"
                        disabled={monthIndex === 0}
                        onClick={() => changeMonth(monthIndex - 1)}
                    >
                        ‹
                    </button>

                    <button
                        className="month-arrow"
                        disabled={monthIndex === months.length - 1}
                        onClick={() => changeMonth(monthIndex + 1)}
                    >
                        ›
                    </button>
                </div>
            </div>

            <div className="calendar-weekdays">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
            </div>

            <div className="calendar-days">
                {days.map((day, index) => (
                    <button
                        key={index}
                        disabled={
                            day.status === "Off" ||
                            day.status === "Blank" ||
                            isPastDate(day.dateString)
                        }
                        className={
                            day.status === "Blank"
                                ? "calendar-day blank"
                                : selectedDate === day.dateString
                                ? "calendar-day selected"
                                : day.status === "Few Left"
                                ? "calendar-day few-left"
                                : day.status === "Off"
                                ? "calendar-day off"
                                : "calendar-day"
                        }
                        onClick={() => selectDate(day)}
                    >
                        <strong>{day.date}</strong>
                        <span>{day.slots}</span>
                    </button>
                ))}
            </div>

            <div className="calendar-legend">
                <span>□ Open</span>
                <span>🟨 Few Left</span>
                <span>▧ Full</span>
                <span>🟦 Selected</span>
            </div>

        </section>
    );
};

export default PatientCalendar;