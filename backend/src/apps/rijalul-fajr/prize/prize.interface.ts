import { Types } from "mongoose";

export enum PrizePosition {
  FIRST = 1,
  SECOND = 2,
  THIRD = 3,
}

export type IMasjidPrizeSummary = {
  _id: Types.ObjectId;
  name: string;
  address: string;
  city: string;
  country: string;
};

export type IPrize = {
  _id?: Types.ObjectId;
  masjid_id: Types.ObjectId;
  masjid?: IMasjidPrizeSummary;
  position: PrizePosition;
  title: string;
  description?: string;
  winner_musolli_id?: number | null;
};

export type IPrizeInput = {
  position: PrizePosition;
  title: string;
  description?: string;
  winner_musolli_id?: number | null;
};

export type IUpsertMasjidPrizesPayload = {
  masjid_id: string;
  prizes: IPrizeInput[];
};
