import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { IPrize } from "../prize/prize.interface";
import { PrizeModel } from "../prize/prize.model";
import { IMasjid } from "./masjid.interface";
import { MasjidModel } from "./masjid.model";

class Service {
  // generate 10 digit random number for login_id
  private generateLoginId(): number {
    return Math.floor(1000000000 + Math.random() * 9000000000);
  }

  private generateLoginPassword(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private formatMasjidResponse(doc: {
    _id: Types.ObjectId;
    name: string;
    address: string;
    city: string;
    country: string;
    login_id: number;
    login_password?: string;
    starting_date?: Date;
    ending_date?: Date;
    prayer_waqths?: IMasjid["prayer_waqths"];
    prizes?: IPrize[];
  }): Partial<IMasjid> {
    return {
      _id: doc._id,
      name: doc.name,
      address: doc.address,
      city: doc.city,
      country: doc.country,
      login_id: doc.login_id,
      ...(doc.login_password ? { login_password: doc.login_password } : {}),
      starting_date: doc.starting_date,
      ending_date: doc.ending_date,
      prayer_waqths: doc.prayer_waqths,
      ...(doc.prizes !== undefined ? { prizes: doc.prizes } : {}),
    };
  }

  async createMasjid(masjid: IMasjid): Promise<Partial<IMasjid>> {
    const login_id = this.generateLoginId();
    const login_password = this.generateLoginPassword();
    const newMasjid = await MasjidModel.create({
      ...masjid,
      login_id,
      login_password,
    });

    return this.formatMasjidResponse(newMasjid);
  }

  async LoginToMasjid(
    id: string,
    password: string
  ): Promise<Partial<IMasjid> | null> {
    const masjid = await MasjidModel.findOne({
      login_id: String(id).trim(),
      login_password: String(password).trim(),
    });
    if (!masjid) {
      throw new ApiError(
        HttpStatusCode.UNAUTHORIZED,
        "Invalid login ID or password"
      );
    }
    return this.formatMasjidResponse(masjid);
  }

  async getMasjidById(id: string): Promise<Partial<IMasjid>> {
    const query = Types.ObjectId.isValid(id) ? { _id: id } : { login_id: id };
    const masjid = await MasjidModel.findOne(query);
    if (!masjid) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Masjid not found");
    }

    const prizes = await PrizeModel.find({ masjid_id: masjid._id })
      .sort({ position: 1 })
      .lean();

    return this.formatMasjidResponse({
      _id: masjid._id,
      name: masjid.name,
      address: masjid.address,
      city: masjid.city,
      country: masjid.country,
      login_id: masjid.login_id,
      starting_date: masjid.starting_date,
      ending_date: masjid.ending_date,
      prayer_waqths: masjid.prayer_waqths,
      prizes: prizes.map((prize) => ({
        _id: prize._id,
        masjid_id: prize.masjid_id,
        position: prize.position,
        title: prize.title,
        description: prize.description || "",
        winner_musolli_id: prize.winner_musolli_id ?? null,
      })),
    });
  }

  async updateMasjidByLoginId(
    id: string,
    masjid: Partial<IMasjid>
  ): Promise<Partial<IMasjid> | null> {
    const filter = Types.ObjectId.isValid(id) ? { _id: id } : { login_id: id };
    const updatedMasjid = await MasjidModel.findOneAndUpdate(
      filter,
      { $set: masjid },
      { new: true }
    );
    if (!updatedMasjid) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Masjid not found");
    }
    return this.formatMasjidResponse({
      _id: updatedMasjid._id,
      name: updatedMasjid.name,
      address: updatedMasjid.address,
      city: updatedMasjid.city,
      country: updatedMasjid.country,
      login_id: updatedMasjid.login_id,
      starting_date: updatedMasjid.starting_date,
      ending_date: updatedMasjid.ending_date,
      prayer_waqths: updatedMasjid.prayer_waqths,
    });
  }
}

export const MasjidService = new Service();
