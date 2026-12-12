import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { MasjidModel } from "../masjid/masjid.model";
import { MusolliModel } from "../musolli/musolli.model";
import {
  IMasjidPrizeSummary,
  IPrize,
  IUpsertMasjidPrizesPayload,
  PrizePosition,
} from "./prize.interface";
import { PrizeModel } from "./prize.model";

const MAX_PRIZES_PER_MASJID = 3;

class Service {
  private async ensureMasjidExists(masjidId: string): Promise<Types.ObjectId> {
    if (!Types.ObjectId.isValid(masjidId)) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid masjid ID");
    }
    const exists = await MasjidModel.exists({ _id: masjidId });
    if (!exists) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Masjid not found");
    }
    return new Types.ObjectId(masjidId);
  }

  private async ensureMusolliBelongsToMasjid(
    masjidId: Types.ObjectId,
    musolliId?: number | null
  ): Promise<void> {
    if (musolliId === undefined || musolliId === null) return;
    const exists = await MusolliModel.exists({
      masjid_id: masjidId,
      musolli_id: musolliId,
    });
    if (!exists) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        `Musolli ID ${musolliId} does not belong to this masjid`
      );
    }
  }

  private formatPrizeResponse(doc: {
    _id: Types.ObjectId;
    masjid_id: Types.ObjectId | IMasjidPrizeSummary;
    position: PrizePosition;
    title: string;
    description?: string;
    winner_musolli_id?: number | null;
  }): IPrize {
    const isPopulatedMasjid =
      typeof doc.masjid_id === "object" &&
      doc.masjid_id !== null &&
      "name" in doc.masjid_id;

    return {
      _id: doc._id,
      masjid_id: isPopulatedMasjid
        ? (doc.masjid_id as IMasjidPrizeSummary)._id
        : (doc.masjid_id as Types.ObjectId),
      ...(isPopulatedMasjid
        ? { masjid: doc.masjid_id as IMasjidPrizeSummary }
        : {}),
      position: doc.position,
      title: doc.title,
      description: doc.description || "",
      winner_musolli_id: doc.winner_musolli_id ?? null,
    };
  }

  async createPrize(payload: {
    masjid_id: string;
    position: PrizePosition;
    title: string;
    description?: string;
    winner_musolli_id?: number | null;
  }): Promise<IPrize> {
    const masjidObjectId = await this.ensureMasjidExists(payload.masjid_id);
    await this.ensureMusolliBelongsToMasjid(
      masjidObjectId,
      payload.winner_musolli_id
    );

    const existingPrizes = await PrizeModel.find({ masjid_id: masjidObjectId })
      .select("position")
      .lean();

    if (existingPrizes.length >= MAX_PRIZES_PER_MASJID) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        "Maximum 3 prizes (1st, 2nd, 3rd) are allowed per masjid"
      );
    }

    if (existingPrizes.some((item) => item.position === payload.position)) {
      throw new ApiError(
        HttpStatusCode.CONFLICT,
        `Prize for position ${payload.position} already exists for this masjid`
      );
    }

    const created = await PrizeModel.create({
      masjid_id: masjidObjectId,
      position: payload.position,
      title: payload.title.trim(),
      ...(payload.description !== undefined
        ? { description: payload.description.trim() }
        : {}),
      winner_musolli_id: payload.winner_musolli_id ?? null,
    });

    return this.formatPrizeResponse(created);
  }

  async upsertMasjidPrizes(
    payload: IUpsertMasjidPrizesPayload
  ): Promise<IPrize[]> {
    const masjidObjectId = await this.ensureMasjidExists(payload.masjid_id);

    for (const item of payload.prizes) {
      await this.ensureMusolliBelongsToMasjid(
        masjidObjectId,
        item.winner_musolli_id
      );
    }

    const keepPositions = payload.prizes.map((item) => item.position);
    await PrizeModel.deleteMany({
      masjid_id: masjidObjectId,
      position: { $nin: keepPositions },
    });

    if (payload.prizes.length > 0) {
      await PrizeModel.bulkWrite(
        payload.prizes.map((item) => ({
          updateOne: {
            filter: { masjid_id: masjidObjectId, position: item.position },
            update: {
              $set: {
                title: item.title.trim(),
                description: (item.description || "").trim(),
                winner_musolli_id: item.winner_musolli_id ?? null,
              },
            },
            upsert: true,
          },
        }))
      );
    }

    const prizes = await PrizeModel.find({ masjid_id: masjidObjectId })
      .sort({ position: 1 })
      .lean();

    return prizes.map((doc) => this.formatPrizeResponse(doc));
  }

  async getPrizesByMasjidId(masjidId: string): Promise<IPrize[]> {
    const masjidObjectId = await this.ensureMasjidExists(masjidId);

    const prizes = await PrizeModel.find({ masjid_id: masjidObjectId })
      .populate("masjid_id", "name address city country")
      .sort({ position: 1 })
      .lean();

    return prizes.map((doc) => this.formatPrizeResponse(doc));
  }

  async getPrizeById(id: string): Promise<IPrize> {
    if (!Types.ObjectId.isValid(id)) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid prize ID");
    }

    const prize = await PrizeModel.findById(id)
      .populate("masjid_id", "name address city country")
      .lean();

    if (!prize) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Prize not found");
    }

    return this.formatPrizeResponse(prize);
  }

  async updatePrize(
    id: string,
    payload: {
      position?: PrizePosition;
      title?: string;
      description?: string | null;
      winner_musolli_id?: number | null;
    }
  ): Promise<IPrize> {
    if (!Types.ObjectId.isValid(id)) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid prize ID");
    }

    const existing = await PrizeModel.findById(id);
    if (!existing) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Prize not found");
    }

    if (
      payload.position !== undefined &&
      payload.position !== existing.position
    ) {
      const duplicate = await PrizeModel.exists({
        masjid_id: existing.masjid_id,
        position: payload.position,
        _id: { $ne: existing._id },
      });
      if (duplicate) {
        throw new ApiError(
          HttpStatusCode.CONFLICT,
          `Prize for position ${payload.position} already exists for this masjid`
        );
      }
    }

    if (payload.winner_musolli_id !== undefined) {
      await this.ensureMusolliBelongsToMasjid(
        existing.masjid_id,
        payload.winner_musolli_id
      );
    }

    const updateFields: Record<string, unknown> = {};
    if (payload.position !== undefined) {
      updateFields.position = payload.position;
    }
    if (payload.title !== undefined) {
      updateFields.title = payload.title.trim();
    }
    if (payload.description !== undefined) {
      updateFields.description = (payload.description || "").trim();
    }
    if (payload.winner_musolli_id !== undefined) {
      updateFields.winner_musolli_id = payload.winner_musolli_id;
    }

    const updated = await PrizeModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    );

    if (!updated) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Prize not found");
    }

    return this.formatPrizeResponse(updated);
  }

  async deletePrize(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid prize ID");
    }
    const deleted = await PrizeModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Prize not found");
    }
  }
}

export const PrizeService = new Service();
