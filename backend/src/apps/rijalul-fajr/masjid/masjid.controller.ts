import BaseController from "@/shared/baseController";
import { MasjidService } from "./masjid.service";

class Controller extends BaseController {
  create = this.catchAsync(async (req, res) => {
    const masjid = await MasjidService.createMasjid(req.body);
    this.sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Masjid created successfully",
      data: masjid,
    });
  });

  LoginToMasjid = this.catchAsync(async (req, res) => {
    const { id, password } = req.body;
    const masjid = await MasjidService.LoginToMasjid(id, password);
    this.sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Masjid retrieved successfully",
      data: masjid,
    });
  });

  getMasjidById = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    const masjid = await MasjidService.getMasjidById(id);
    this.sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Masjid retrieved successfully",
      data: masjid,
    });
  });

  updateMasjidByLoginId = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    const masjid = await MasjidService.updateMasjidByLoginId(id, req.body);
    this.sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Masjid updated successfully",
      data: masjid,
    });
  });
}

export const MasjidController = new Controller();
