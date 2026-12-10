import { Request, Response } from "express";
import { RijalulFazrService } from "./rijalul-fazr.service";

const getPublicResult = async (req: Request, res: Response) => {
  try {
    const syncId = (req.query.syncId as string) || undefined;
    const data = await RijalulFazrService.getResultSummary(syncId);
    res.status(200).json({
      success: true,
      message: "Rijalul Fajr result fetched successfully",
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch result",
    });
  }
};

const getPublicAttendanceByDate = async (req: Request, res: Response) => {
  try {
    const date = (req.query.date as string) || "15/12/2026";
    const syncId = (req.query.syncId as string) || undefined;
    const data = await RijalulFazrService.getAttendanceByDate(date, syncId);
    res.status(200).json({
      success: true,
      message: "Attendance fetched successfully",
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch attendance",
    });
  }
};

const addMusolli = async (req: Request, res: Response) => {
  try {
    const { name, fatherName, age, syncId } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Musolli name is required",
      });
    }

    const data = await RijalulFazrService.addMusolli({
      syncId,
      name,
      fatherName,
      age: age !== undefined && age !== "" ? Number(age) : null,
    });

    return res.status(201).json({
      success: true,
      message: "Musolli added successfully",
      data,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to add musolli",
    });
  }
};

const updateMusolli = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, fatherName, age, isActive, syncId } = req.body;

    const data = await RijalulFazrService.updateMusolli(id, {
      syncId,
      name,
      fatherName,
      age: age !== undefined && age !== "" ? Number(age) : age,
      isActive,
    });

    return res.status(200).json({
      success: true,
      message: "Musolli updated successfully",
      data,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "Failed to update musolli",
    });
  }
};

const removeMusolli = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const syncId = (req.query.syncId as string) || (req.body?.syncId as string);

    const data = await RijalulFazrService.removeMusolli(id, syncId);
    return res.status(200).json({
      success: true,
      message: "Musolli removed successfully",
      data,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error?.message || "Failed to remove musolli",
    });
  }
};

const updateAttendance = async (req: Request, res: Response) => {
  try {
    const { syncId, date, musolliId, fajr, esha } = req.body;
    if (!musolliId) {
      return res.status(400).json({
        success: false,
        message: "musolliId is required",
      });
    }

    const data = await RijalulFazrService.updateSingleAttendance({
      syncId,
      date,
      musolliId,
      fajr,
      esha,
    });

    return res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      data,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update attendance",
    });
  }
};

const bulkAttendance = async (req: Request, res: Response) => {
  try {
    const { syncId, date, prayer, status } = req.body;
    if (!prayer || !["fajr", "esha"].includes(prayer)) {
      return res.status(400).json({
        success: false,
        message: "prayer must be 'fajr' or 'esha'",
      });
    }

    const data = await RijalulFazrService.bulkUpdateAttendance({
      syncId,
      date,
      prayer,
      status: status ?? "present",
    });

    return res.status(200).json({
      success: true,
      message: "Bulk attendance updated successfully",
      data,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error?.message || "Failed to update bulk attendance",
    });
  }
};

export const RijalulFazrController = {
  getPublicResult,
  getPublicAttendanceByDate,
  addMusolli,
  updateMusolli,
  removeMusolli,
  updateAttendance,
  bulkAttendance,
};
