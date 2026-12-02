import * as medicineModel from "../models/medicineModel.js";
import ValidationError from "../utils/ValidationError.js";

// WBS 4.1.2 – Monitor Medicine Stock Availability
// Stock status is calculated from the quantity already stored in the medicine table.
function getStockStatus(quantity) {
    const value = Number(quantity);

    if (value === 0) {
        return "Out of Stock";
    }

    if (value <= 10) {
        return "Low Stock";
    }

    return "Available";
}

export async function fetchAllMedicines() {
    const medicines = await medicineModel.fetchAllMedicines();

    return medicines.map((medicine) => {
        medicine.stock_status = getStockStatus(medicine.quantity);
        return medicine;
    });
}

export async function createMedicine(medicine) {
    const { name, category, quantity, expiration, description } = medicine;

    if (!name || !category || quantity === "" || quantity === undefined || !expiration) {
        throw new ValidationError("Please complete all required fields.", 400);
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
        throw new ValidationError("Quantity must be a non-negative whole number.", 400);
    }

    return await medicineModel.insertMedicine({
        name,
        category,
        quantity: Number(quantity),
        expiration,
        description: description || ""
    });
}

export async function editMedicine(id, medicine) {
    const existingMedicine = await medicineModel.findMedicineById(id);

    if (existingMedicine.length === 0) {
        throw new ValidationError("Medicine not found.", 404);
    }

    const { name, category, quantity, expiration, description } = medicine;

    if (!name || !category || quantity === "" || quantity === undefined || !expiration) {
        throw new ValidationError("Please complete all required fields.", 400);
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
        throw new ValidationError("Invalid medicine quantity.", 400);
    }

    return await medicineModel.updateMedicine(id, {
        name,
        category,
        quantity: Number(quantity),
        expiration,
        description: description || ""
    });
}

export async function editQuantity(id, quantity) {
    const existingMedicine = await medicineModel.findMedicineById(id);

    if (existingMedicine.length === 0) {
        throw new ValidationError("Medicine not found.", 404);
    }

    if (
        quantity === undefined ||
        quantity === null ||
        (typeof quantity !== "number" && typeof quantity !== "string") ||
        String(quantity).trim() === "" ||
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < 0
    ) {
        throw new ValidationError("Invalid medicine quantity.", 400);
    }

    return await medicineModel.updateMedicineQuantity(id, Number(quantity));
}

export async function removeMedicine(id) {
    const existingMedicine = await medicineModel.findMedicineById(id);

    if (existingMedicine.length === 0) {
        throw new ValidationError("Medicine not found.", 404);
    }

    return await medicineModel.deleteMedicine(id);
}