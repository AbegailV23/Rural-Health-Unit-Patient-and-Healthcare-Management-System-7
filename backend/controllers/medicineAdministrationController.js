import * as medicineAdministrationService from "../services/medicineAdministrationService.js";

// WBS 4.2.1 – Record Patient Medicine Administration
export async function getPatients(req, res) {
    try {
        const patients = await medicineAdministrationService.fetchPatients();

        res.status(200).json(patients);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}

// WBS 4.2.2 – Retrieve and display medicine administration records.
export async function getRecords(req, res) {
    try {
        const records = await medicineAdministrationService.fetchRecords(req.query);

        res.status(200).json(records);
    } catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
}

export async function saveAdministration(req, res) {
    try {
        await medicineAdministrationService.recordMedicineAdministration(
            req.body,
            req.user.user_id
        );

        res.status(201).json({
            message: "Medicine administration recorded successfully."
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
}