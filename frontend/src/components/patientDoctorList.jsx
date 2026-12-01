const PatientDoctorList = ({
    slots,
    selectedDoctor,
    setSelectedDoctor
}) => {

    // Build a doctor list from the slot availability returned by the backend
    const doctors = [];

    slots.forEach((slot) => {

        const existingDoctor = doctors.find(
            (doctor) => doctor.name === slot.doctor_name
        );

        if (!existingDoctor) {
            doctors.push({
                name: slot.doctor_name,
                specialization: "Health Center Doctor",
                nextOpen:
                    String(slot.available_date).slice(0, 10) +
                    " · " + String(slot.start_time).slice(0, 5),
                initials: String(slot.doctor_name)
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2)
            });
        }
    });

    return (
        <section className="doctor-card">

            <h3>Doctor</h3>

            <div className="doctor-list">

                {doctors.map((doctor) => (

                    <button
                        key={doctor.name}
                        className={
                            selectedDoctor === doctor.name
                                ? "doctor-item active"
                                : "doctor-item"
                        }
                        onClick={() => {
                            setSelectedDoctor(doctor.name);
                        }}
                    >

                        <div className="doctor-initials">
                            {doctor.initials}
                        </div>

                        <div className="doctor-information">

                            <h4>{doctor.name}</h4>

                            <p>{doctor.specialization}</p>

                            <span>
                                Next open: {doctor.nextOpen}
                            </span>

                        </div>

                        {selectedDoctor === doctor.name && (
                            <span className="doctor-check">
                                ✓
                            </span>
                        )}

                    </button>

                ))}

                {doctors.length === 0 && (
                    <p>No doctors with available schedules.</p>
                )}

            </div>

        </section>
    );
};

export default PatientDoctorList;