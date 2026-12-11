import { Types } from "mongoose";

export type IMusolli = {
  masjid_id: Types.ObjectId;
  serial: number;
  musolli_id: number;
  name: string;
  father_name: string;
  age: number | null;
  is_active?: boolean;
};
