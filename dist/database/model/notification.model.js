"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationModel = void 0;
const mongoose_1 = require("mongoose");
const notification_enum_1 = require("../../common/enums/notification.enum");
const notificationSchema = new mongoose_1.Schema({
    recipient_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    sender_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    type: {
        type: String,
        enum: Object.values(notification_enum_1.NotificationType),
        required: true,
    },
    target_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        default: null,
    },
    is_read: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: { createdAt: "created_at", updatedAt: false },
    versionKey: false,
});
notificationSchema.index({ recipient_id: 1, is_read: 1, created_at: -1 });
exports.NotificationModel = (0, mongoose_1.model)("Notification", notificationSchema);
