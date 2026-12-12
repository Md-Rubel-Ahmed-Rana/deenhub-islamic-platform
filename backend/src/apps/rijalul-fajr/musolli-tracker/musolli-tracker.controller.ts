import BaseController from "@/shared/baseController";
import { HttpStatusCode } from "@/lib/httpStatus";
import { MusolliTrackerService } from "./musolli-tracker.service";

class Controller extends BaseController {
  trackMusolliById = this.catchAsync(async (req, res) => {
    const { musolli_id } = req.params;
    const { masjid_id, from_date, to_date } = req.query as {
      masjid_id?: string;
      from_date?: string;
      to_date?: string;
    };

    const data = await MusolliTrackerService.trackMusolliById({
      musolli_id: Number(musolli_id),
      masjid_id,
      from_date,
      to_date,
    });

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Musolli tracker leaderboard retrieved successfully",
      data,
    });
  });
}

export const MusolliTrackerController = new Controller();
