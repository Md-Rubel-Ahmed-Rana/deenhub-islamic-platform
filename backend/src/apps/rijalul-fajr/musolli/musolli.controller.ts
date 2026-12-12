import BaseController from "@/shared/baseController";
import { MusolliService } from "./musolli.service";
import { HttpStatusCode } from "@/lib/httpStatus";
import ApiError from "@/middlewares/error";

class Controller extends BaseController {
  addMusolli = this.catchAsync(async (req, res) => {
    const musolli = await MusolliService.addMusolli(req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: "Musolli added successfully",
      data: musolli,
    });
  });

  getAllMusolliByMasjidId = this.catchAsync(async (req, res) => {
    const { masjid_id } = req.query;
    if (!masjid_id || typeof masjid_id !== "string") {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Masjid ID is required");
    }
    const musollis = await MusolliService.getAllMusolliByMasjidId(masjid_id);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Musollis retrieved successfully",
      data: musollis,
    });
  });

  getMusolliById = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    if (!id || typeof id !== "string") {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Musolli ID is required");
    }
    const musolli = await MusolliService.getMusolliById(Number(id));
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Musolli retrieved successfully",
      data: musolli,
    });
  });

  updateMusolliById = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    if (!id || typeof id !== "string") {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Musolli ID is required");
    }
    const musolli = await MusolliService.updateMusolliById(
      Number(id),
      req.body
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Musolli updated successfully",
      data: musolli,
    });
  });

  deleteMusolliById = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    if (!id || typeof id !== "string") {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Musolli ID is required");
    }
    await MusolliService.deleteMusolliById(Number(id));
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Musolli deleted successfully",
    });
  });

  reorderMusollis = this.catchAsync(async (req, res) => {
    const { masjid_id, ordered_musolli_ids } = req.body;
    const musollis = await MusolliService.reorderMusollis(
      masjid_id,
      ordered_musolli_ids
    );
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Musolli serial order updated successfully",
      data: musollis,
    });
  });
}

export const MusolliController = new Controller();
