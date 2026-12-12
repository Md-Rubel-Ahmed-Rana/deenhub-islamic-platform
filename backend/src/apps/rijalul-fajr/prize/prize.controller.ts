import BaseController from "@/shared/baseController";
import { HttpStatusCode } from "@/lib/httpStatus";
import { PrizeService } from "./prize.service";

class Controller extends BaseController {
  createPrize = this.catchAsync(async (req, res) => {
    const prize = await PrizeService.createPrize(req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: "Prize created successfully",
      data: prize,
    });
  });

  upsertMasjidPrizes = this.catchAsync(async (req, res) => {
    const prizes = await PrizeService.upsertMasjidPrizes(req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Masjid prizes saved successfully",
      data: prizes,
    });
  });

  getPrizesByMasjid = this.catchAsync(async (req, res) => {
    const masjid_id = (req.params.masjid_id || req.query.masjid_id) as string;
    const prizes = await PrizeService.getPrizesByMasjidId(masjid_id);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Prizes retrieved successfully",
      data: prizes,
    });
  });

  getPrizeById = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    const prize = await PrizeService.getPrizeById(id);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Prize retrieved successfully",
      data: prize,
    });
  });

  updatePrize = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    const prize = await PrizeService.updatePrize(id, req.body);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Prize updated successfully",
      data: prize,
    });
  });

  deletePrize = this.catchAsync(async (req, res) => {
    const { id } = req.params;
    await PrizeService.deletePrize(id);
    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Prize deleted successfully",
    });
  });
}

export const PrizeController = new Controller();
