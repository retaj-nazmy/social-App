import { Schema, model } from "mongoose";
import { INotification } from "../../common/interface/notification.interface";
import { NotificationType } from "../../common/enums/notification.enum";

const notificationSchema = new Schema<INotification>(
  {
    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sender_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },
    target_id: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    is_read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: false },
    versionKey: false,
  }
);

notificationSchema.index({ recipient_id: 1, is_read: 1, created_at: -1 });

export const NotificationModel = model<INotification>(
  "Notification",
  notificationSchema
);