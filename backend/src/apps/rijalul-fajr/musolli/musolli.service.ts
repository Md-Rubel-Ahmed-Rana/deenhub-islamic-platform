import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { IMusolli } from "./musolli.interface";
import { MusolliModel } from "./musolli.model";
import { HttpStatusCode } from "@/lib/httpStatus";

class Service {
  // generate 8 digit musolli id
  private generateMusolliId(): number {
    return Math.floor(10000000 + Math.random() * 90000000);
  }

  async addMusolli(musolli: IMusolli): Promise<IMusolli> {
    const musolli_id = this.generateMusolliId();

    let serial = musolli.serial;
    if (!serial || serial <= 0) {
      const lastMusolli = await MusolliModel.findOne({
        masjid_id: musolli.masjid_id,
      })
        .sort({ serial: -1 })
        .select("serial")
        .lean();
      serial = lastMusolli ? lastMusolli.serial + 1 : 1;
    }

    const newMusolli = await MusolliModel.create({
      ...musolli,
      serial,
      is_active: musolli.is_active ?? true,
      musolli_id,
    });
    return {
      masjid_id: newMusolli.masjid_id,
      serial: newMusolli.serial,
      musolli_id: newMusolli.musolli_id,
      name: newMusolli.name,
      father_name: newMusolli.father_name,
      age: newMusolli.age,
      is_active: newMusolli.is_active,
    };
  }

  async getAllMusolliByMasjidId(masjid_id: string): Promise<IMusolli[]> {
    const musollis = await MusolliModel.find({ masjid_id }).sort({ serial: 1 });
    return musollis.map((musolli) => ({
      masjid_id: musolli.masjid_id,
      serial: musolli.serial,
      musolli_id: musolli.musolli_id,
      name: musolli.name,
      father_name: musolli.father_name,
      age: musolli.age,
      is_active: musolli.is_active,
    }));
  }

  async getMusolliById(musolli_id: number): Promise<IMusolli | null> {
    const musolli = await MusolliModel.findOne({ musolli_id });
    if (!musolli) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Musolli not found");
    }

    return {
      masjid_id: musolli.masjid_id,
      serial: musolli.serial,
      musolli_id: musolli.musolli_id,
      name: musolli.name,
      father_name: musolli.father_name,
      age: musolli.age,
      is_active: musolli.is_active,
    };
  }

  async updateMusolliById(
    musolli_id: number,
    musolli: Partial<IMusolli>
  ): Promise<IMusolli | null> {
    const updatedMusolli = await MusolliModel.findOneAndUpdate(
      { musolli_id },
      { $set: musolli },
      { new: true }
    );
    if (!updatedMusolli) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Musolli not found");
    }
    return {
      masjid_id: updatedMusolli.masjid_id,
      serial: updatedMusolli.serial,
      musolli_id: updatedMusolli.musolli_id,
      name: updatedMusolli.name,
      father_name: updatedMusolli.father_name,
      age: updatedMusolli.age,
      is_active: updatedMusolli.is_active,
    };
  }

  async deleteMusolliById(musolli_id: number): Promise<void> {
    const deletedMusolli = await MusolliModel.findOneAndDelete({ musolli_id });
    if (!deletedMusolli) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Musolli not found");
    }
  }

  async reorderMusollis(
    masjid_id: string,
    ordered_musolli_ids: number[]
  ): Promise<IMusolli[]> {
    if (!Types.ObjectId.isValid(masjid_id)) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid masjid ID");
    }

    const masjidObjectId = new Types.ObjectId(masjid_id);
    const allMusollis = await MusolliModel.find({
      masjid_id: masjidObjectId,
    })
      .sort({ serial: 1, musolli_id: 1 })
      .lean();

    if (allMusollis.length === 0) {
      throw new ApiError(
        HttpStatusCode.NOT_FOUND,
        "No musollis found for this masjid"
      );
    }

    const byId = new Map(allMusollis.map((m) => [m.musolli_id, m]));
    for (const id of ordered_musolli_ids) {
      if (!byId.has(id)) {
        throw new ApiError(
          HttpStatusCode.BAD_REQUEST,
          `Musolli ID ${id} does not belong to this masjid`
        );
      }
    }

    const reorderedSet = new Set(ordered_musolli_ids);
    const orderedDocs = ordered_musolli_ids.map((id) => byId.get(id)!);

    // Replace only the slots occupied by the reordered IDs so filtered/inactive
    // subsets keep their relative positions without creating duplicate serials.
    let cursor = 0;
    const finalOrder = allMusollis.map((m) =>
      reorderedSet.has(m.musolli_id) ? orderedDocs[cursor++] : m
    );

    const bulkOps = finalOrder
      .map((m, index) => {
        const nextSerial = index + 1;
        if (m.serial === nextSerial) return null;
        return {
          updateOne: {
            filter: { _id: m._id },
            update: { $set: { serial: nextSerial } },
          },
        };
      })
      .filter((op): op is NonNullable<typeof op> => op !== null);

    if (bulkOps.length > 0) {
      await MusolliModel.bulkWrite(bulkOps);
    }

    return finalOrder.map((m, index) => ({
      masjid_id: m.masjid_id,
      serial: index + 1,
      musolli_id: m.musolli_id,
      name: m.name,
      father_name: m.father_name,
      age: m.age,
      is_active: m.is_active,
    }));
  }
}

export const MusolliService = new Service();
