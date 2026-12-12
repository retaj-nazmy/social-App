import { Types } from "mongoose";
import { NotificationType } from "../enums/notification.enum";

export interface INotification {
  _id?: Types.ObjectId;
  recipient_id: Types.ObjectId;
  sender_id?: Types.ObjectId | null;
  type: NotificationType;
  target_id?: Types.ObjectId | null;
  is_read?: boolean;
  created_at?: Date;
}