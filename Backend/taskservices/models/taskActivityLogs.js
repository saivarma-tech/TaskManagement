import mongoose from "mongoose";

const taskActivityLogSchema = new mongoose.Schema({
    taskid: { type: mongoose.Schema.Types.ObjectId, ref: "Tasks" },
    action: { type: String, required: true },
    actor: { type: Number, required: true },
    team: { type: String, default: "" },
    assignedto: { type: Number, default: 0 },
    status: { type: Number, default: 0 },
    snapshot: { type: Object, default: {} }
},
{
    timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' }
});

const TaskActivityLogs = mongoose.model("task_activity_logs", taskActivityLogSchema);
export default TaskActivityLogs;
